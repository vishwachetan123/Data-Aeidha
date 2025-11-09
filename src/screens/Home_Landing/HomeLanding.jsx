import React, { useEffect, useRef, useState } from "react";
import "./HomeLanding.css";

/**
 * AIEDHA HomeLanding — Light theme (v4)
 * - No KPI stats
 * - 8 feature boxes with deep materials
 * - Modal with tabs (What, Why, How, Code Python/PySpark)
 * - Fully fluid to any sidebar width
 */
export default function HomeLanding() {
  const artRef = useRef(null);
  useEffect(() => {
    const el = artRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (ents) => ents.forEach((e) => (el.dataset.active = e.isIntersecting ? "1" : "0")),
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const [modal, setModal] = useState(null);
  const open = (key) => setModal({ key, ...MATERIALS[key] });
  const close = () => setModal(null);

  return (
    <div className="a4-root">
      <div className="a4-wrap a4-subnav">
        <a href="#features">Features</a>
        <a href="#framework">Framework</a>
        <a href="#integrations">Integrations</a>
        <a href="#contact">Contact</a>
      </div>

      <section className="a4-hero">
        <div className="a4-wrap a4-hero-grid">
          <div className="a4-hero-copy">
            <p className="a4-eyebrow">AI Enabled Data Harmonization Accelerator</p>
            <h1 className="a4-h1">Harmonize, govern, and activate your data with confidence</h1>
            <p className="a4-sub">
              AIEDHA accelerates ingestion to insight, with built-in profiling, cleaning, matching,
              governance, and observability. Ship analytics-ready models that teams trust.
            </p>
            <div className="a4-hero-ctas">
              <a className="a4-btn solid lg" href="#contact">Request a demo</a>
              <a className="a4-btn ghost lg" href="#framework">See the blueprint</a>
            </div>
          </div>

          <div className="a4-hero-art" ref={artRef} role="img" aria-label="AIEDHA orbit graphic">
            <div className="a4-ring a4-r1" /><div className="a4-ring a4-r2" />
            <div className="a4-orbit a4-o1">Data Quality</div>
            <div className="a4-orbit a4-o2">Harmonization</div>
            <div className="a4-orbit a4-o3">Metadata</div>
            <div className="a4-orbit a4-o4">Chatbot</div>
            <div className="a4-core">AIEDHA</div>
          </div>
        </div>
      </section>

      <section id="features" className="a4-section">
        <div className="a4-wrap">
          <h2 className="a4-h2">Build quality data products faster</h2>
          <div className="a4-grid-4">
            {FEATURES.map(f => (
              <article className="a4-card" key={f.key}>
                <div className="a4-ico">{f.icon}</div>
                <h3 className="a4-card-h">{f.title}</h3>
                <p className="a4-card-p">{f.body}</p>
                <div className="a4-card-actions">
                  <button className="a4-btn ghost sm" onClick={() => open(f.key)}>Read materials</button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="framework" className="a4-section alt">
        <div className="a4-wrap">
          <h2 className="a4-h2">AIEDHA framework</h2>
          <ol className="a4-steps" aria-label="framework">
            <li><span className="a4-step-h">Discover</span><span className="a4-step-p">Profile sources, detect issues, score by business impact.</span></li>
            <li><span className="a4-step-h">Standardize</span><span className="a4-step-p">Apply canonical models and shared dictionaries.</span></li>
            <li><span className="a4-step-h">Harmonize</span><span className="a4-step-p">Match entities with ML + rules, keep audit trails.</span></li>
            <li><span className="a4-step-h">Govern</span><span className="a4-step-p">Glossary, lineage, policies, ownership, and DQ SLAs.</span></li>
            <li><span className="a4-step-h">Activate</span><span className="a4-step-p">Publish gold datasets and metrics to BI/apps.</span></li>
          </ol>
        </div>
      </section>

      <section id="integrations" className="a4-section">
        <div className="a4-wrap">
          <h2 className="a4-h2">Connects with your stack</h2>
          <div className="a4-integs">
            <span>Snowflake</span><span>Databricks</span><span>Azure</span><span>AWS</span>
            <span>BigQuery</span><span>Power BI</span><span>Tableau</span><span>Kafka</span>
          </div>
        </div>
      </section>

      <section id="contact" className="a4-section a4-cta2">
        <div className="a4-wrap a4-cta2-inner">
          <div>
            <h2 className="a4-h2">Ready to harmonize your data</h2>
            <p className="a4-sub small">Get a walkthrough, sample models, and a deployment plan aligned to your roadmap.</p>
          </div>
          <form className="a4-form" onSubmit={(e)=>e.preventDefault()}>
            <label className="sr-only" htmlFor="email">Work email</label>
            <input id="email" type="email" placeholder="Work email" required/>
            <button className="a4-btn solid" type="submit">Request demo</button>
          </form>
        </div>
      </section>

      <footer className="a4-footer">
        <div className="a4-wrap a4-footer-inner">
          <div className="a4-brand mini">
            <span className="a4-orb" aria-hidden="true" /><span className="a4-logo-text">AIEDHA</span>
          </div>
          <p className="a4-footnote">© {new Date().getFullYear()} AIEDHA. All rights reserved.</p>
        </div>
      </footer>

      {modal && <MaterialsModal data={modal} onClose={close} />}
    </div>
  );
}

const FEATURES = [
  { key:"profiling", title:"Data profiling", body:"Types, ranges, null density, uniqueness, outliers, drift.", icon:<Ico path="M4 12h16M12 4v16M6 6l12 12" /> },
  { key:"cleaning", title:"Data cleaning", body:"Trim, case, parse units, coerce types, standardize, dedupe.", icon:<Ico path="M3 14l6 6L21 6" /> },
  { key:"dqpipe", title:"DQ pipelines", body:"Rules with severities, SLAs, notifications, and auto-remediation.", icon:<Ico path="M4 4h16v6H4zM4 14h16v6H4z" /> },
  { key:"matching", title:"Entity matching", body:"Fuzzy and learned matching for products, outlets, customers.", icon:<Ico path="M8 8a4 4 0 118 0 4 4 0 11-8 0zm8 8l4 4" /> },
  { key:"refdata", title:"Reference data", body:"Dictionaries, code lists, mapping tables, and versioning.", icon:<Ico path="M4 8h16M4 12h10M4 16h7" /> },
  { key:"drift", title:"Schema & value drift", body:"Detect new columns, type changes, range anomalies over time.", icon:<Ico path="M3 12l6 6 12-12" /> },
  { key:"metadata", title:"Metadata & lineage", body:"Glossary, ownership, policies, and end-to-end lineage.", icon:<Ico path="M2 7h20M2 12h14M2 17h10" /> },
  { key:"observability", title:"Observability & SLAs", body:"Freshness, volume, failure rates, drift, alerts.", icon:<Ico path="M12 3v18M3 12h18" /> },
];

const MATERIALS = {
  profiling: {
    title:"Data profiling",
    what:"Profiling builds truth about the shape and health of your data so you can prioritize fixes before modeling.",
    why:"Early visibility cuts rework, increases trust, and helps rank issues by impact.",
    how:"Profile at landing and post-transform. Persist metrics by column.",
    py:`import pandas as pd
df = pd.read_csv("sales.csv")
profile = pd.DataFrame({
  "column": df.columns,
  "dtype": [str(df[c].dtype) for c in df.columns],
  "null_pct": [df[c].isna().mean()*100 for c in df.columns],
  "distinct": [df[c].nunique() for c in df.columns],
})
profile.to_csv("dq_profile.csv", index=False)`,
    spark:`from pyspark.sql import functions as F
df = spark.read.csv("s3://bucket/sales.csv", header=True)
metrics = []
for c, t in df.dtypes:
  metrics.append(
    df.select(
      F.lit(c).alias("column"),
      F.lit(t).alias("dtype"),
      (F.sum(F.when(F.col(c).isNull(),1).otherwise(0))/F.count("*")*100).alias("null_pct"),
      F.countDistinct(F.col(c)).alias("distinct")
    )
  )
out = metrics[0]
for m in metrics[1:]: out = out.unionByName(m)
out.write.parquet("s3://dq/profile/")`,
  },

  cleaning: {
    title:"Data cleaning",
    what:"Normalize text and units, fix types, dedupe, enforce conformity.",
    why:"Consistency improves joins and matching and stabilizes KPIs.",
    how:"Combine reusable transforms and apply via configs.",
    py:`import pandas as pd
df = pd.read_csv("products.csv")
df["brand"] = df["brand"].str.lower().str.strip()
df["name"] = df["name"].str.lower().str.strip()
df = df.drop_duplicates(subset=["brand","name"])
df.to_csv("clean.csv", index=False)`,
    spark:`from pyspark.sql import functions as F
df = spark.read.csv("products.csv", header=True)
clean = df.withColumn("brand", F.lower(F.trim("brand"))).dropDuplicates(["brand","name"])
clean.write.parquet("clean/")`,
  },
};

function MaterialsModal({ data, onClose }) {
  const [tab, setTab] = useState("what");
  const [code, setCode] = useState("py");
  return (
    <div className="a4-modal" role="dialog" aria-modal="true">
      <div className="a4-modal-backdrop" onClick={onClose} />
      <div className="a4-modal-panel">
        <header className="a4-modal-head">
          <h3>{data.title}</h3>
          <button className="a4-iconbtn" onClick={onClose} aria-label="Close">✕</button>
        </header>

        <nav className="a4-tabs" role="tablist">
          {["what","why","how","code"].map(t => (
            <button key={t} className={tab===t?"a4-tab active":"a4-tab"} onClick={()=>setTab(t)}>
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
                <button className={code==="py"?"active":""} onClick={()=>setCode("py")}>Python</button>
                <button className={code==="spark"?"active":""} onClick={()=>setCode("spark")}>PySpark</button>
              </div>
              <pre className="a4-code"><code>{code==="py" ? data.py : data.spark}</code></pre>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Ico({ path }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
      <path d={path} stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
