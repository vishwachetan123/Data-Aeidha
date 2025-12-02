import React, { useEffect, useMemo, useRef, useState } from "react";
import "./Data_Clean.css";
/*
  AIEDHA Pipeline Builder — Hex Canvas Edition (Bugfix + Tests)
  -------------------------------------------------------------
  Fixes applied
  - Fixed unterminated string constants in multiple places
    • HexCSS <style> string closed correctly
    • escapeQuotes / escapeBackslashes escaping corrected
    • codeToNotebookJson: split on "\n" not a broken literal
    • generateCode: join with "\n"
    • Spark read_csv template uses real newlines, not stray backslashes
    • Copy-with-footer uses "\n\n" inside string, not a broken multi-line literal
  - Fixed parameter handling for Join and Drop Columns operations
  - Added lightweight runtime tests (no deps) to catch regressions
  - Kept UX: 100 ops, dual filters, hex nodes, .ipynb export, full-screen
*/

// ------------------------------ Data Model ---------------------------------
const STARTER_DATASETS = [
  { id: "df", label: "df (primary)" },
  { id: "other", label: "other (secondary)" },
  { id: "df2", label: "df2 (union/join demo)" },
];

// Categories and subtypes for filtering
const CATEGORIES = [
  { id: "io", label: "I/O", sub: ["Files", "Tables", "Cloud"] },
  { id: "clean", label: "Clean", sub: ["Nulls", "Duplicates", "Outliers", "Strings"] },
  { id: "transform", label: "Transform", sub: ["Select", "Cast", "Regex", "Math", "Dates", "Window"] },
  { id: "combine", label: "Combine", sub: ["Join", "Union", "Merge"] },
  { id: "aggregate", label: "Aggregate", sub: ["Group", "Pivot", "Window"] },
  { id: "utility", label: "Utility", sub: ["Sample", "Repartition", "Cache"] },
];

