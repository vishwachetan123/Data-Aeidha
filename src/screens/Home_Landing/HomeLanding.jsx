import React, { useState } from "react";
import "./HomeLanding.css";

/**
 * AIEDHA HomeLanding — Light theme
 * - Clean single-column hero (no right-side orbit image)
 * - Feature grid with materials modal
 * - Framework, integrations, and CTA sections
 */
export default function HomeLanding() {
  const [modal, setModal] = useState(null);

  const open = (key) => {
    const data = MATERIALS[key];
    if (!data) return;
    setModal({ key, ...data });
  };

  const close = () => setModal(null);

  return (
    <div className="a4-root">
      {/* Top sub navigation */}
      <div className="a4-wrap a4-subnav">
        <a href="#features">Features</a>
        <a href="#framework">Framework</a>
        <a href="#integrations">Integrations</a>
        <a href="#contact">Contact</a>
      </div>

      {/* Hero */}
      <section className="a4-hero">
        <div className="a4-wrap">
          <div className="a4-hero-grid">
            <header className="a4-hero-copy">
              <p className="a4-eyebrow">AI enabled data harmonization accelerator</p>
              <h1 className="a4-h1">
                Harmonize, govern, and activate your data with confidence
              </h1>
              <p className="a4-sub">
                AIEDHA accelerates ingestion to insight with built-in profiling, cleaning,
                matching, governance, and observability so teams can ship analytics-ready
                models they trust.
              </p>

              <div className="a4-hero-pills" aria-label="AIEDHA pillars">
                <span>Data quality</span>
                <span>Harmonization</span>
                <span>Metadata</span>
                <span>Chatbot</span>
              </div>

              <div className="a4-hero-ctas">
                <a className="a4-btn solid lg" href="#contact">
                  Request a demo
                </a>
                <a className="a4-btn ghost lg" href="#framework">
                  See the blueprint
                </a>
              </div>
            </header>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="a4-section">
        <div className="a4-wrap">
          <h2 className="a4-h2">Build quality data products faster</h2>
          <p className="a4-section-sub">
            Opinionated building blocks to take you from raw feeds to governed, analytics-ready
            data products across CPG, retail, and enterprise workloads.
          </p>

          <div className="a4-grid-4">
            {FEATURES.map((f) => (
              <article className="a4-card" key={f.key}>
                <div className="a4-ico">
                  <Ico path={f.path} />
                </div>
                <h3 className="a4-card-h">{f.title}</h3>
                <p className="a4-card-p">{f.body}</p>
                <div className="a4-card-actions">
                  <button
                    className="a4-btn ghost sm"
                    type="button"
                    onClick={() => open(f.key)}
                  >
                    Read materials
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Framework */}
      <section id="framework" className="a4-section alt">
        <div className="a4-wrap">
          <h2 className="a4-h2">AIEDHA framework</h2>
          <p className="a4-section-sub">
            A simple, battle-tested flow that plugs into your lakehouse and warehouse without
            forcing a complete rebuild of your data stack.
          </p>

          <ol className="a4-steps" aria-label="AIEDHA framework">
            <li>
              <span className="a4-step-h">Discover</span>
              <span className="a4-step-p">
                Profile sources, detect issues, and score them by business impact and critical
                data elements.
              </span>
            </li>
            <li>
              <span className="a4-step-h">Standardize</span>
              <span className="a4-step-p">
                Apply canonical models, shared dictionaries, and naming conventions for
                syndicated and internal data.
              </span>
            </li>
            <li>
              <span className="a4-step-h">Harmonize</span>
              <span className="a4-step-p">
                Match entities with rules plus ML, keep audit trails, and capture steward
                decisions for continuous learning.
              </span>
            </li>
            <li>
              <span className="a4-step-h">Govern</span>
              <span className="a4-step-p">
                Business glossary, ownership, policies, lineage, and data quality SLAs in one
                view.
              </span>
            </li>
            <li>
              <span className="a4-step-h">Activate</span>
              <span className="a4-step-p">
                Publish gold datasets, metrics, and feature sets to BI, advanced analytics, and
                downstream applications.
              </span>
            </li>
          </ol>
        </div>
      </section>

      {/* Integrations */}
      <section id="integrations" className="a4-section">
        <div className="a4-wrap">
          <h2 className="a4-h2">Connects with your stack</h2>
          <p className="a4-section-sub">
            AIEDHA runs close to where your data already lives so you can adopt incrementally
            instead of rebuilding pipelines from scratch.
          </p>

          <div className="a4-integs">
            <span>Snowflake</span>
            <span>Databricks</span>
            <span>Azure</span>
            <span>AWS</span>
            <span>BigQuery</span>
            <span>Power BI</span>
            <span>Tableau</span>
            <span>Kafka</span>
          </div>
        </div>
      </section>

      {/* Contact / CTA */}
      <section id="contact" className="a4-section a4-cta2">
        <div className="a4-wrap a4-cta2-inner">
          <div>
            <h2 className="a4-h2">Ready to harmonize your data</h2>
            <p className="a4-sub small">
              Get a walkthrough, sample models, and a deployment plan aligned to your data estate
              and roadmap.
            </p>
          </div>
          <form className="a4-form" onSubmit={(e) => e.preventDefault()}>
            <label className="sr-only" htmlFor="email">
              Work email
            </label>
            <input id="email" type="email" placeholder="Work email" required />
            <button className="a4-btn solid" type="submit">
              Request demo
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="a4-footer">
        <div className="a4-wrap a4-footer-inner">
          <div className="a4-brand mini">
            <span className="a4-orb" aria-hidden="true" />
            <span className="a4-logo-text">AIEDHA</span>
          </div>
          <p className="a4-footnote">
            © {new Date().getFullYear()} AIEDHA. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Materials modal */}
      {modal && <MaterialsModal data={modal} onClose={close} />}
    </div>
  );
}

/* ---------- Data ----------- */

const FEATURES = [
  {
    key: "profiling",
    title: "Data profiling",
    body: "Types, ranges, null density, uniqueness, outliers, and drift checks at column level.",
    path: "M4 12h16M12 4v16M6 6l12 12",
  },
  {
    key: "cleaning",
    title: "Data cleaning",
    body: "Trim, case, parse units, coerce types, standardize values, and deduplicate records.",
    path: "M3 14l6 6L21 6",
  },
  {
    key: "dqpipe",
    title: "DQ pipelines",
    body: "Config driven rules with severities, SLAs, notifications, and auto remediation.",
    path: "M4 4h16v6H4zM4 14h16v6H4z",
  },
  {
    key: "matching",
    title: "Entity matching",
    body: "Fuzzy and learned matching for products, outlets, customers, and hierarchies.",
    path: "M8 8a4 4 0 118 0 4 4 0 11-8 0zm8 8l4 4",
  },
  {
    key: "refdata",
    title: "Reference data",
    body: "Dictionaries, code lists, mapping tables, and versioning for mastered dimensions.",
    path: "M4 8h16M4 12h10M4 16h7",
  },
  {
    key: "drift",
    title: "Schema and value drift",
    body: "Detect new columns, type changes, and distribution shifts over time across feeds.",
    path: "M3 12l6 6 12-12",
  },
  {
    key: "metadata",
    title: "Metadata and lineage",
    body: "Business glossary, ownership, policies, and end to end lineage for critical assets.",
    path: "M2 7h20M2 12h14M2 17h10",
  },
  {
    key: "observability",
    title: "Observability and SLAs",
    body: "Freshness, volume, failure rates, quality scores, and alerts in one console.",
    path: "M12 3v18M3 12h18",
  },
];

const MATERIALS = {
  profiling: {
    title: "Data profiling",
    what:
      "Profiling gives a truthful picture of the shape and health of each table so you can decide where to focus steward effort before modeling.",
    why:
      "Without profiling, teams discover issues late in the project, which creates rework and distrust in dashboards and models.",
    how:
      "Profile at landing and after key transforms. Persist metrics like null percentage, distinct counts, min or max and share them in AIEDHA.",
    py: `import pandas as pd

df = pd.read_csv("sales.csv")

profile = pd.DataFrame({
    "column": df.columns,
    "dtype": [str(df[c].dtype) for c in df.columns],
    "null_pct": [df[c].isna().mean() * 100 for c in df.columns],
    "distinct": [df[c].nunique() for c in df.columns],
})

profile.to_csv("dq_profile.csv", index=False)`,
    spark: `from pyspark.sql import functions as F

df = spark.read.csv("s3://bucket/sales.csv", header=True)

metrics = []
for c, t in df.dtypes:
    metrics.append(
        df.select(
            F.lit(c).alias("column"),
            F.lit(t).alias("dtype"),
            (F.sum(F.when(F.col(c).isNull(), 1).otherwise(0)) / F.count("*") * 100).alias("null_pct"),
            F.countDistinct(F.col(c)).alias("distinct")
        )
    )

out = metrics[0]
for m in metrics[1:]:
    out = out.unionByName(m)

out.write.parquet("s3://dq/profile/")`,
  },

  cleaning: {
    title: "Data cleaning",
    what:
      "Cleaning standardizes how values look and behave so joins, aggregations, and models behave in a stable and predictable way.",
    why:
      "Inconsistent casing, stray spaces, and mixed units cause silent data loss in joins and misleading KPIs in dashboards.",
    how:
      "Use reusable transform blocks for casing, trimming, unit conversion, type casting, and deduplication, wired from configuration.",
    py: `import pandas as pd

df = pd.read_csv("products.csv")

df["brand"] = df["brand"].str.lower().str.strip()
df["name"] = df["name"].str.lower().str.strip()

df = df.drop_duplicates(subset=["brand", "name"])

df.to_csv("products_clean.csv", index=False)`,
    spark: `from pyspark.sql import functions as F

df = spark.read.csv("products.csv", header=True)

clean = (
    df.withColumn("brand", F.lower(F.trim("brand")))
      .withColumn("name", F.lower(F.trim("name")))
      .dropDuplicates(["brand", "name"])
)

clean.write.parquet("products_clean/")`,
  },

  dqpipe: {
    title: "DQ pipelines",
    what:
      "Data quality pipelines apply rules every time data lands so issues are caught automatically instead of discovered in reports.",
    why:
      "Manual checks do not scale across feeds and markets. Automated rules with severity levels keep noisy alerts under control.",
    how:
      "Store rules in configuration with dimensions like rule type, column, threshold, and severity. Execute them in your lakehouse engine.",
    py: `rules = [
    {"col": "net_sales", "type": "min", "threshold": 0, "severity": "high"},
]

violations = []
for r in rules:
    if r["type"] == "min":
        bad = df[df[r["col"]] < r["threshold"]]
        if not bad.empty:
            violations.append((r, len(bad)))

print(violations)`,
    spark: `from pyspark.sql import functions as F

rules = [
    {"col": "net_sales", "type": "min", "threshold": 0, "severity": "high"},
]

violations = []
for r in rules:
    if r["type"] == "min":
        bad = df.filter(F.col(r["col"]) < F.lit(r["threshold"]))
        if bad.count() > 0:
            violations.append((r, bad.count()))

print(violations)`,
  },

  matching: {
    title: "Entity matching",
    what:
      "Entity matching links the same product, outlet, or customer across feeds so downstream analytics see one consistent view.",
    why:
      "Without mastered keys, basic questions like share, distribution, or promo lift break across channels and sources.",
    how:
      "Combine deterministic keys with fuzzy similarity on names, packs, and hierarchies. Capture steward overrides back into the model.",
    py: `from rapidfuzz import fuzz, process

candidates = []
for i, row in left.iterrows():
    match, score, _ = process.extractOne(
        row["name"],
        right["name"],
        scorer=fuzz.token_sort_ratio,
    )
    if score >= 90:
        candidates.append({"left_id": row["id"], "right_name": match, "score": score})`,
    spark: `# Spark example usually delegates fuzzy logic to a UDF or external lib.
# In AIEDHA you would call a service or apply pre-computed match keys here.`,
  },

  refdata: {
    title: "Reference data",
    what:
      "Reference data gives shared, versioned vocabularies for codes, attributes, and hierarchies used across multiple domains.",
    why:
      "If every team carries its own product or customer codes, governance and analytics never line up across reports.",
    how:
      "Manage reference tables as first class data products with clear owners, version tags, and change logs.",
    py: `ref = pd.read_csv("brand_codes.csv")
ref["valid_from"] = pd.to_datetime(ref["valid_from"])
ref["valid_to"] = pd.to_datetime(ref["valid_to"])`,
    spark: `ref = spark.read.csv("brand_codes.csv", header=True)
# Use ref in joins to standardize codes`,
  },

  drift: {
    title: "Schema and value drift",
    what:
      "Drift detection alerts you when upstream partners add columns, change types, or shift distributions beyond expected ranges.",
    why:
      "Breaking schema or sudden value shifts cause silent data loss or wrong model predictions if not monitored.",
    how:
      "Compare each load against the last good snapshot for column presence, types, and selected distribution metrics.",
    py: `prev = pd.read_parquet("snapshot_prev.parquet")
curr = pd.read_parquet("snapshot_curr.parquet")

new_cols = set(curr.columns) - set(prev.columns)
missing_cols = set(prev.columns) - set(curr.columns)

print("New columns:", new_cols)
print("Missing columns:", missing_cols)`,
    spark: `prev = spark.read.parquet("snapshot_prev/")
curr = spark.read.parquet("snapshot_curr/")

# Compare schemas in Spark
prev_cols = set(prev.columns)
curr_cols = set(curr.columns)

print("New columns:", curr_cols - prev_cols)
print("Missing columns:", prev_cols - curr_cols)`,
  },

  metadata: {
    title: "Metadata and lineage",
    what:
      "Metadata and lineage describe what a dataset means, who owns it, and how it was produced so users can trust and reuse it.",
    why:
      "Without lineage, it is hard to answer basic questions like which pipeline failed or which source is behind a KPI.",
    how:
      "Harvest technical metadata from warehouse or lakehouse, then enrich it with business terms, owners, and policies in AIEDHA.",
    py: `tables = ["sales_daily", "products_dim", "customers_dim"]
owners = {"sales_daily": "rgm_team", "products_dim": "master_data", "customers_dim": "crm_team"}

catalog = [{"table": t, "owner": owners.get(t, "unknown")} for t in tables]`,
    spark: `# Lineage is often captured from your orchestration tool or catalog.
# Spark jobs should emit metadata rows into a lineage table after each run.`,
  },

  observability: {
    title: "Observability and SLAs",
    what:
      "Data observability tracks freshness, volume, and failure patterns so you know when a data product is safe to use.",
    why:
      "Analysts often discover stale data only after decisions are made. Observability surfaces these issues in real time.",
    how:
      "Capture run statistics for every pipeline, compute freshness and volume metrics, and compare against SLAs configured in AIEDHA.",
    py: `import time
import pandas as pd

start = time.time()
df = pd.read_parquet("gold_sales.parquet")
duration = time.time() - start

metrics = {
    "table": "gold_sales",
    "row_count": len(df),
    "loaded_at": pd.Timestamp.utcnow(),
    "load_duration_sec": duration,
}`,
    spark: `from pyspark.sql import functions as F

df = spark.read.parquet("gold_sales/")
row_count = df.count()

metrics = spark.createDataFrame(
    [( "gold_sales", row_count )],
    ["table", "row_count"]
)`,
  },
};

/* ---------- Components ----------- */

function MaterialsModal({ data, onClose }) {
  const [tab, setTab] = useState("what");
  const [code, setCode] = useState("py");

  return (
    <div className="a4-modal" role="dialog" aria-modal="true">
      <div className="a4-modal-backdrop" onClick={onClose} />
      <div className="a4-modal-panel">
        <header className="a4-modal-head">
          <h3>{data.title}</h3>
          <button
            className="a4-iconbtn"
            type="button"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </header>

        <nav className="a4-tabs" role="tablist">
          {["what", "why", "how", "code"].map((t) => (
            <button
              key={t}
              type="button"
              className={tab === t ? "a4-tab active" : "a4-tab"}
              onClick={() => setTab(t)}
            >
              {t.toUpperCase()}
            </button>
          ))}
        </nav>

        <div className="a4-modal-body">
          {tab !== "code" ? (
            <p className="a4-material">{data[tab]}</p>
          ) : (
            <>
              <div className="a4-code-tabs">
                <button
                  type="button"
                  className={code === "py" ? "active" : ""}
                  onClick={() => setCode("py")}
                >
                  Python
                </button>
                <button
                  type="button"
                  className={code === "spark" ? "active" : ""}
                  onClick={() => setCode("spark")}
                >
                  PySpark
                </button>
              </div>
              <pre className="a4-code">
                <code>{code === "py" ? data.py : data.spark}</code>
              </pre>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Ico({ path }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path
        d={path}
        stroke="currentColor"
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}