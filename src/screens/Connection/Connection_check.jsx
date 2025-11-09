// app/components/Connect/SourceConnector.jsx
import React, { useEffect, useMemo, useState } from "react";
import "./Connection_check.css";

/* Enhanced SourceConnector (wider layout + delete/disconnect features) */

// Backend base (Vite env) — if not present, component uses local mock
const BASE = (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_API_BASE_URL)
  ? import.meta.env.VITE_API_BASE_URL
  : null;

async function apiPost(path, body) {
  if (!BASE) {
    await new Promise((r) => setTimeout(r, 600));
    if (path === "/api/sources/test") {
      const ok = Math.random() > 0.12;
      return {
        ok,
        message: ok ? "Mock: connected successfully" : "Mock: auth failed (invalid credentials)",
        sourceId: ok ? `mock-${body.type.toLowerCase()}-${Date.now().toString(36).slice(-4)}` : null,
        diagnostics: [
          { step: "Resolve host", ok: true, latencyMs: 60 },
          { step: "Open connection", ok: ok, latencyMs: ok ? 230 : 40 },
          { step: "Auth / handshake", ok: ok, latencyMs: ok ? 120 : 10 },
        ],
      };
    }
    return { ok: false, message: "Mock: unknown endpoint" };
  }
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || res.statusText || "Error");
  return data;
}

async function apiGet(path) {
  if (!BASE) {
    await new Promise((r) => setTimeout(r, 400));
    if (path.startsWith("/api/sources/")) {
      return [
        { catalog: "PUBLIC", schema: "RAW", name: "SALES", type: "table", rows: 124532 },
        { catalog: "PUBLIC", schema: "RAW", name: "PRODUCTS", type: "table", rows: 1200 },
      ];
    }
    return [];
  }
  const res = await fetch(`${BASE}${path}`, { method: "GET", headers: { Accept: "application/json" } });
  const data = await res.json().catch(() => ([]));
  if (!res.ok) throw new Error(data.message || res.statusText || "Error");
  return data;
}

function defaultDetails(kind) {
  switch (kind) {
    case "Snowflake": return { account: "", user: "", password: "", wh: "", role: "" };
    case "SAP Datasphere": return { host: "", user: "", password: "" };
    case "AWS S3": return { bucket: "", accessKey: "", secretKey: "" };
    case "AWS Redshift": return { host: "", port: 5439, db: "", user: "", password: "" };
    case "Azure Synapse": return { workspace: "", user: "", password: "" };
    case "Azure Data Lake": return { account: "", tenantId: "", clientId: "", clientSecret: "" };
    case "BigQuery": return { project: "", keyfile: null };
    case "PostgreSQL": case "MySQL": case "Oracle": case "Generic JDBC": return { host: "", port: "", db: "", user: "", password: "" };
    case "REST API": return { baseUrl: "", authType: "none", token: "" };
    default: return { file: null };
  }
}