// --- Operation Catalog: core definitions ----------------------------------
// Each op: id, category, subtype, label, description, params, toPandas, toSpark
const CORE_OPS = [
  {
    id: "read_csv",
    category: "io",
    subtype: "Files",
    label: "Read CSV",
    description: "Load a CSV as the initial dataframe.",
    params: [
      { key: "path", label: "Path", type: "text", placeholder: "input.csv", default: "input.csv" },
      { key: "header", label: "Header present", type: "checkbox", default: true },
      { key: "inferSchema", label: "Infer schema", type: "checkbox", default: true },
    ],
    toPandas: (p) => [
      "import pandas as pd",
      `df = pd.read_csv("${p.path || "input.csv"}")`,
    ],
    toSpark: (p) => [
      "from pyspark.sql import SparkSession, functions as F, types as T, Window",
      "spark = SparkSession.builder.getOrCreate()",
      `df = spark.read.format("csv")\n  .option("header", ${p.header ? "True" : "False"})\n  .option("inferSchema", ${p.inferSchema ? "True" : "False"})\n  .load("${p.path || "input.csv"}")`,
    ],
  },
  {
    id: "drop_duplicates",
    category: "clean",
    subtype: "Duplicates",
    label: "Drop Duplicates",
    description: "Remove duplicate rows optionally by subset columns.",
    params: [
      { key: "subset", label: "Subset columns (comma)", type: "text", placeholder: "colA,colB", default: "" },
      { key: "keep", label: "Keep (first,last,False)", type: "select", options: ["first", "last", "False"], default: "first" },
    ],
    toPandas: (p) => [
      p.subset && p.subset.trim()
        ? `df = df.drop_duplicates(subset=[${csvToList(p.subset)}], keep=${p.keep === "False" ? "False" : `'${p.keep}'`})`
        : `df = df.drop_duplicates(keep=${p.keep === "False" ? "False" : `'${p.keep}'`})`,
    ],
    toSpark: (p) => [
      p.subset && p.subset.trim() ? `df = df.dropDuplicates([${csvToList(p.subset)}])` : `df = df.dropDuplicates()`
    ],
  },
  {
    id: "filter_query",
    category: "transform",
    subtype: "Select",
    label: "Filter / Query",
    description: "Filter rows by an expression.",
    params: [
      { key: "expr", label: "Expression", type: "text", placeholder: "colA > 10 and colB == 'x'", default: "colA > 10" },
    ],
    toPandas: (p) => [`df = df.query("${escapeQuotes(p.expr || "colA > 10")}")`],
    toSpark: (p) => [`df = df.filter("${escapeQuotes(p.expr || "colA > 10")}")`],
  },
  {
    id: "select_columns",
    category: "transform",
    subtype: "Select",
    label: "Select Columns",
    description: "Keep only selected columns.",
    params: [{ key: "cols", label: "Columns (comma)", type: "text", placeholder: "colA,colB", default: "colA,colB" }],
    toPandas: (p) => [`df = df[[${csvToList(p.cols)}]]`],
    toSpark: (p) => [`df = df.select([${csvToList(p.cols)}])`],
  },
  {
    id: "rename_columns",
    category: "transform",
    subtype: "Strings",
    label: "Rename Columns",
    description: "Rename columns like old:new,old2:new2",
    params: [{ key: "mapping", label: "Mapping", type: "text", placeholder: "old:new,qty:quantity", default: "old:new" }],
    toPandas: (p) => [`df = df.rename(columns={${pairsToObj(p.mapping)}})`],
    toSpark: (p) => pairsToArray(p.mapping).map(([o, n]) => `df = df.withColumnRenamed("${o}", "${n}")`),
  },
  {
    id: "replace_values",
    category: "clean",
    subtype: "Strings",
    label: "Replace Values",
    description: "Replace value or regex in a column.",
    params: [
      { key: "column", label: "Column", type: "text", default: "colA" },
      { key: "oldValue", label: "Old value or regex", type: "text", default: "old" },
      { key: "newValue", label: "New value", type: "text", default: "new" },
      { key: "regex", label: "Regex?", type: "checkbox", default: false },
    ],
    toPandas: (p) => [
      p.regex
        ? `df["${p.column || "colA"}"] = df["${p.column || "colA"}"].str.replace(r"${escapeBackslashes(p.oldValue)}", "${escapeQuotes(p.newValue)}", regex=True)`
        : `df["${p.column || "colA"}"] = df["${p.column || "colA"}"].replace(${jsonOrString(p.oldValue)}, ${jsonOrString(p.newValue)})`,
    ],
    toSpark: (p) => [
      p.regex
        ? `df = df.withColumn("${p.column || "colA"}", F.regexp_replace(F.col("${p.column || "colA"}"), r"${escapeBackslashes(p.oldValue)}", "${escapeQuotes(p.newValue)}"))`
        : `df = df.withColumn("${p.column || "colA"}", F.when(F.col("${p.column || "colA"}") == ${jsonOrString(p.oldValue)}, ${jsonOrString(p.newValue)}).otherwise(F.col("${p.column || "colA"}")))`,
    ],
  },
  {
    id: "fillna",
    category: "clean",
    subtype: "Nulls",
    label: "Fill NA / Nulls",
    description: "Fill missing values optionally by subset columns.",
    params: [
      { key: "value", label: "Value (str or num)", type: "text", placeholder: "0 or 'unknown'", default: "0" },
      { key: "subset", label: "Subset columns (comma)", type: "text", placeholder: "colA,colB", default: "" },
    ],
    toPandas: (p) => [
      p.subset && p.subset.trim()
        ? `df = df.fillna(${jsonOrString(p.value)}, subset=[${csvToList(p.subset)}])`
        : `df = df.fillna(${jsonOrString(p.value)})`,
    ],
    toSpark: (p) => [
      p.subset && p.subset.trim() ? `df = df.fillna(${jsonOrString(p.value)}, subset=[${csvToList(p.subset)}])` : `df = df.fillna(${jsonOrString(p.value)})`,
    ],
  },
  {
    id: "cast_type",
    category: "transform",
    subtype: "Cast",
    label: "Cast Type",
    description: "Cast a column to a new dtype.",
    params: [
      { key: "column", label: "Column", type: "text", default: "colA" },
      { key: "dtype", label: "Dtype (int,float,string,date)", type: "text", placeholder: "int", default: "int" },
    ],
    toPandas: (p) => [`df["${p.column || "colA"}"] = df["${p.column || "colA"}"].astype("${p.dtype || "int"}")`],
    toSpark: (p) => [`df = df.withColumn("${p.column || "colA"}", F.col("${p.column || "colA"}").cast("${p.dtype || "int"}"))`],
  },
  {
    id: "regex_extract",
    category: "transform",
    subtype: "Regex",
    label: "Regex Extract",
    description: "Extract regex group into a new column.",
    params: [
      { key: "column", label: "Source column", type: "text", default: "colA" },
      { key: "pattern", label: "Pattern", type: "text", default: "\\d+" },
      { key: "target", label: "Target column", type: "text", default: "extracted" },
      { key: "group", label: "Group index", type: "number", default: 1 },
    ],
    toPandas: (p) => [
      `df["${p.target || "extracted"}"] = df["${p.column || "colA"}"].str.extract(r"${escapeBackslashes(p.pattern || "\\d+")}", expand=False).iloc[:, ${Number(p.group) - 1 || 0}]`,
    ],
    toSpark: (p) => [
      `df = df.withColumn("${p.target || "extracted"}", F.regexp_extract(F.col("${p.column || "colA"}"), r"${escapeBackslashes(p.pattern || "\\d+")}", ${Number(p.group) || 1}))`,
    ],
  },
  {
    id: "drop_columns",
    category: "clean",
    subtype: "Strings",
    label: "Drop Columns",
    description: "Remove columns by name.",
    params: [{ key: "cols", label: "Columns (comma)", type: "text", placeholder: "colA,colB", default: "colA,colB" }],
    toPandas: (p) => [`df = df.drop(columns=[${csvToList(p.cols)}])`],
    toSpark: (p) => [`df = df.drop(${csvToList(p.cols)})`],
  },
  {
    id: "sort_values",
    category: "transform",
    subtype: "Select",
    label: "Sort / Order By",
    description: "Sort rows by columns.",
    params: [
      { key: "cols", label: "Columns (comma)", type: "text", placeholder: "colA,colB", default: "colA" },
      { key: "ascending", label: "Ascending?", type: "checkbox", default: true },
    ],
    toPandas: (p) => [`df = df.sort_values(by=[${csvToList(p.cols)}], ascending=${p.ascending !== false})`],
    toSpark: (p) => [`df = df.orderBy([${csvToList(p.cols)}], ascending=${p.ascending !== false})`],
  },
  {
    id: "groupby_agg",
    category: "aggregate",
    subtype: "Group",
    label: "GroupBy + Agg",
    description: "Group and aggregate columns.",
    params: [
      { key: "by", label: "Group by (comma)", type: "text", placeholder: "colA,colB", default: "colA" },
      { key: "agg", label: "Agg mapping col:func, e.g. sales:sum,qty:mean", type: "text", default: "colB:sum" },
    ],
    toPandas: (p) => [
      `df = df.groupby([${csvToList(p.by)}]).agg({${pairsToObj(p.agg)}}).reset_index()`,
    ],
    toSpark: (p) => {
      const exprs = pairsToArray(p.agg).map(([c, f]) => `F.${f}("${c}").alias("${c}_${f}")`).join(", ");
      return [`df = df.groupBy(${csvToList(p.by)}).agg(${exprs})`];
    },
  },
  {
    id: "join",
    category: "combine",
    subtype: "Join",
    label: "Join",
    description: "Join with another dataset.",
    params: [
      { key: "right", label: "Right dataset id", type: "select", options: STARTER_DATASETS.map(d => d.id), default: "other" },
      { key: "on", label: "Join keys (comma)", type: "text", placeholder: "id", default: "id" },
      { key: "how", label: "How", type: "select", options: ["inner", "left", "right", "outer"], default: "inner" },
      { key: "suffixes", label: "Suffixes L,R", type: "text", placeholder: "_x,_y", default: "_x,_y" },
    ],
    toPandas: (p) => [
      `df = df.merge(${p.right || "other"}, on=[${csvToList(p.on)}], how='${p.how || "inner"}', suffixes=${csvToTuple(p.suffixes) || "('_x','_y')"})`,
    ],
    toSpark: (p) => [
      `df = df.join(${p.right || "other"}, on=[${csvToList(p.on)}], how='${p.how || "inner"}')`,
    ],
  },
  {
    id: "union",
    category: "combine",
    subtype: "Union",
    label: "Union / Append",
    description: "Append another dataframe with same schema.",
    params: [
      { key: "right", label: "Right dataset id", type: "select", options: STARTER_DATASETS.map(d => d.id), default: "df2" },
      { key: "dedup", label: "Drop dup after union?", type: "checkbox", default: false },
    ],
    toPandas: (p) => [
      `df = pd.concat([df, ${p.right || "df2"}], ignore_index=True)`,
      ...(p.dedup ? ["df = df.drop_duplicates()"] : []),
    ],
    toSpark: (p) => [
      `df = df.unionByName(${p.right || "df2"}, allowMissingColumns=True)`,
      ...(p.dedup ? ["df = df.dropDuplicates()"] : []),
    ],
  },
  {
    id: "limit",
    category: "utility",
    subtype: "Sample",
    label: "Limit / Head",
    description: "Limit number of rows.",
    params: [{ key: "n", label: "Rows", type: "number", default: 100 }],
    toPandas: (p) => [`df = df.head(${Number(p.n) || 100})`],
    toSpark: (p) => [`df = df.limit(${Number(p.n) || 100})`],
  },
  {
    id: "write_parquet",
    category: "io",
    subtype: "Files",
    label: "Write Parquet",
    description: "Persist the dataframe as Parquet.",
    params: [
      { key: "path", label: "Output path", type: "text", placeholder: "output.parquet or /mnt/path", default: "output.parquet" },
      { key: "mode", label: "Mode", type: "select", options: ["overwrite", "append", "errorifexists", "ignore"], default: "overwrite" },
    ],
    toPandas: (p) => [
      `df.to_parquet("${p.path || "output.parquet"}", index=False)`
    ],
    toSpark: (p) => [
      `df.write.mode("${p.mode || "overwrite"}").parquet("${p.path || "output"}")`
    ],
  },
];

