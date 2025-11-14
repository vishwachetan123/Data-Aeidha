import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import "./Data_Clean.css";
import { applyNodeChanges, applyEdgeChanges, addEdge, ReactFlowProvider } from 'reactflow';
import 'reactflow/dist/style.css';
import PipelineCanvas from "../../components/Pipeline/PipelineCanvas";
import OperationDetailsPanel from "./components/OperationDetailsPanel";
import { usePipeline } from "../../contexts/PipelineContext";

/* MUI */
import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
  useTheme,
  Switch,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DownloadIcon from "@mui/icons-material/Download";
import DeleteIcon from "@mui/icons-material/Delete";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import CodeIcon from "@mui/icons-material/Code";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import EditIcon from "@mui/icons-material/Edit";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import ZoomOutIcon from "@mui/icons-material/ZoomOut";
import ZoomOutMapIcon from "@mui/icons-material/ZoomOutMap";
import FileCopyIcon from "@mui/icons-material/FileCopy";

/* --------------------------- Mock data -------------------------- */
const STARTER_DATASETS = [
  { id: "df", label: "df (primary)" },
  { id: "other", label: "other (secondary)" },
  { id: "df2", label: "df2 (union/join demo)" },
];

const CATEGORIES = [
  { id: "io", label: "I/O", sub: ["Files", "Tables", "Cloud"] },
  { id: "clean", label: "Clean", sub: ["Nulls", "Duplicates", "Outliers", "Strings"] },
  { id: "transform", label: "Transform", sub: ["Select", "Cast", "Regex", "Math", "Dates", "Window"] },
  { id: "combine", label: "Combine", sub: ["Join", "Union", "Merge"] },
  { id: "aggregate", label: "Aggregate", sub: ["Group", "Pivot", "Window"] },
  { id: "utility", label: "Utility", sub: ["Sample", "Repartition", "Cache"] },
];

/* Helper functions */
function csvToList(csv) {
  if (!csv) return "";
  return csv
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean)
    .map((c) => `'${c}'`)
    .join(", ");
}

function jsonOrString(v) {
  if (v == null) return "None";
  if (!isNaN(Number(v))) return v;
  if ((v.startsWith && v.startsWith("[") && v.endsWith && v.endsWith("]")) || (v.startsWith && v.startsWith("{") && v.endsWith && v.endsWith("}"))) return v;
  return `'${escapeQuotes(v)}'`;
}

function escapeQuotes(s = "") {
  return String(s).replaceAll('"', '\\"');
}

function escapeBackslashes(s = "") {
  return String(s).replaceAll("\\", "\\\\");
}