export default function SourceConnector() {
  const [sources, setSources] = useState(() => [
    { id: "sf", kind: "Snowflake", alias: "sf-demo", status: "disconnected", details: defaultDetails("Snowflake"), tags: ["dw"], vault: false, lastTest: null, lastMessage: "" },
    { id: "ds", kind: "SAP Datasphere", alias: "sap-demo", status: "disconnected", details: defaultDetails("SAP Datasphere"), tags: ["hana"], vault: false, lastTest: null, lastMessage: "" },
    { id: "csv", kind: "CSV / File", alias: "local-csv", status: "disconnected", details: defaultDetails("CSV / File"), tags: ["adhoc"], vault: false, lastTest: null, lastMessage: "" },
  ]);

  const [selectedId, setSelectedId] = useState(sources[0].id);
  const selected = useMemo(() => sources.find((s) => s.id === selectedId) || null, [sources, selectedId]);

  const [busyId, setBusyId] = useState(null);
  const [diagnostics, setDiagnostics] = useState([]);
  const [schemas, setSchemas] = useState([]);
  const [toast, setToast] = useState(null);

  // NEW: delete by name input state
  const [deleteCandidate, setDeleteCandidate] = useState("");

  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(null), 3500); return () => clearTimeout(t); } }, [toast]);

  function updateSelectedField(key, value) {
    setSources((prev) => prev.map((s) => (s.id === selectedId ? { ...s, details: { ...s.details, [key]: value } } : s)));
  }
  function updateMeta(key, value) {
    setSources((prev) => prev.map((s) => (s.id === selectedId ? { ...s, [key]: value } : s)));
  }

  function addSource(kind) {
    const id = `${kind.slice(0,2)}_${Date.now().toString(36).slice(-4)}`;
    const rec = { id, kind, alias: id, status: "disconnected", details: defaultDetails(kind), tags: [], vault: false, lastTest: null, lastMessage: "" };
    setSources((p) => [rec, ...p]);
    setSelectedId(id);
    setToast({ type: "info", text: `${kind} added` });
  }

  function connPreview(s) {
    if (!s) return "";
    const k = s.kind;
    const d = s.details || {};
    if (k === "Snowflake") return `snowflake://${d.user || "<user>"}@${d.account || "<account>"}?warehouse=${d.wh || "<wh>"}&role=${d.role || "<role>"}`;
    if (k === "AWS S3") return `s3://${d.bucket || "<bucket>"} (accessKey=${d.accessKey ? "••••" : "unset"})`;
    if (k === "BigQuery") return `bigquery://${d.project || "<project>"}`;
    if (k === "REST API") return `${d.baseUrl || "<url>"} (auth=${d.authType || "none"})`;
    if (k === "Generic JDBC") return `jdbc:...://${d.host || "<host>"}:${d.port || "<port>"}/${d.db || "<db>"}`;
    return `${k} connection preview`;
  }

  function validateForTest(s) {
    const d = s.details || {};
    const k = s.kind;
    if (k === "Snowflake") return d.account && d.user;
    if (k === "SAP Datasphere") return d.host && d.user;
    if (k === "CSV / File") return true;
    if (k === "AWS S3") return d.bucket && (d.accessKey || d.roleArn);
    if (k === "BigQuery") return d.project;
    if (k === "REST API") return d.baseUrl;
    if (["PostgreSQL","MySQL","Oracle","AWS Redshift","Azure Synapse","Generic JDBC"].includes(k)) return d.host && d.user;
    return true;
  }

  async function handleTest(id) {
    const s = sources.find((x) => x.id === id);
    if (!s) return;
    if (!validateForTest(s)) {
      setToast({ type: "error", text: "Please fill required fields before testing" });
      return;
    }
    setBusyId(id);
    setDiagnostics([]);
    setSchemas([]);
    try {
      const payload = { type: s.kind, alias: s.alias || s.id, details: s.details, saveToVault: s.vault, tags: s.tags };
      const res = await apiPost("/api/sources/test", payload);
      setDiagnostics(res.diagnostics || []);
      if (res.ok) {
        setSources((prev) => prev.map((p) => (p.id === id ? { ...p, status: "connected", lastTest: new Date().toISOString(), lastMessage: res.message || "OK", sourceId: res.sourceId || p.id } : p)));
        setToast({ type: "success", text: res.message || "Connected" });
      } else {
        setSources((prev) => prev.map((p) => (p.id === id ? { ...p, status: "error", lastTest: new Date().toISOString(), lastMessage: res.message || "Failed" } : p)));
        setToast({ type: "error", text: res.message || "Failed" });
      }
    } catch (e) {
      setSources((prev) => prev.map((p) => (p.id === id ? { ...p, status: "error", lastTest: new Date().toISOString(), lastMessage: e.message } : p)));
      setToast({ type: "error", text: e.message || "Network error" });
    } finally {
      setBusyId(null);
    }
  }

  async function handleBrowse(s) {
    if (!s || s.status !== "connected") { setToast({ type: "error", text: "Connect first to browse schemas" }); return; }
    setSchemas([]);
    try {
      const id = s.sourceId || s.id || s.alias;
      const res = await apiGet(`/api/sources/${id}/schemas`);
      setSchemas(res || []);
      setToast({ type: "info", text: `Found ${ (res || []).length } objects` });
    } catch (e) {
      setToast({ type: "error", text: e.message || "Browse failed" });
    }
  }

  // NEW: disconnect a source (soft)
  function handleDisconnect(id) {
    if (!window.confirm("Disconnect this source? This will mark it disconnected and clear any transient connection id.")) return;
    setSources((prev) => prev.map((s) => (s.id === id ? { ...s, status: "disconnected", sourceId: undefined, lastMessage: "Disconnected by user" } : s)));
    setToast({ type: "info", text: "Disconnected" });
  }

  // NEW: delete by pasted name/id/alias/kind (exact match case-insensitive)
  function handleDeleteByName() {
    const needle = (deleteCandidate || "").trim();
    if (!needle) { setToast({ type: "error", text: "Paste a name or alias first" }); return; }
    // find exact match on alias, id, or kind (case-insensitive)
    const idx = sources.findIndex(s => {
      const alias = (s.alias || "").toLowerCase();
      const id = (s.id || "").toLowerCase();
      const kind = (s.kind || "").toLowerCase();
      const n = needle.toLowerCase();
      return alias === n || id === n || kind === n;
    });
    if (idx === -1) { setToast({ type: "error", text: `No source found matching "${needle}"` }); return; }
    const found = sources[idx];
    if (!window.confirm(`Delete connection "${found.alias || found.id}" (${found.kind})? This permanently removes it.`)) return;
    setSources((prev) => prev.filter((_, i) => i !== idx));
    // if deleted was selected, clear selection
    if (selectedId === found.id) {
      setSelectedId((sources[0] && sources[0].id) || null);
    }
    setDeleteCandidate("");
    setToast({ type: "success", text: `Deleted ${found.alias || found.id}` });
  }

  function addTag(value) {
    updateMeta("tags", Array.from(new Set([...(selected.tags || []), value])));
  }
  function removeTag(value) {
    updateMeta("tags", (selected.tags || []).filter((t) => t !== value));
  }

  return (
    <div className="sc2-root sc2-root-wide">
      <div className="sc2-header">
        <h2>Connect Sources</h2>
        <div className="sc2-header-actions">
          <button className="ghost" onClick={() => addSource("Snowflake")}>+ Snowflake</button>
          <button className="ghost" onClick={() => addSource("AWS S3")}>+ AWS S3</button>
          <button className="ghost" onClick={() => addSource("Azure Synapse")}>+ Azure Synapse</button>
          <button className="ghost" onClick={() => addSource("BigQuery")}>+ BigQuery</button>
        </div>
      </div>

      {/* NEW: Delete by name input */}
      <div className="sc2-delete-row">
        <input
          className="sc2-delete-input"
          placeholder="Paste alias / id / kind exactly to delete (e.g., sf-demo)"
          value={deleteCandidate}
          onChange={(e) => setDeleteCandidate(e.target.value)}
        />
        <button className="ghost" onClick={() => {
          // provide quick paste-from-clipboard convenience if supported
          if (navigator.clipboard) {
            navigator.clipboard.readText().then(text => setDeleteCandidate(text || ""));
          } else {
            setToast({ type: "info", text: "Clipboard not available" });
          }
        }}>Paste</button>
        <button className="primary" onClick={handleDeleteByName}>Delete</button>
      </div>

      <div className="sc2-body">
        <aside className="sc2-left" aria-label="Sources list">
          <div className="sc2-search">
            <input placeholder="Filter sources..." className="sc2-search-input"
              onChange={(e) => {
                const q = e.target.value.trim().toLowerCase();
                if (!q) { /* reset by reloading initial sources view — keep current list as-is */ return; }
                setSources((prev) => prev.filter((x) => x.kind.toLowerCase().includes(q) || (x.alias || "").toLowerCase().includes(q) || (x.id || "").toLowerCase().includes(q)));
              }}
            />
          </div>

          <div className="sc2-list">
            {sources.map((s) => (
              <div key={s.id} className={`sc2-item ${selectedId === s.id ? "active" : ""}`} onClick={() => setSelectedId(s.id)} role="button" tabIndex={0}>
                <div className="sc2-item-left">
                  <div className="sc2-kind">{s.kind}</div>
                  <div className={`sc2-status ${s.status}`}>{s.status}{s.lastTest ? ` • ${new Date(s.lastTest).toLocaleString()}` : ""}</div>
                </div>
                <div className="sc2-item-right">
                  <button className="small ghost" onClick={(ev) => { ev.stopPropagation(); handleBrowse(s); }} disabled={s.status !== "connected"}>Browse</button>
                  <button className="small primary" onClick={(ev) => { ev.stopPropagation(); handleTest(s.id); }} disabled={busyId === s.id}>{busyId === s.id ? "Testing…" : "Test"}</button>
                  <button className="small ghost" onClick={(ev) => { ev.stopPropagation(); handleDisconnect(s.id); }}>Disconnect</button>
                </div>
              </div>
            ))}
          </div>

          <div className="sc2-footer-note">Supported: Snowflake, SAP, CSV, AWS S3/Redshift, Azure Synapse/Data Lake, BigQuery, PostgreSQL, MySQL, Oracle, JDBC, REST API</div>
        </aside>

        <main className="sc2-main" role="main">
          {!selected ? (
            <div className="sc2-empty">Select or add a source on the left to configure connection</div>
          ) : (
            <div className="sc2-panel">
              <div className="sc2-panel-head">
                <div>
                  <h3>{selected.kind} connection</h3>
                  <div className="sc2-sub">Alias
                    <input className="sc2-input-inline" value={selected.alias || ""} onChange={(e) => updateMeta("alias", e.target.value)} placeholder="friendly-alias" />
                    <label className="sc2-vault"><input type="checkbox" checked={!!selected.vault} onChange={(e) => updateMeta("vault", e.target.checked)} /> Save to vault</label>
                  </div>
                </div>
                <div className="sc2-conn-preview">{connPreview(selected)}</div>
              </div>

              <div className="sc2-forms">
                {/* Dynamic fields: keep same as before */}
                {/* -- SNOWFLAKE */}
                {selected.kind === "Snowflake" && (
                  <>
                    <label className="sc2-label">Account</label>
                    <input className="sc2-input" placeholder="abc-xy123" value={selected.details.account || ""} onChange={(e) => updateSelectedField("account", e.target.value)} />
                    <div className="sc2-row">
                      <div>
                        <label className="sc2-label">User</label>
                        <input className="sc2-input" placeholder="svc_user" value={selected.details.user || ""} onChange={(e) => updateSelectedField("user", e.target.value)} />
                      </div>
                      <div>
                        <label className="sc2-label">Password</label>
                        <input className="sc2-input" type="password" value={selected.details.password || ""} onChange={(e) => updateSelectedField("password", e.target.value)} />
                      </div>
                    </div>
                    <div className="sc2-row">
                      <div>
                        <label className="sc2-label">Warehouse</label>
                        <input className="sc2-input" placeholder="ETL_WH" value={selected.details.wh || ""} onChange={(e) => updateSelectedField("wh", e.target.value)} />
                      </div>
                      <div>
                        <label className="sc2-label">Role</label>
                        <input className="sc2-input" placeholder="SYSADMIN" value={selected.details.role || ""} onChange={(e) => updateSelectedField("role", e.target.value)} />
                      </div>
                    </div>
                  </>
                )}

                {/* -- AWS S3 */}
                {selected.kind === "AWS S3" && (
                  <>
                    <label className="sc2-label">Bucket</label>
                    <input className="sc2-input" value={selected.details.bucket || ""} onChange={(e) => updateSelectedField("bucket", e.target.value)} placeholder="my-bucket/path" />
                    <div className="sc2-row">
                      <div>
                        <label className="sc2-label">Access Key</label>
                        <input className="sc2-input" value={selected.details.accessKey || ""} onChange={(e) => updateSelectedField("accessKey", e.target.value)} />
                      </div>
                      <div>
                        <label className="sc2-label">Secret Key</label>
                        <input className="sc2-input" type="password" value={selected.details.secretKey || ""} onChange={(e) => updateSelectedField("secretKey", e.target.value)} />
                      </div>
                    </div>
                    <div className="sc2-row">
                      <div>
                        <label className="sc2-label">IAM Role ARN (optional)</label>
                        <input className="sc2-input" value={selected.details.roleArn || ""} onChange={(e) => updateSelectedField("roleArn", e.target.value)} />
                      </div>
                      <div>
                        <label className="sc2-label">Region</label>
                        <input className="sc2-input" value={selected.details.region || ""} onChange={(e) => updateSelectedField("region", e.target.value)} placeholder="ap-south-1" />
                      </div>
                    </div>
                  </>
                )}

                {/* -- REST API */}
                {selected.kind === "REST API" && (
                  <>
                    <label className="sc2-label">Base URL</label>
                    <input className="sc2-input" value={selected.details.baseUrl || ""} onChange={(e) => updateSelectedField("baseUrl", e.target.value)} placeholder="https://api.mydata.company/v1" />
                    <div className="sc2-row">
                      <div>
                        <label className="sc2-label">Auth</label>
                        <select className="sc2-input" value={selected.details.authType || "none"} onChange={(e) => updateSelectedField("authType", e.target.value)}>
                          <option value="none">None</option>
                          <option value="token">Bearer token</option>
                          <option value="basic">Basic (user/password)</option>
                        </select>
                      </div>
                      <div>
                        <label className="sc2-label">Token / Key</label>
                        <input className="sc2-input" value={selected.details.token || ""} onChange={(e) => updateSelectedField("token", e.target.value)} placeholder="••••••" />
                      </div>
                    </div>
                  </>
                )}

                {/* Generic hosts */}
                {["PostgreSQL", "MySQL", "Oracle", "AWS Redshift", "Azure Synapse", "Generic JDBC"].includes(selected.kind) && (
                  <>
                    <label className="sc2-label">Host</label>
                    <input className="sc2-input" value={selected.details.host || ""} onChange={(e) => updateSelectedField("host", e.target.value)} />
                    <div className="sc2-row">
                      <div>
                        <label className="sc2-label">Port</label>
                        <input className="sc2-input" value={selected.details.port || ""} onChange={(e) => updateSelectedField("port", e.target.value)} />
                      </div>
                      <div>
                        <label className="sc2-label">Database</label>
                        <input className="sc2-input" value={selected.details.db || ""} onChange={(e) => updateSelectedField("db", e.target.value)} />
                      </div>
                    </div>
                    <div className="sc2-row">
                      <div>
                        <label className="sc2-label">User</label>
                        <input className="sc2-input" value={selected.details.user || ""} onChange={(e) => updateSelectedField("user", e.target.value)} />
                      </div>
                      <div>
                        <label className="sc2-label">Password</label>
                        <input className="sc2-input" type="password" value={selected.details.password || ""} onChange={(e) => updateSelectedField("password", e.target.value)} />
                      </div>
                    </div>
                  </>
                )}

                <div className="sc2-row-tags">
                  <label className="sc2-label">Tags</label>
                  <div className="sc2-tags">
                    {(selected.tags || []).map((t) => (
                      <span key={t} className="sc2-tag">{t} <button onClick={() => removeTag(t)}>✕</button></span>
                    ))}
                    <button className="ghost small" onClick={() => { const v = prompt("Add tag"); if (v) addTag(v.trim()); }}>+ Add</button>
                  </div>
                </div>

                <div className="sc2-actions-row">
                  <button className="primary" onClick={() => handleTest(selected.id)} disabled={busyId === selected.id}>
                    {busyId === selected.id ? "Testing…" : "Test Connection"}
                  </button>
                  <button className="ghost" onClick={() => handleBrowse(selected)} disabled={selected.status !== "connected"}>Browse Schemas</button>
                  <div className="sc2-lastmsg">{selected.lastMessage}</div>
                </div>

                {diagnostics && diagnostics.length > 0 && selected && busyId !== selected.id && (
                  <div className="sc2-diagnostics">
                    <div className="diag-title">Diagnostics</div>
                    <ul>
                      {diagnostics.map((d, i) => <li key={i} className={d.ok ? "ok" : "fail"}>{d.step} — {d.ok ? "OK" : "FAILED"} ({d.latencyMs}ms)</li>)}
                    </ul>
                  </div>
                )}

                {schemas && schemas.length > 0 && (
                  <div className="sc2-schemas">
                    <div className="diag-title">Schemas / Tables</div>
                    <table className="sc2-table">
                      <thead><tr><th>Catalog</th><th>Schema</th><th>Name</th><th>Type</th><th>Rows</th></tr></thead>
                      <tbody>
                        {schemas.map((r, i) => <tr key={i}><td>{r.catalog}</td><td>{r.schema}</td><td>{r.name}</td><td>{r.type}</td><td>{r.rows ?? "-"}</td></tr>)}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {toast ? <div className={`sc2-toast ${toast.type}`}>{toast.text}</div> : null}
    </div>
  );
}