// Expand to 100 ops by creating themed variants that map to the same generators
const OP_DEFINITIONS = (() => {
  const out = [...CORE_OPS];
  const themes = [
    { suffix: "_string_clean", category: "clean", subtype: "Strings", label: "String Clean" },
    { suffix: "_date_parse", category: "transform", subtype: "Dates", label: "Date Parse" },
    { suffix: "_math_scale", category: "transform", subtype: "Math", label: "Scale Column" },
    { suffix: "_window_rank", category: "aggregate", subtype: "Window", label: "Window Rank" },
  ];
  let i = 0;
  while (out.length < 100) {
    const t = themes[i % themes.length];
    out.push({
      id: `gen${out.length}${t.suffix}`,
      category: t.category,
      subtype: t.subtype,
      label: t.label,
      description: `${t.label} placeholder op for demo catalogs`,
      params: [
        { key: "column", label: "Column", type: "text", default: "colA" },
        { key: "note", label: "Note", type: "text", placeholder: "explain what to do", default: "placeholder operation" },
      ],
      toPandas: (p) => [`# ${t.label} on ${p.column || "col"}: ${p.note || ""}`],
      toSpark: (p) => [`# ${t.label} on ${p.column || "col"}: ${p.note || ""}`],
    });
    i += 1;
  }
  return out;
})();