/* Core operations */
const OP_DEFINITIONS = [
  {
    id: "read_csv",
    category: "io",
    subtype: "Files",
    label: "Read CSV",
    params: [
      { key: "path", label: "Path", type: "text", placeholder: "input.csv" },
      { key: "header", label: "Header present", type: "checkbox", default: true },
      { key: "inferSchema", label: "Infer schema", type: "checkbox", default: true },
    ],
    toPandas: (p) => [`import pandas as pd`, `df = pd.read_csv("${p.path || "input.csv"}")`],
    toSpark: (p) => [
      'from pyspark.sql import SparkSession, functions as F, types as T, Window',
      'spark = SparkSession.builder.getOrCreate()',
      `df = spark.read.format("csv")\n  .option("header", ${p.header ? "True" : "False"})\n  .option("inferSchema", ${p.inferSchema ? "True" : "False"})\n  .load("${p.path || "input.csv"}")`,
    ],
  },
  {
    id: "fillna",
    category: "clean",
    subtype: "Nulls",
    label: "Fill NA / Nulls",
    params: [
      { key: "value", label: "Value (str or num)", type: "text", placeholder: "0 or 'unknown'" },
      { key: "subset", label: "Subset columns (comma)", type: "text", placeholder: "colA,colB" },
    ],
    toPandas: (p) =>
      p.subset
        ? [`df = df.fillna(${jsonOrString(p.value)}, subset=[${csvToList(p.subset)}])`]
        : [`df = df.fillna(${jsonOrString(p.value)})`],
    toSpark: (p) =>
      p.subset
        ? [`df = df.fillna(${jsonOrString(p.value)}, subset=[${csvToList(p.subset)}])`]
        : [`df = df.fillna(${jsonOrString(p.value)})`],
  },
  {
    id: "drop_duplicates",
    category: "clean",
    subtype: "Duplicates",
    label: "Drop Duplicates",
    params: [
      { key: "subset", label: "Subset columns (comma)", type: "text", placeholder: "colA,colB" },
      { key: "keep", label: "Keep (first,last,False)", type: "select", options: ["first", "last", "False"], default: "first" },
    ],
    toPandas: (p) =>
      p.subset
        ? [`df = df.drop_duplicates(subset=[${csvToList(p.subset)}], keep=${p.keep === "False" ? "False" : `'${p.keep}'`})`]
        : [`df = df.drop_duplicates(keep=${p.keep === "False" ? "False" : `'${p.keep}'`})`],
    toSpark: (p) => [p.subset ? `df = df.dropDuplicates([${csvToList(p.subset)}])` : `df = df.dropDuplicates()`],
  },
  {
    id: "replace_values",
    category: "clean",
    subtype: "Strings",
    label: "Replace Values",
    params: [
      { key: "column", label: "Column", type: "text" },
      { key: "oldValue", label: "Old value or regex", type: "text" },
      { key: "newValue", label: "New value", type: "text" },
      { key: "regex", label: "Regex?", type: "checkbox", default: false },
    ],
    toPandas: (p) =>
      p.regex
        ? [`df["${p.column}"] = df["${p.column}"].str.replace(r"${escapeBackslashes(p.oldValue)}", "${escapeQuotes(p.newValue)}", regex=True)`]
        : [`df["${p.column}"] = df["${p.column}"].replace(${jsonOrString(p.oldValue)}, ${jsonOrString(p.newValue)})`],
    toSpark: (p) =>
      p.regex
        ? [`df = df.withColumn("${p.column}", F.regexp_replace(F.col("${p.column}"), r"${escapeBackslashes(p.oldValue)}", "${escapeQuotes(p.newValue)}"))`]
        : [`df = df.withColumn("${p.column}", F.when(F.col("${p.column}") == ${jsonOrString(p.oldValue)}, ${jsonOrString(p.newValue)}).otherwise(F.col("${p.column}")))`],
  },
  {
    id: "select_columns",
    category: "transform",
    subtype: "Select",
    label: "Select Columns",
    params: [{ key: "cols", label: "Columns (comma)", type: "text", placeholder: "colA,colB" }],
    toPandas: (p) => [`df = df[[${csvToList(p.cols)}]]`],
    toSpark: (p) => [`df = df.select([${csvToList(p.cols)}])`],
  },
  {
    id: "join_tables",
    category: "combine",
    subtype: "Join",
    label: "Join Tables",
    params: [
      { key: "other_df", label: "Other DataFrame", type: "text", placeholder: "other_df" },
      { key: "join_type", label: "Join Type", type: "select", options: ["inner", "left", "right", "full"], default: "inner" },
      { key: "on_columns", label: "Join Columns (comma)", type: "text", placeholder: "id,name" },
    ],
    toPandas: (p) => [`df = df.merge(${p.other_df}, how='${p.join_type}', on='${p.on_columns}')`],
    toSpark: (p) => [`df = df.join(${p.other_df}, on=[${csvToList(p.on_columns)}], how='${p.join_type}')`],
  },
  {
    id: "write_parquet",
    category: "io",
    subtype: "Files",
    label: "Write Parquet",
    params: [
      { key: "path", label: "Output path", type: "text", placeholder: "output.parquet or /mnt/path" },
      { key: "mode", label: "Mode", type: "select", options: ["overwrite", "append", "errorifexists", "ignore"], default: "overwrite" },
    ],
    toPandas: (p) => [`df.to_parquet("${p.path || "output.parquet"}", index=False)`],
    toSpark: (p) => [`df.write.mode("${p.mode || "overwrite"}").parquet("${p.path || "output"}")`],
  },
];

/* --------------------------- Hexagon Geometry -------------------------- */
const HEX_SIZE = 60;
const PILL_HEIGHT = 36;
const PILL_MARGIN = 18;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function hexPoints(cx, cy, size) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6;
    pts.push(`${cx + size * Math.cos(angle)},${cy + size * Math.sin(angle)}`);
  }
  return pts.join(" ");
}

function nodeRadius(node) {
  const v = HEX_SIZE + PILL_MARGIN + PILL_HEIGHT / 2;
  const w = (node._pw || 176) / 2;
  return Math.max(HEX_SIZE, v, w);
}

const targetTouch = (a, b) => nodeRadius(a) + nodeRadius(b);

function resolveOverlaps(nodes, width, height, iterations = 100) {
  const pts = nodes.map((n) => ({ id: n.id, x: n.x, y: n.y, _pw: n._pw }));
  const minX = HEX_SIZE + 8,
    minY = HEX_SIZE + 8,
    maxX = Math.max(width - HEX_SIZE - 8, minX + 20),
    maxY = Math.max(height - HEX_SIZE - 8, minY + 20);
  
  for (let it = 0; it < iterations; it++) {
    let moved = false;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i],
          b = pts[j],
          dx = b.x - a.x,
          dy = b.y - a.y,
          dist = Math.hypot(dx, dy) || 0.0001,
          target = targetTouch(a, b);
        if (dist < target) {
          const o = (target - dist) / 2,
            ux = dx / dist,
            uy = dy / dist;
          a.x -= ux * o;
          a.y -= uy * o;
          b.x += ux * o;
          b.y += uy * o;
          moved = true;
        }
      }
    }
    for (const p of pts) {
      p.x = clamp(p.x, minX, maxX);
      p.y = clamp(p.y, minY, maxY);
    }
    if (!moved) break;
  }
  return pts;
}