// ------------------------------ Helpers -----------------------------------
function csvToList(csv) {
  if (!csv || typeof csv !== 'string') return "";
  const parts = csv.split(",").map((c) => c.trim()).filter(Boolean);
  if (parts.length === 0) return "";
  return parts.map((c) => `'${c}'`).join(", ");
}

function csvToTuple(csv) {
  if (!csv || typeof csv !== 'string') return "('_x','_y')";
  const arr = csv.split(",").map((c) => c.trim());
  if (arr.length < 2) return "('_x','_y')";
  return `('${arr[0]}','${arr[1]}')`;
}

function pairsToArray(s) {
  if (!s || typeof s !== 'string') return [];
  return s.split(",")
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => {
      const parts = p.split(":").map((x) => x.trim());
      return parts.length === 2 ? parts : null;
    })
    .filter(pair => pair !== null);
}

function pairsToObj(s) { 
  const pairs = pairsToArray(s);
  if (pairs.length === 0) return "'colB': 'sum'";
  return pairs.map(([k, v]) => `'${k}': '${v}'`).join(", "); 
}

function jsonOrString(v) {
  if (v == null || v === "") return "None";
  if (!isNaN(Number(v))) return v;
  if ((v.startsWith("[") && v.endsWith("]")) || (v.startsWith("{") && v.endsWith("}"))) return v;
  return `'${escapeQuotes(v)}'`;
}