/* --------------------------- Main Component -------------------------------- */
export default function Data_Clean() {
  const theme = useTheme();
  const canvasRef = useRef(null);
  const zoomWrapRef = useRef(null);
  
  // Get pipeline state and dispatch from context
  const { state: { nodes, edges, selectedNode: contextSelectedNode }, dispatch } = usePipeline();
  
  // Local component state
  const [steps, setSteps] = useState([]);
  const [codeTab, setCodeTab] = useState(0);
  const [paramDialogOpen, setParamDialogOpen] = useState(false);
  const [editingStepId, setEditingStepId] = useState(null);
  const [editingDraft, setEditingDraft] = useState(null);
  const [scale, setScale] = useState(1);
  const [dragging, setDragging] = useState(null);
  const [hoverTarget, setHoverTarget] = useState(null);
  const [snappedTarget, setSnappedTarget] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [subFilter, setSubFilter] = useState("");
  const [search, setSearch] = useState("");
  const [showDataPreview, setShowDataPreview] = useState(false);
  const [operationPanelOpen, setOperationPanelOpen] = useState(false);
  
  // Alias the selectedNode from context for easier reference
  const selectedNode = contextSelectedNode;
  
  // Dataset state
  const [datasets] = useState(STARTER_DATASETS);
  const [selectedDataset, setSelectedDataset] = useState(datasets[0].id);

  // Before/after demo rows
  const [beforeRows] = useState([
    { id: 1, name: "Alice", email: "alice@example.com", amount: 120.5, signup_date: "2025-01-10" },
    { id: 2, name: "Bob", email: null, amount: null, signup_date: "2025-02-22" },
    { id: 3, name: "Carlos", email: "carlos@ex.com", amount: 250.0, signup_date: "2025-03-11" },
  ]);
  
  // Handle node selection
  const handleNodeClick = useCallback((event, node) => {
    setSelectedNode(node);
    setOperationPanelOpen(true);
  }, []);
  
  // Update node data when parameters change
  const handleNodeUpdate = useCallback((updatedNode) => {
    if (!updatedNode) return;
    
    dispatch({
      type: 'UPDATE_NODE',
      payload: {
        id: updatedNode.id,
        data: updatedNode.data
      }
    });
    
    setSelectedNode(updatedNode);
  }, [dispatch]);
  
  // Close operation panel
  const handleClosePanel = useCallback(() => {
    setOperationPanelOpen(false);
    setSelectedNode(null);
  }, []);

  const afterRows = useMemo(() => {
    if (steps.length === 0) return beforeRows;
    const last = steps[steps.length - 1];
    const def = OP_DEFINITIONS.find((d) => d.id === last.opId);
    if (!def) return beforeRows;
    
    if (def.id === "fillna") {
      const v = last.params?.value ?? "";
      return beforeRows.map((r) => ({ 
        ...r, 
        email: r.email ?? (v.startsWith("'") ? v.replaceAll("'", "") : v),
        amount: r.amount ?? (isNaN(Number(v)) ? r.amount : Number(v))
      }));
    }
    if (def.id === "replace_values") {
      const { column, oldValue, newValue, regex } = last.params || {};
      return beforeRows.map((r) => {
        const val = r[column];
        if (val == null) return r;
        if (regex) {
          try {
            const re = new RegExp(oldValue);
            return { ...r, [column]: String(val).replace(re, newValue) };
          } catch {
            return r;
          }
        }
        return { ...r, [column]: val === oldValue ? newValue : val };
      });
    }
    return beforeRows;
  }, [steps, beforeRows]);

  // Helper function to find the most recently added node that can be connected to
  const findLastNode = useCallback((nodes, edges) => {
    if (nodes.length === 0) return null;
    
    // If there are no edges, return the last node
    if (edges.length === 0) {
      return nodes[nodes.length - 1];
    }
    
    // Find all nodes that are sources of edges
    const sourceNodeIds = new Set(edges.map(edge => edge.source));
    
    // Find the most recent node that is not a source of any edge
    for (let i = nodes.length - 1; i >= 0; i--) {
      if (!sourceNodeIds.has(nodes[i].id)) {
        return nodes[i];
      }
    }
    
    // If all nodes are sources, return the last node
    return nodes[nodes.length - 1];
  }, []);

  /* ADD STEP - Only creates hexagon when operation is clicked */
  const addNode = useCallback((stepOrId, connectToId = null) => {
    try {
      let stepId, newStep, def;
      
      // Get the last node that's not a source (has no incoming edges)
      const lastNode = findLastNode(nodes, edges);
      
      // Use the provided connectToId or the last node's ID
      const targetId = connectToId || (lastNode ? lastNode.id : null);
      
      if (typeof stepOrId === 'string') {
        // Handle operation ID string
        def = OP_DEFINITIONS.find(d => d.id === stepOrId);
        if (!def) {
          console.error('Operation definition not found for:', stepOrId);
          return null;
        }
        
        stepId = `node-${Date.now()}`;
        const params = {};
        (def.params || []).forEach(p => {
          params[p.key] = p.default !== undefined ? p.default : '';
        });
        
        newStep = { 
          id: stepId, 
          opId: stepOrId, 
          params, 
          missingFlag: false, 
          addFeature: false,
          title: def.label,
          connectedTo: targetId
        };

        // Calculate position for the new node
        let position = { 
          x: 100 + Math.random() * 200, 
          y: 100 + Math.random() * 200 
        };
        
        // If there's a target node, position the new node to its right
        if (targetId) {
          const targetNode = nodes.find(node => node.id === targetId);
          if (targetNode) {
            position = {
              x: (targetNode.position?.x || 0) + 200,
              y: targetNode.position?.y || 0
            };
          }
        }

        // Create the new node with explicit styling
        const newNodeId = `node-${Date.now()}`;
        const newNode = {
          id: newNodeId,
          type: 'hexNode',
          position,
          data: {
            ...newStep,
            label: def.label || newStep.opId,
            description: def.description || '',
            icon: def.icon || '📊',
            opType: newStep.opId
          },
          style: {
            width: 200,
            minHeight: 60,
            fontFamily: 'var(--ff-sans, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif)',
            cursor: 'pointer',
            userSelect: 'none',
            transition: 'all 0.3s',
            '--bg-card': '#ffffff',
            '--text-primary': '#0f172a',
            '--text-secondary': '#374151',
            '--ff-sans': 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            '--fs-12': '0.75rem',
            '--fs-14': '0.875rem',
            '--rad-8': '8px',
            '--shadow-sm': '0 1px 2px rgba(0,0,0,.06), 0 1px 1px rgba(0,0,0,.04)',
            '--shadow-lg': '0 10px 30px rgba(0,0,0,.15)'
          },
          sourcePosition: 'right',
          targetPosition: 'left'
        };

        // Update state in a single batch
        setSteps(prevSteps => [...prevSteps, newStep]);
        dispatch({ type: 'ADD_NODE', payload: newNode });
        
        // If there's a target node, create a connection
        if (targetId) {
          const newEdge = {
            id: `e${targetId}-${stepId}-${Date.now()}`,
            source: targetId,
            target: stepId,
            type: 'smoothstep',
            animated: true,
            style: {
              stroke: '#94a3b8',
              strokeWidth: 2,
            },
            markerEnd: {
              type: 'arrowclosed',
              color: '#94a3b8',
            },
          };
          dispatch({ type: 'ADD_EDGE', payload: newEdge });
          
          // Update the new node's position to be to the right of the target node
          const targetNode = nodes.find(n => n.id === targetId);
          if (targetNode) {
            const updatedNode = {
              ...newNode,
              position: {
                x: (targetNode.position?.x || 0) + 200,
                y: targetNode.position?.y || 0
              }
            };
            dispatch({ type: 'UPDATE_NODE', payload: updatedNode });
          }
        }
        
        setActiveNodeId(stepId);
        setTimeout(() => openParamDialog(stepId), 80);
        
        return stepId;
      } else {
        console.error('Invalid step type:', typeof stepOrId);
        return null;
      }
    } catch (error) {
      console.error('Error adding node:', error);
      return null;
    }
  }, [dispatch, nodes]);

  const openParamDialog = useCallback((stepId) => {
    const step = steps.find(s => s.id === stepId);
    if (step) {
      setEditingStepId(stepId);
      setEditingDraft(JSON.parse(JSON.stringify(step)));
      setParamDialogOpen(true);
    }
  }, [steps]);

  const applyParamDialog = useCallback(() => {
    if (!editingStepId) {
      setParamDialogOpen(false);
      return;
    }
    setSteps((prev) => prev.map((st) => (st.id === editingStepId ? { ...st, ...editingDraft } : st)));
    setParamDialogOpen(false);
    setEditingStepId(null);
  }, [editingStepId, editingDraft]);

  const updateDraftKey = useCallback((key, value) => {
    setEditingDraft((d) => ({ ...d, params: { ...(d?.params || {}), [key]: value } }));
  }, []);

  const removeStep = useCallback((stepId) => {
    setSteps((prev) => prev.filter((st) => st.id !== stepId));
    setActiveNodeId(null);
  }, []);

  const handleEditStep = useCallback((stepId) => {
    openParamDialog(stepId);
  }, [openParamDialog]);

  const handleDeleteStep = useCallback((id) => {
    dispatch({ type: 'DELETE_NODE', payload: id });
    setSteps(steps => steps.filter((step) => step.id !== id));
  }, [dispatch]);

  /* Enhanced drag functionality with PROPER connection joining */
  useEffect(() => {
    function onMove(e) {
      if (!dragging) return;
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      
      const inv = 1 / scale;
      let x = (e.clientX - rect.left) * inv - dragging.offsetX;
      let y = (e.clientY - rect.top) * inv - dragging.offsetY;

      const dnode = nodes.find((n) => n.id === dragging.id);
      let closest = null,
        best = Infinity,
        touchDist = null,
        dist = null;

      for (const n of nodes) {
        if (n.id === dnode.id) continue;
        const dx = n.position.x - x,
          dy = n.position.y - y;
        const d = Math.hypot(dx, dy) || 0.0001;
        const t = targetTouch({ ...dnode, x, y }, n);
        const delta = Math.abs(d - t);
        if (delta < best) {
          best = delta;
          closest = n;
          touchDist = t;
          dist = d;
        }
      }

      const EPS = 8; // Increased epsilon for better snapping
      if (closest) {
        if (dist <= touchDist + EPS) {
          const vx = x - closest.position.x,
            vy = y - closest.position.y;
          const vlen = Math.hypot(vx, vy) || 1;
          x = closest.position.x + (vx / vlen) * touchDist;
          y = closest.position.y + (vy / vlen) * touchDist;
          setHoverTarget(closest.id);
          setSnappedTarget(closest.id);
        } else {
          setHoverTarget(null);
          setSnappedTarget(null);
        }
      } else {
        setHoverTarget(null);
        setSnappedTarget(null);
      }

      // Update node position
      dispatch({ 
        type: 'UPDATE_NODE_POSITION', 
        payload: { 
          id: dragging.id, 
          position: { x, y } 
        } 
      });
    }

    function onUp() {
      if (!dragging) return;
      
      // CREATE CONNECTION when snapped
      if (snappedTarget) {
        const fromNode = nodes.find(n => n.id === dragging.id);
        const toNode = nodes.find(n => n.id === snappedTarget);
        
        if (fromNode && toNode && fromNode.id !== toNode.id) {
          // Create edge between nodes
          const newEdge = {
            id: `edge-${fromNode.id}-${toNode.id}`,
            source: fromNode.id,
            target: toNode.id,
            type: 'smoothstep',
          };
          
          dispatch({ type: 'ADD_EDGE', payload: newEdge });
          console.log(`✅ Connected ${fromNode.data?.label} to ${toNode.data?.label}`);
        }
      }
      
      setDragging(null);
      setHoverTarget(null);
      setSnappedTarget(null);
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [dragging, nodes, snappedTarget, scale, dispatch]);

  const startDrag = useCallback((e, node) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const inv = 1 / scale;
    setDragging({
      id: node.id,
      offsetX: (e.clientX - rect.left) * inv - node.position.x,
      offsetY: (e.clientY - rect.top) * inv - node.position.y,
    });
    
    // Show connection preview
    setHoverTarget(null);
    setSnappedTarget(null);
    
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setActiveNodeId(node.id);
    
    // Prevent text selection during drag
    e.preventDefault();
  }, [scale]);

  /* Zoom controls */
  const zoomIn = useCallback(() => setScale((s) => clamp(s + 0.1, 0.6, 2)), []);
  const zoomOut = useCallback(() => setScale((s) => clamp(s - 0.1, 0.6, 2)), []);
  const zoomReset = useCallback(() => setScale(1), []);

  useEffect(() => {
    function onWheel(e) {
      const ctrlLike = e.ctrlKey || e.metaKey;
      if (!ctrlLike) return;
      e.preventDefault();
      setScale((s) => clamp(s + (e.deltaY > 0 ? -0.1 : 0.1), 0.6, 2));
    }
    const el = canvasRef.current;
    if (el) el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      if (el) el.removeEventListener("wheel", onWheel);
    };
  }, []);

  /* Filtered operations */
  const filteredOps = useMemo(() => {
    return OP_DEFINITIONS.filter((op) => {
      const okCat = !categoryFilter || op.category === categoryFilter;
      const okSub = !subFilter || op.subtype === subFilter;
      const okSearch = !search || op.label.toLowerCase().includes(search.toLowerCase()) || op.id.includes(search);
      return okCat && okSub && okSearch;
    });
  }, [categoryFilter, subFilter, search]);

  /* Code generation */
  const generateCode = (mode = "pandas") => {
    const header =
      mode === "spark"
        ? [
            "# PySpark Pipeline generated by AIEDHA",
            "from pyspark.sql import SparkSession, functions as F, types as T, Window",
            "spark = SparkSession.builder.getOrCreate()",
            "# seed df before running steps if needed",
          ]
        : [
            "# Python (pandas) Pipeline generated by AIEDHA",
            "import pandas as pd",
            "# seed df before running steps if needed",
          ];

    const body = steps.flatMap((st) => {
      const def = OP_DEFINITIONS.find((d) => d.id === st.opId);
      if (!def) return ["# Unknown step"];
      const p = st.params || {};
      return mode === "spark" ? def.toSpark?.(p) ?? ["# not implemented for spark"] : def.toPandas?.(p) ?? ["# not implemented for pandas"];
    });

    const footer = mode === "spark" 
      ? ["# df.show(20)", "df.write.mode('overwrite').parquet('output')"] 
      : ["print(df.head())", "df.to_parquet('output.parquet', index=False)"];
    
    return [...header, "", ...body, "", ...footer].join("\n");
  };

  const pandasCode = useMemo(() => generateCode("pandas"), [steps]);
  const sparkCode = useMemo(() => generateCode("spark"), [steps]);

  const autoAdjustLayout = useCallback(() => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      // This would need to be adapted for React Flow's node system
      console.log("Auto-adjust layout triggered");
    }
  }, []);

  /* Copy code helper */
  const copyToClipboard = useCallback(async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
  }, []);

  /* Connection paths for visual relationships */
  const connections = useMemo(() => {
    return edges.map(edge => ({
      from: nodes.find(n => n.id === edge.source),
      to: nodes.find(n => n.id === edge.target)
    })).filter(c => c.from && c.to);
  }, [edges, nodes]);

  function connectionPath(a, b) {
    const x1 = a.position.x,
      y1 = a.position.y,
      x2 = b.position.x,
      y2 = b.position.y,
      mx = (x1 + x2) / 2,
      my = (y1 + y2) / 2,
      dx = x2 - x1,
      dy = y2 - y1,
      len = Math.hypot(dx, dy) || 1,
      px = -dy / len,
      py = dx / len,
      o = 20;
    const cx = mx + px * o,
      cy = my + py * o;
    return { 
      d: `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`, 
      labelX: mx + px * 14, 
      labelY: my + py * 14 
    };
  }

  /* Self-tests */
  const [tests] = useState(() => {
    const t = [];
    t.push({ name: "escapeQuotes", pass: escapeQuotes('a"b') === 'a\\"b' });
    t.push({ name: "csvToList", pass: csvToList("a,b") === "'a', 'b'" });
    return t;
  });

  const renderPipeline = () => {
    return (
      <div className="pipeline-container" style={{ height: '600px', position: 'relative' }}>
        <ReactFlowProvider>
          <PipelineCanvas 
            nodes={nodes}
            edges={edges}
            
            onNodesChange={(changes) => {
              const updatedNodes = applyNodeChanges(changes, nodes);
              dispatch({ type: 'UPDATE_NODES', payload: updatedNodes });
            }}
            onEdgesChange={(changes) => {
              const updatedEdges = applyEdgeChanges(changes, edges);
              dispatch({ type: 'UPDATE_EDGES', payload: updatedEdges });
            }}
            onConnect={(connection) => {
              const newEdge = addEdge(connection, edges);
              dispatch({ type: 'UPDATE_EDGES', payload: newEdge });
            }}
            onNodeClick={(event, node) => {
              dispatch({ type: 'SET_SELECTED_NODE', payload: node });
            }}
          />
        </ReactFlowProvider>
      </div>
    );
  };

  // Main render
  return (
    <Box component="div" sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Header Section */}
      <Box 
        component="header"
        sx={{ 
          borderBottom: 1, 
          borderColor: 'divider', 
          bgcolor: 'background.paper',
          position: 'relative',
          top: 0,
          zIndex: 1100,
          width: '100%',
          py: 1
        }}
      >
        <Box 
          component="div"
          sx={{ 
            maxWidth: 1400, 
            mx: 'auto', 
            px: 2, 
            display: 'flex', 
            alignItems: 'center', 
            gap: 2 
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            AIEDHA Pipeline Builder
          </Typography>
          <Typography variant="caption" sx={{ color: "primary.main", bgcolor: "primary.light", p: "4px 8px", borderRadius: 1 }}>
            Hex Canvas • Pandas & PySpark
          </Typography>

          <Box sx={{ 
            display: 'flex', 
            gap: 1, 
            mb: 2,
            '& .MuiFormControl-root': { 
              minWidth: 100,
              maxWidth: 120,
              '& .MuiInputBase-root': {
                height: '32px',
                '& .MuiSelect-select': {
                  padding: '6px 12px',
                  fontSize: '0.8rem'
                }
              },
              '& .MuiInputLabel-root': {
                transform: 'translate(14px, 8px) scale(1)',
                '&.MuiInputLabel-shrink': {
                  transform: 'translate(14px, -9px) scale(0.75)'
                }
              }
            },
            '& .MuiPopover-paper': {
              minWidth: '100px !important',
              width: 'auto !important',
              maxWidth: '140px !important',
              marginTop: '4px',
              '& .MuiMenu-list': {
                py: 0,
                minWidth: '100px !important',
                '& .MuiMenuItem-root': {
                  minHeight: '28px',
                  fontSize: '0.8rem',
                  padding: '2px 8px',
                  '&:hover': {
                    backgroundColor: 'rgba(0, 0, 0, 0.04)'
                  }
                }
              }
            }
          }}>
            <FormControl size="small" variant="outlined" sx={{ width: 'auto' }}>
              <InputLabel>Category</InputLabel>
              <Select
                value={categoryFilter}
                label="Category"
                sx={{ '& .MuiSelect-select': { padding: '6px 12px' } }}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setSubFilter("");
                }}
              >
                <MenuItem value="">All Categories</MenuItem>
                {CATEGORIES.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" variant="outlined" sx={{ width: 'auto' }}>
              <InputLabel>Subtype</InputLabel>
              <Select 
                value={subFilter} 
                label="Subtype" 
                onChange={(e) => setSubFilter(e.target.value)}
                sx={{ '& .MuiSelect-select': { padding: '6px 12px' } }}
              >
                <MenuItem value="">All Subtypes</MenuItem>
                {(CATEGORIES.find((c) => c.id === categoryFilter)?.sub || []).map((s) => (
                  <MenuItem key={s} value={s}>
                    {s}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Box>
      </Box>
      
      {/* Main Content */}
      <Box component="main" sx={{ flex: 1, p: 2 }}>
        <Box sx={{ maxWidth: 1400, mx: 'auto' }}>
          <Grid container spacing={2}>
            {/* Left: Operations */}
            <Grid item xs={12} md={3}>
              <Paper sx={{ p: 2, mb: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    Operations
                  </Typography>
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <Tooltip title="Zoom In">
                      <IconButton size="small" onClick={zoomIn}>
                        <ZoomInIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Zoom Out">
                      <IconButton size="small" onClick={zoomOut}>
                        <ZoomOutIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Reset Zoom">
                      <IconButton size="small" onClick={zoomReset}>
                        <ZoomOutMapIcon />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>
                <Box sx={{ mt: 2 }}>
                  {OP_DEFINITIONS.filter(op => 
                    (categoryFilter === "" || op.category === categoryFilter) &&
                    (subFilter === "" || op.subtype === subFilter) &&
                    (search === "" || op.label.toLowerCase().includes(search.toLowerCase()))
                  ).map((op) => (
                    <Button
                      key={op.id}
                      fullWidth
                      variant="outlined"
                      onClick={() => addNode(op.id)}
                      sx={{
                        mb: 1,
                        justifyContent: 'flex-start',
                        textTransform: 'none',
                        py: 1,
                        pl: 2,
                        pr: 1,
                        textAlign: 'inherit',
                        '&:hover': {
                          bgcolor: 'action.hover',
                        },
                      }}
                      startIcon={
                        <Box
                          component="svg"
                          viewBox="0 0 60 60"
                          width={24}
                          height={24}
                          style={{ overflow: "visible" }}
                        >
                          <polygon
                            points={hexPoints(30, 30, 12)}
                            fill="#fff"
                            stroke="#b1b1b7"
                            strokeWidth="1.5"
                            style={{ pointerEvents: "none" }}
                          />
                        </Box>
                      }
                    >
                      {op.label}
                    </Button>
                  ))}
                </Box>
              </Paper>
            </Grid>

            {/* Center: Canvas */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2, height: 500, position: "relative", overflow: "hidden" }}>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    Pipeline Canvas
                  </Typography>
                  <Typography variant="caption" sx={{ color: "text.secondary" }}>
                    Steps: {steps.length} • Connections: {connections.length} • Zoom: {Math.round(scale * 100)}%
                  </Typography>
                </Box>

                <Box sx={{ height: '100%', position: 'relative' }}>
                  {renderPipeline()}
                  {nodes.length === 0 && (
                    <Box
                      sx={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        textAlign: "center",
                        color: "text.secondary",
                        pointerEvents: "none",
                        zIndex: 1
                      }}
                    >
                      <Typography variant="h6" gutterBottom>
                        No Pipeline Steps
                      </Typography>
                      <Typography variant="body2">
                        Add operations from the palette to build your pipeline
                      </Typography>
                      <Typography variant="caption" sx={{ display: "block", mt: 1 }}>
                        Drag hexagons together to create connections
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Paper>
            </Grid>

            {/* Right: code preview + before/after */}
            <Grid item xs={12} md={3}>
              <Paper sx={{ p: 2, mb: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    Code Preview
                  </Typography>

                  <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                    <Button
                      variant={codeTab === 0 ? "contained" : "outlined"}
                      onClick={() => setCodeTab(0)}
                      startIcon={<CodeIcon />}
                      size="small"
                    >
                      Python
                    </Button>
                    <Button
                      variant={codeTab === 1 ? "contained" : "outlined"}
                      onClick={() => setCodeTab(1)}
                      startIcon={<CodeIcon />}
                      size="small"
                    >
                      PySpark
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => copyToClipboard(codeTab === 0 ? pandasCode : sparkCode)}
                      startIcon={<FileCopyIcon />}
                    >
                      Copy
                    </Button>
                  </Box>
                </Box>

                <Box sx={{ mt: 2, position: "relative" }}>
                  <pre style={{
                    margin: 0,
                    padding: '1rem',
                    borderRadius: 4,
                    backgroundColor: '#282c34',
                    color: '#abb2bf',
                    fontSize: '0.8rem',
                    minHeight: 200,
                    maxHeight: 200,
                    overflow: 'auto',
                    whiteSpace: 'pre-wrap',
                    wordWrap: 'break-word'
                  }}>
                    {codeTab === 0 ? pandasCode : sparkCode}
                  </pre>
                </Box>
              </Paper>

              {/* Data Preview Section Removed */}

              {/* Status */}
              <Box sx={{ mt: 2 }}>
                <Paper sx={{ p: 2 }}>
                  <Typography variant="caption">System Status</Typography>
                  <Divider sx={{ my: 1 }} />
                  <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                    {tests.map((t) => (
                      <Box
                        key={t.name}
                        sx={{
                          px: 1,
                          py: 0.5,
                          borderRadius: 1,
                          bgcolor: t.pass ? "success.light" : "warning.light",
                        }}
                      >
                        <Typography variant="caption" sx={{ fontWeight: 600 }}>
                          {t.pass ? "✓" : "•"} {t.name}
                        </Typography>
                      </Box>
                    ))}
                    <Box sx={{ px: 1, py: 0.5, borderRadius: 1, bgcolor: "info.light" }}>
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>
                        Nodes: {nodes.length}
                      </Typography>
                    </Box>
                    <Box sx={{ px: 1, py: 0.5, borderRadius: 1, bgcolor: "info.light" }}>
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>
                        Connections: {connections.length}
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              </Box>
            </Grid>
          </Grid>
        </Box>
      </Box>

      {/* Parameter Dialog */}
      <Dialog open={paramDialogOpen} onClose={() => setParamDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Step Parameters</DialogTitle>
        <DialogContent>
          {editingDraft && (() => {
            const def = OP_DEFINITIONS.find(d => d.id === editingDraft.opId);
            if (!def) return <Typography>Unknown operation</Typography>;
            
            return (
              <Box sx={{ pt: 1 }}>
                {def.params.map((param) => (
                  <Box key={param.key} sx={{ mb: 2 }}>
                    {param.type === "checkbox" ? (
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={editingDraft.params?.[param.key] || false}
                            onChange={(e) => updateDraftKey(param.key, e.target.checked)}
                          />
                        }
                        label={param.label}
                      />
                    ) : param.type === "select" ? (
                      <FormControl fullWidth size="small">
                        <InputLabel>{param.label}</InputLabel>
                        <Select
                          value={editingDraft.params?.[param.key] || param.default || ""}
                          label={param.label}
                          onChange={(e) => updateDraftKey(param.key, e.target.value)}
                        >
                          {param.options.map((opt) => (
                            <MenuItem key={opt} value={opt}>
                              {opt}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    ) : (
                      <TextField
                        fullWidth
                        size="small"
                        label={param.label}
                        value={editingDraft.params?.[param.key] || ""}
                        onChange={(e) => updateDraftKey(param.key, e.target.value)}
                        placeholder={param.placeholder}
                      />
                    )}
                  </Box>
                ))}
              </Box>
            );
          })()}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setParamDialogOpen(false)}>Cancel</Button>
          <Button onClick={applyParamDialog} variant="contained">Apply</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}