function escapeQuotes(s = "") { 
  return String(s).replace(/"/g, '\\"'); 
}

function escapeBackslashes(s = "") { 
  return String(s).replace(/\\/g, '\\\\'); 
}

// --------------------------- Notebook Export -------------------------------
function codeToNotebookJson(code) {
  // Minimal nbformat v4 notebook with one code cell
  return {
    cells: [
      { cell_type: "code", execution_count: null, metadata: {}, outputs: [], source: code.split("\n") },
    ],
    metadata: { kernelspec: { display_name: "Python 3", language: "python", name: "python3" }, language_info: { name: "python" } },
    nbformat: 4,
    nbformat_minor: 5,
  };
}

function downloadNotebook(filename, code) {
  const data = codeToNotebookJson(code);
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

// ---------------------------- Hex Utilities --------------------------------
function HexNode({ label, selected, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`relative select-none cursor-pointer group transition-transform active:scale-[0.98]`}
      title={label}
    >
      <div className={`hex w-40 h-24 ${selected ? "ring-4 ring-indigo-400" : ""}`}></div>
      <div className="absolute inset-0 flex items-center justify-center px-3 text-center">
        <div className="text-xs font-medium leading-snug text-slate-800 group-hover:text-indigo-700">
          {label}
        </div>
      </div>
    </div>
  );
}

// Pure CSS hex using clip-path (for non-Tailwind users, see CSS file too)
const HexCSS = () => (
  <style>{`
    .hex { position: relative; background: white; border: 1px solid #e2e8f0; filter: drop-shadow(0 1px 2px rgba(2,6,23,0.05)); clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%); }
  `}</style>
);

// --------------------------- Main Component --------------------------------
export default function AIEDHADataPipelineBuilder() {
  const [steps, setSteps] = useState([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [showSpark, setShowSpark] = useState(false);
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("");
  const [sub, setSub] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const canvasRef = useRef(null);

  const pandasCode = useMemo(() => generateCode(steps, "pandas"), [steps]);
  const sparkCode = useMemo(() => generateCode(steps, "spark"), [steps]);

  // Build grouped catalog view with filters
  const filteredOps = useMemo(() => {
    return OP_DEFINITIONS.filter((op) => {
      const okCat = !cat || op.category === cat;
      const okSub = !sub || op.subtype === sub;
      const okSearch = !search || op.label.toLowerCase().includes(search.toLowerCase()) || op.id.includes(search);
      return okCat && okSub && okSearch;
    });
  }, [cat, sub, search]);

  // Fullscreen API
  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);
  
  function toggleFullscreen() {
    const el = canvasRef.current;
    if (!el) return;
    if (!document.fullscreenElement) el.requestFullscreen();
    else document.exitFullscreen();
  }

  function addStepById(opId) {
    const op = OP_DEFINITIONS.find((d) => d.id === opId);
    if (!op) return;
    
    // Initialize params with default values
    const params = {};
    (op.params || []).forEach((p) => {
      params[p.key] = p.default !== undefined ? p.default : 
                     (p.type === "checkbox" ? false : 
                     (p.type === "number" ? 0 : ""));
    });
    
    // Add the new step
    setSteps(prevSteps => {
      const newSteps = [...prevSteps, { 
        opId: op.id, 
        params: params
      }];
      // Set active index to the new step
      setActiveIndex(newSteps.length - 1);
      return newSteps;
    });
  }

  function updateParam(index, key, value) {
    setSteps(prev => {
      const newSteps = [...prev];
      newSteps[index] = {
        ...newSteps[index],
        params: {
          ...newSteps[index].params,
          [key]: value
        }
      };
      return newSteps;
    });
  }

  function move(index, dir) {
    const j = index + dir;
    if (j < 0 || j >= steps.length) return;
    const copy = steps.slice();
    [copy[index], copy[j]] = [copy[j], copy[index]];
    setSteps(copy);
    setActiveIndex(j);
  }

  function remove(index) {
    setSteps((prev) => prev.filter((_, i) => i !== index));
    setActiveIndex(-1);
  }

  // --- Lightweight runtime tests (no libraries) ---------------------------
  const [testResults, setTestResults] = useState([]);
  useEffect(() => {
    const tr = [];
    const assert = (name, cond) => tr.push({ name, pass: !!cond });

    // helpers
    assert('escapeQuotes', escapeQuotes('a"b') === 'a\\"b');
    assert('escapeBackslashes', escapeBackslashes('a\\b') === 'a\\\\b');
    assert('csvToList', csvToList('a,b') === "'a', 'b'");
    assert('csvToList empty', csvToList('') === "");
    assert('pairsToObj', pairsToObj('x:y, a:b') === "'x': 'y', 'a': 'b'");

    // notebook split
    const nb = codeToNotebookJson("print('hi')\nprint('bye')");
    assert('notebook split lines', Array.isArray(nb.cells[0].source) && nb.cells[0].source.length === 2);

    // generate code join newline
    const codeJoined = generateCode([{ opId: 'limit', params: { n: 5 } }], 'pandas');
    assert('generateCode newline', codeJoined.includes('\n'));

    setTestResults(tr);
  }, []);

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-slate-50 to-slate-100 text-slate-900">
      <HexCSS />
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-slate-200">
        <div className="mx-auto max-w-[1600px] px-4 py-3 flex items-center gap-3">
          <div className="text-2xl font-bold tracking-tight">AIEDHA Pipeline Builder</div>
          <span className="text-xs ml-2 px-2 py-1 rounded-full bg-blue-100 text-blue-700">Hex Canvas • 100 Ops • Pandas & PySpark</span>
          <div className="ml-auto flex items-center gap-2">
            {/* Filters */}
            <select className="px-2 py-2 border rounded text-sm" value={cat} onChange={(e) => { setCat(e.target.value); setSub(""); }}>
              <option value="">All Categories</option>
              {CATEGORIES.map((c) => (<option key={c.id} value={c.id}>{c.label}</option>))}
            </select>
            <select className="px-2 py-2 border rounded text-sm" value={sub} onChange={(e) => setSub(e.target.value)}>
              <option value="">All Subtypes</option>
              {(CATEGORIES.find((c) => c.id === cat)?.sub || []).map((s) => (<option key={s} value={s}>{s}</option>))}
            </select>
            <input
              className="px-3 py-2 rounded border border-slate-300 text-sm"
              placeholder="Search operations"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button className={`px-3 py-2 rounded text-sm border ${showSpark ? "bg-indigo-600 text-white" : "bg-white"}`} onClick={() => setShowSpark((v) => !v)}>
              {showSpark ? "Show Pandas" : "Show PySpark"}
            </button>
            <button className="px-3 py-2 rounded text-sm border" onClick={toggleFullscreen}>{isFullscreen ? "Exit Full Screen" : "Full Screen"}</button>
          </div>
        </div>
      </header>

      <main ref={canvasRef} className="mx-auto max-w-[1600px] px-4 py-6 grid grid-cols-12 gap-4">
        {/* Palette */}
        <aside className="col-span-3 bg-white border border-slate-200 rounded-2xl p-3 shadow-sm flex flex-col min-h-[78vh]">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-semibold">Operations</h2>
            <span className="text-xs text-slate-500">{filteredOps.length} of {OP_DEFINITIONS.length}</span>
          </div>
          <div className="grid grid-cols-1 gap-2 overflow-auto pr-1">
            {filteredOps.map((op) => (
              <button key={op.id} onClick={() => addStepById(op.id)} className="text-left p-3 border rounded-xl hover:bg-slate-50">
                <div className="font-medium text-sm">{op.label}</div>
                <div className="text-xs text-slate-500">{op.category} • {op.subtype}</div>
              </button>
            ))}
          </div>
        </aside>

        {/* Canvas + Params */}
        <section className="col-span-5 flex flex-col gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-3 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-semibold">Pipeline</h2>
              <div className="text-xs text-slate-500">Steps: {steps.length}</div>
            </div>
            {steps.length === 0 ? (
              <div className="text-sm text-slate-500 p-6 text-center">Click an operation to add. Drag reorder is not included now, use arrows on each step.</div>
            ) : (
              <div className="overflow-x-auto">
                <div className="flex items-center gap-4 py-3 min-w-max">
                  <HexNode label="Read/Seed" />
                  {steps.map((st, i) => {
                    const def = OP_DEFINITIONS.find((d) => d.id === st.opId);
                    if (!def) return null;
                    return (
                      <React.Fragment key={i}>
                        <div className="h-[2px] w-10 bg-slate-300" />
                        <div className="flex flex-col items-center gap-2">
                          <HexNode label={`${i + 1}. ${def.label}`} selected={i === activeIndex} onClick={() => setActiveIndex(i)} />
                          <div className="flex items-center gap-1">
                            <button className="px-2 py-1 text-xs border rounded" onClick={() => move(i, -1)}>↑</button>
                            <button className="px-2 py-1 text-xs border rounded" onClick={() => move(i, +1)}>↓</button>
                            <button className="px-2 py-1 text-xs border rounded text-red-600" onClick={() => remove(i)}>Delete</button>
                            <button className="px-2 py-1 text-xs border rounded" onClick={() => setActiveIndex(i)}>Edit</button>
                          </div>
                        </div>
                      </React.Fragment>
                    );
                  })}
                  <div className="h-[2px] w-10 bg-slate-300" />
                  <HexNode label="Write/Output" />
                </div>
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-3 shadow-sm">
            <h3 className="font-semibold mb-2">Parameters</h3>
            {activeIndex < 0 ? (
              <div className="text-sm text-slate-500">Select a hex step to edit its parameters.</div>
            ) : (
              <ParamEditor
                step={steps[activeIndex]}
                def={OP_DEFINITIONS.find((d) => d.id === steps[activeIndex]?.opId)}
                onChange={(k, v) => updateParam(activeIndex, k, v)}
              />
            )}
          </div>

          <TestPanel results={testResults} />
        </section>

        {/* Code and Notebook */}
        <aside className="col-span-4 bg-white border border-slate-200 rounded-2xl p-3 shadow-sm flex flex-col min-h-[78vh]">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Code Preview</h2>
            <div className="flex items-center gap-2">
              <button className={`px-3 py-1 border rounded ${!showSpark ? "bg-indigo-100" : ""}`} onClick={() => setShowSpark(false)}>Pandas</button>
              <button className={`px-3 py-1 border rounded ${showSpark ? "bg-indigo-100" : ""}`} onClick={() => setShowSpark(true)}>PySpark</button>
            </div>
          </div>

          <pre className="mt-3 p-3 bg-slate-900 text-slate-100 rounded-xl text-xs overflow-auto flex-1 whitespace-pre-wrap">
            {showSpark ? sparkCode : pandasCode}
          </pre>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <CopyButton text={showSpark ? sparkCode : pandasCode} label="Copy code" />
            <button className="px-3 py-2 border rounded hover:bg-slate-50" onClick={() => navigator.clipboard.writeText((showSpark ? sparkCode : pandasCode) + "\n\n# generated by AIEDHA Hex Canvas")}>Copy with footer</button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <button className="px-3 py-2 border rounded hover:bg-slate-50" onClick={() => downloadNotebook("pipeline_pandas.ipynb", pandasCode)}>Download .ipynb (Pandas)</button>
            <button className="px-3 py-2 border rounded hover:bg-slate-50" onClick={() => downloadNotebook("pipeline_pyspark.ipynb", sparkCode)}>Download .ipynb (PySpark)</button>
          </div>
        </aside>
      </main>

      <footer className="mx-auto max-w-[1600px] px-4 pb-10">
        <div className="text-xs text-slate-500">Tip: use Category and Subtype filters to quickly find an operation. Hex nodes show your lineage at a glance.</div>
      </footer>
    </div>
  );
}

function ParamEditor({ step, def, onChange }) {
  if (!step || !def) {
    return <div className="text-sm text-slate-500 p-2">No operation selected or operation not found.</div>;
  }

  const params = def.params || [];
  
  if (params.length === 0) {
    return <div className="text-sm text-slate-500 p-2">No parameters needed for this operation.</div>;
  }

  // Ensure step.params exists
  step.params = step.params || {};

  return (
    <div className="space-y-4 p-2">
      {params.map((param) => {
        const value = step.params[param.key] ?? param.default ?? '';
        const paramId = `param-${def.id}-${param.key}`;
        
        return (
          <div key={param.key} className="space-y-1">
            <label 
              htmlFor={paramId}
              className="block text-sm font-medium text-gray-700"
            >
              {param.label}
            </label>
            
            {param.type === 'select' ? (
              <select
                id={paramId}
                className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                value={value}
                onChange={(e) => onChange(param.key, e.target.value)}
              >
                {param.options?.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            ) : param.type === 'checkbox' ? (
              <div className="flex items-center h-10">
                <input
                  id={paramId}
                  type="checkbox"
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  checked={!!value}
                  onChange={(e) => onChange(param.key, e.target.checked)}
                />
                <span className="ml-2 text-sm text-gray-700">
                  {param.placeholder || param.label}
                </span>
              </div>
            ) : param.type === 'number' ? (
              <input
                id={paramId}
                type="number"
                className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                placeholder={param.placeholder || ''}
                value={value}
                onChange={(e) => {
                  const newValue = e.target.value === '' ? '' : parseFloat(e.target.value);
                  onChange(param.key, isNaN(newValue) ? 0 : newValue);
                }}
              />
            ) : (
              <input
                id={paramId}
                type="text"
                className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                placeholder={param.placeholder || ''}
                value={value}
                onChange={(e) => onChange(param.key, e.target.value)}
              />
            )}
            
            {param.description && (
              <p className="text-xs text-gray-500 mt-1">{param.description}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}

function CopyButton({ text, label = "Copy" }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      className={`px-3 py-2 border rounded ${ok ? "bg-green-600 text-white" : "hover:bg-slate-50"}`}
      onClick={() => {
        navigator.clipboard.writeText(text);
        setOk(true);
        setTimeout(() => setOk(false), 1200);
      }}
    >
      {ok ? "Copied" : label}
    </button>
  );
}

function TestPanel({ results }) {
  if (!results?.length) return null;
  const passed = results.filter(r => r.pass).length;
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-3 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Self-tests</h3>
        <span className={`text-xs px-2 py-1 rounded-full ${passed === results.length ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
          {passed}/{results.length} passed
        </span>
      </div>
      <ul className="mt-2 space-y-1 text-xs">
        {results.map((r) => (
          <li key={r.name} className={r.pass ? 'text-green-700' : 'text-amber-700'}>
            {r.pass ? '✓' : '•'} {r.name}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ------------------------- Code Generation ---------------------------------
function generateCode(steps, mode) {
  const header = mode === "spark"
    ? [
        "# PySpark Pipeline generated by AIEDHA",
        "from pyspark.sql import SparkSession, functions as F, types as T, Window",
        "spark = SparkSession.builder.getOrCreate()",
        "# Seed a dataframe as 'df' before running steps below if you skipped 'Read CSV'",
        "# df = spark.read.parquet('path')",
      ]
    : [
        "# Pandas Pipeline generated by AIEDHA",
        "import pandas as pd",
        "# Seed a dataframe as 'df' before running steps below if you skipped 'Read CSV'",
        "# df = pd.read_parquet('path.parquet')",
      ];

  const body = steps.flatMap((st) => {
    const def = OP_DEFINITIONS.find((d) => d.id === st.opId);
    if (!def) return ["# Unknown step skipped"];
    const params = st.params || {};
    
    if (mode === "spark") {
      if (def.toSpark) {
        const result = def.toSpark(params);
        return Array.isArray(result) ? result : [result];
      }
      return ["# Not implemented for Spark"];
    } else {
      if (def.toPandas) {
        const result = def.toPandas(params);
        return Array.isArray(result) ? result : [result];
      }
      return ["# Not implemented for Pandas"];
    }
  });

  const footer = mode === "spark"
    ? ["", "# df.show(20)", "# df.write.mode('overwrite').parquet('output')"]
    : ["", "# print(df.head(20))", "# df.to_parquet('output.parquet', index=False)"];

  return [...header, "", ...body, ...footer].join("\n");
}

// --- Optional CSS extract if Tailwind is not available ---------------------
export const CSS_EXTRACT_HINT = `
/* Vanilla CSS helpers. Scope with a wrapper class. */
.wrapper { background: #f8fafc; color: #0f172a; min-height: 100vh; }
.card { background:white; border:1px solid #e2e8f0; border-radius: 1rem; padding: 0.75rem; box-shadow: 0 1px 2px rgba(2,6,23,0.05); }
.btn { border:1px solid #cbd5e1; border-radius: 0.5rem; padding: 0.5rem 0.75rem; background: white; }
.input { border:1px solid #cbd5e1; border-radius: 0.5rem; padding: 0.5rem 0.75rem; }
.code { background:#0b1220; color:#e2e8f0; border-radius: 0.75rem; padding: 0.75rem; }
.hex { position: relative; background: white; border:1px solid #e2e8f0; filter: drop-shadow(0 1px 2px rgba(2,6,23,0.05)); clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%); }
`;