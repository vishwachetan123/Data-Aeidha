// HexagonJoinerPlain.jsx (no JSX, self-contained)
// Adds: precise edge-snap before join, selected hex highlight,
// join types + column mapping, and a visible "Create" button.
import React, { useEffect, useRef, useState, useCallback } from "react";
import { createPortal } from "react-dom";

const e = React.createElement;

// =========================
// Inline CSS (no external import needed)
// =========================
const HJ_CSS = `
:root { --hj-chrome: 220px; }
*,*::before,*::after{ box-sizing: border-box; }
.hj-root{ padding:24px; background:linear-gradient(180deg,#f7fbff,#ffffff); min-height:100dvh; width:100%; box-sizing:border-box; display:flex; flex-direction:column; gap:16px; }
.hj-header{ width:100%; display:flex; justify-content:space-between; align-items:center; padding:0 8px; }
.hj-header h3{ margin:0; color:#1f2937; font-weight:600; }
.hj-actions button{ margin-left:8px; padding:6px 12px; border:1px solid #e5e7eb; border-radius:8px; background:#fff; font-size:14px; cursor:pointer; outline:none; }
.hj-actions button:focus{ box-shadow:0 0 0 3px rgba(2,132,199,0.14); }

.hj-body{ display:grid; grid-template-columns: 1fr 360px; gap:16px; align-items:start; }
@media (max-width: 1100px){ .hj-body{ grid-template-columns: 1fr; } }

.hj-canvas{ position:relative; width:100%; background:#fff; border:1px solid #e5e7eb; border-radius:12px; box-shadow:inset 0 0 0 1px rgba(0,0,0,0.03); min-height:420px; height:calc(100dvh - var(--hj-chrome)); max-height:calc(100dvh - var(--hj-chrome)); overflow:hidden; }
.hj-svg{ position:absolute; inset:0; width:100%; height:100%; }
.hj-node{ position:absolute; user-select:none; touch-action:none; }
.hj-node.selected svg polygon{ stroke:#0ea5e9 !important; stroke-width:3 !important; filter: drop-shadow(0 0 0 rgba(0,0,0,0)) drop-shadow(0 0 10px rgba(14,165,233,.35)); }
.hj-pill{ position:absolute; left:50%; transform:translateX(-50%); white-space:nowrap; background:#fff; border-radius:8px; padding:6px 10px; box-shadow:0 1px 2px rgba(0,0,0,.06), 0 1px 1px rgba(0,0,0,.04); display:inline-flex; align-items:center; gap:8px; z-index:40; }
.hj-pill-text{ max-width:260px; font-size:12px; color:#374151; font-weight:600; overflow:hidden; text-overflow:ellipsis; }
.hj-pill-actions button{ border:none; background:transparent; cursor:pointer; padding:2px 4px; }

/* Right panel */
.hj-panel{ background:#fff; border:1px solid #e5e7eb; border-radius:12px; box-shadow:inset 0 0 0 1px rgba(0,0,0,0.03); padding:12px; position:relative; }
.hj-panel h4{ margin:0 0 6px; }
.hj-kv{ display:grid; grid-template-columns: 120px 1fr; gap:6px 8px; font-size:13px; margin-bottom:10px; }
.hj-kv .k{ color:#6b7280; }
.hj-kv .v{ color:#111827; }
.hj-table{ width:100%; border-collapse:collapse; font-size:12px; margin-top:8px; }
.hj-table th, .hj-table td{ border:1px solid #e5e7eb; padding:6px 8px; text-align:left; }
.hj-table thead{ background:#f8fafc; }
.hj-panel .small{ font-size:11px; color:#6b7280; }

/* Modal */
.hj-modal-backdrop{ position:fixed; inset:0; display:flex; align-items:center; justify-content:center; background:rgba(0,0,0,0.3); z-index:9999; -webkit-backdrop-filter: blur(1px); backdrop-filter: blur(1px); }
.hj-modal{ width:min(680px, 94vw); max-height:85dvh; overflow:auto; background:#fff; border-radius:12px; padding:16px; box-shadow:0 10px 30px rgba(0,0,0,0.15); animation: fadeIn .25s ease; }
@keyframes fadeIn{ from{opacity:0; transform:translateY(10px);} to{opacity:1; transform:translateY(0);} }
.hj-modal-header{ display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; }
.hj-modal-title{ font-size:14px; font-weight:600; }
.hj-modal-sub{ font-size:12px; color:#6b7280; }
.hj-modal-label{ font-size:12px; color:#4b5563; margin:6px 0; }
.hj-modal-list{ max-height:140px; overflow:auto; }
.hj-row{ display:flex; align-items:center; gap:8px; font-size:13px; margin:2px 0; }
.hj-input, .hj-select{ width:100%; border:1px solid #e5e7eb; border-radius:6px; padding:6px 8px; font-size:13px; margin:8px 0; background:#fff; }
.hj-modal-actions{ display:flex; justify-content:flex-end; align-items:center; gap:8px; }
.hj-modal-actions button{ padding:6px 12px; border-radius:8px; border:1px solid #e5e7eb; background:#fff; font-size:14px; line-height:1.2; color:#111827; }
.hj-primary{ background:#0284c7 !important; color:#fff !important; border-color:#0284c7 !important; min-width:120px; font-weight:600; }
.hj-join-types{ display:flex; gap:8px; flex-wrap:wrap; margin:6px 0 4px; }
.hj-chip{ display:inline-flex; align-items:center; gap:6px; border:1px solid #e5e7eb; border-radius:999px; padding:6px 10px; cursor:pointer; user-select:none; }
.hj-chip.active{ border-color:#0284c7; background:#e0f2fe; }
.hj-chip svg{ width:18px; height:18px; }
.hj-pair-row{ display:grid; grid-template-columns: 1fr 24px 1fr auto; gap:8px; align-items:center; }
.hj-muted{ color:#6b7280; font-size:12px; }
`;

// =========================
// Geometry + helpers
// =========================
const HEX_SIZE = 56;
const PILL_HEIGHT = 36;
const PILL_MARGIN = 18;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function hexPoints(cx, cy, size){ const pts=[]; for(let i=0;i<6;i++){ const angle=(Math.PI/3)*i - Math.PI/6; pts.push(`${cx + size*Math.cos(angle)},${cy + size*Math.sin(angle)}`); } return pts.join(" "); }
function nodeRadius(node){ const v = HEX_SIZE+PILL_MARGIN+PILL_HEIGHT/2; const w = (node._pw||176)/2; return Math.max(HEX_SIZE,v,w); }
// Exact border distance between two nodes (no gap)
const targetTouch = (a,b)=> nodeRadius(a) + nodeRadius(b);

function resolveOverlaps(nodes, width, height, iterations=100){
  const pts = nodes.map(n=>({id:n.id,x:n.x,y:n.y,_pw:n._pw}));
  const minX=HEX_SIZE+8,minY=HEX_SIZE+8,maxX=Math.max(width-HEX_SIZE-8,minX+20),maxY=Math.max(height-HEX_SIZE-8,minY+20);
  for(let it=0;it<iterations;it++){
    let moved=false;
    for(let i=0;i<pts.length;i++){
      for(let j=i+1;j<pts.length;j++){
        const a=pts[i],b=pts[j],dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy)||0.0001,target=targetTouch(a,b);
        if(dist<target){ const o=(target-dist)/2,ux=dx/dist,uy=dy/dist; a.x-=ux*o;a.y-=uy*o;b.x+=ux*o;b.y+=uy*o;moved=true; }
      }
    }
    for(const p of pts){ p.x=clamp(p.x,minX,maxX); p.y=clamp(p.y,minY,maxY); }
    if(!moved) break;
  }
  return pts;
}

// =========================
// Table join utilities (inner/left/right/full) with column mapping
// =========================
function buildKey(row, cols){ return cols.map(c=>String(row[c])).join("||"); }
function mergeRow(a, b, aCols, bCols){
  const out = { ...a };
  for(const c of bCols){ out[c in out ? `${c}_B` : c] = b ? b[c] : undefined; }
  return out;
}
function joinTables(rowsA, rowsB, pairList, type){
  const aCols = Array.from(new Set(rowsA.flatMap(r=>Object.keys(r))));
  const bColsRaw = Array.from(new Set(rowsB.flatMap(r=>Object.keys(r))));
  const keyA = pairList.map(p=>p.a);
  const keyB = pairList.map(p=>p.b);
  const idxB = new Map();
  for(const rb of rowsB){ const k = buildKey(rb, keyB); if(!idxB.has(k)) idxB.set(k, []); idxB.get(k).push(rb); }
  const out = []; const usedB = new Set();
  if(type === "inner" || type === "left" || type === "full"){
    for(const ra of rowsA){ const k = buildKey(ra, keyA); const matches = idxB.get(k);
      if(matches && matches.length){ for(const rb of matches){ out.push(mergeRow(ra, rb, aCols, bColsRaw)); usedB.add(rb); } }
      else if(type !== "inner"){ out.push(mergeRow(ra, null, aCols, bColsRaw)); }
    }
  }
  if(type === "right" || type === "full"){
    for(const rb of rowsB){ if(usedB.has(rb)) continue; const fakeA = Object.fromEntries(aCols.map(c=>[c, undefined])); out.push(mergeRow(fakeA, rb, aCols, bColsRaw)); }
  }
  const bColsFinal = bColsRaw.map(c => aCols.includes(c) ? `${c}_B` : c);
  return { rows: out, columns: [...aCols, ...bColsFinal] };
}

// =========================
// Main component
// =========================
export default function HexagonJoinerPlain(){
  // Inject CSS
  useEffect(()=>{ const ID="hj-inline-style"; if(!document.getElementById(ID)){ const s=document.createElement("style"); s.id=ID; s.textContent=HJ_CSS; document.head.appendChild(s);} },[]);

  const canvasRef = useRef(null);
  const zoomWrapRef = useRef(null);

  const initialTables = {
    A: { meta: { owner:"Data Platform", domain:"Sales", sla:"D+1", pii:false, freshness:"24h", cost:"₹ —", lastUpdated:"2025-10-31" }, columns:["user_id","order_id","order_value","channel"], rows:[ { user_id:1, order_id:"O1001", order_value:2400, channel:"Retail"}, { user_id:2, order_id:"O1002", order_value:1200, channel:"D2C"}, { user_id:3, order_id:"O1003", order_value:1800, channel:"Retail"}, { user_id:4, order_id:"O1004", order_value:900,  channel:"Marketplace"} ] },
    B: { meta: { owner:"Data Platform", domain:"CRM",   sla:"D+1", pii:true,  freshness:"24h", cost:"₹ —", lastUpdated:"2025-10-31" }, columns:["user_id","email","region","segment"], rows:[ { user_id:1, email:"a@example.com", region:"South", segment:"Gold"}, { user_id:2, email:"b@example.com", region:"North", segment:"Silver"}, { user_id:3, email:"c@example.com", region:"West",  segment:"Platinum"}, { user_id:5, email:"e@example.com", region:"East",  segment:"Bronze"} ] }
  };

  const [nodes,setNodes]=useState([
    {id:"A",x:160,y:160,title:"Product A",keys:["user_id"],_pw:null},
    {id:"B",x:420,y:160,title:"Product B",keys:["user_id","email"],_pw:null},
  ]);
  const [tables,setTables]=useState(initialTables);

  const [dragging,setDragging]=useState(null);
  const [hoverTarget,setHoverTarget]=useState(null);
  const [snappedTarget,setSnappedTarget]=useState(null); // opens modal only when truly snapped
  const [selectedNodeId, setSelectedNodeId] = useState("A");

  const [joinModal,setJoinModal]=useState({ open:false, mode:"create", editNodeId:null, from:null, to:null, suggestions:[], selected:[], joinType:"inner", pairs:[], name:"" });
  const [productModal,setProductModal]=useState({ open:false, nodeId:null, title:"", owner:"", domain:"", sla:"", pii:false, freshness:"", keys:"" });
  const [scale,setScale]=useState(1);

  // Self-tests
  useEffect(()=>{ const a=[{id:1},{id:2}], b=[{id:1},{id:3}]; const inner=joinTables(a,b,[{a:"id",b:"id"}],"inner"); console.assert(inner.rows.length===1,"inner"); const left=joinTables(a,b,[{a:"id",b:"id"}],"left"); console.assert(left.rows.length===2,"left"); },[]);

  // Zoom controls
  const zoomIn  = useCallback(()=> setScale(s=>clamp(s+0.1, 0.6, 2)),[]);
  const zoomOut = useCallback(()=> setScale(s=>clamp(s-0.1, 0.6, 2)),[]);
  const zoomReset = useCallback(()=> setScale(1),[]);
  useEffect(()=> { function onWheel(e){ const ctrlLike = e.ctrlKey || e.metaKey; if(!ctrlLike) return; e.preventDefault(); setScale(s => clamp(s + (e.deltaY > 0 ? -0.1 : 0.1), 0.6, 2)); } const el = canvasRef.current; if(el) el.addEventListener("wheel", onWheel, { passive:false }); return ()=> { if(el) el.removeEventListener("wheel", onWheel); }; },[]);

  // Drag with strict border-snap
  useEffect(()=>{
    function onMove(e){
      if(!dragging) return;
      const rect = canvasRef.current.getBoundingClientRect();
      const inv = 1/scale;
      let x = (e.clientX - rect.left)*inv - dragging.offsetX;
      let y = (e.clientY - rect.top )*inv - dragging.offsetY;

      const dnode=nodes.find(n=>n.id===dragging.id);
      let closest=null,best=Infinity,touchDist=null,dist=null;
      for(const n of nodes){
        if(n.id===dnode.id) continue;
        const dx=n.x-x, dy=n.y-y; const d=Math.hypot(dx,dy)||0.0001; const t=targetTouch({...dnode,x,y},n); const delta=Math.abs(d-t);
        if(delta<best){ best=delta; closest=n; touchDist=t; dist=d; }
      }
      // Epsilon decides when we consider it snapped to border
      const EPS = 3; // a little slack so snapping still happens when you overshoot slightly
      if(closest){
        // If we are inside the other hex (dist < touchDist) OR just at the edge (within EPS),
        // push the dragged hex out to the exact border and mark as snapped.
        if(dist <= touchDist + EPS){
          const vx = x - closest.x, vy = y - closest.y;
          const vlen = Math.hypot(vx, vy) || 1;
          x = closest.x + (vx / vlen) * touchDist;
          y = closest.y + (vy / vlen) * touchDist;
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
      setNodes(p=>p.map(n=>n.id===dnode.id?{...n,x,y}:n));
    }
    function onUp(){ if(!dragging) return; const dnode=nodes.find(n=>n.id===dragging.id); if(snappedTarget){ openJoinModal(dnode,nodes.find(n=>n.id===snappedTarget)); } setDragging(null); setHoverTarget(null); setSnappedTarget(null); }
    window.addEventListener("pointermove",onMove);
    window.addEventListener("pointerup",onUp);
    return ()=>{ window.removeEventListener("pointermove",onMove); window.removeEventListener("pointerup",onUp); };
  },[dragging,nodes,snappedTarget,scale]);

  function startDrag(e,node){ const rect = canvasRef.current.getBoundingClientRect(); const inv = 1/scale; setDragging({ id:node.id, offsetX: (e.clientX - rect.left)*inv - node.x, offsetY: (e.clientY - rect.top )*inv - node.y }); e.currentTarget.setPointerCapture?.(e.pointerId); }

  function openJoinModal(fromNode,toNode){
    const aCols = tables[fromNode.id]?.columns || [];
    const bCols = tables[toNode.id]?.columns || [];
    const commons = aCols.filter(c=> bCols.includes(c));
    const idHints = Array.from(new Set([...aCols,...bCols].filter(k=>/(id$|_id|id_)/i.test(k))));
    const firstPair = commons[0] ? {a:commons[0], b:commons[0]} : (idHints[0] ? {a:idHints[0], b:idHints[0]} : (aCols[0] && bCols[0] ? {a:aCols[0], b:bCols[0]} : null));
    setJoinModal({ open:true, mode:"create", editNodeId:null, from:fromNode.id, to:toNode.id, suggestions:commons, selected:commons, joinType:"inner", pairs: firstPair? [firstPair] : [], name:`${fromNode.title} + ${toNode.title}` });
  }
  function openJoinEdit(node){
    const spec = tables[node.id]?.joinSpec; if(!spec) return;
    setJoinModal({ open:true, mode:"edit", editNodeId:node.id, from:spec.fromId, to:spec.toId, suggestions:[], selected:[], joinType:spec.joinType||"inner", pairs:[...spec.pairs], name: nodes.find(n=>n.id===node.id)?.title || node.id });
  }
  function openProductModal(node){
    const t = tables[node.id]||{}; const meta=t.meta||{};
    setProductModal({ open:true, nodeId:node.id, title:nodes.find(n=>n.id===node.id)?.title||node.id, owner:meta.owner||"", domain:meta.domain||"", sla:meta.sla||"", pii:!!meta.pii, freshness:meta.freshness||"", keys:(node.keys||[]).join(", ") });
  }

  function confirmJoinWithOptions(){
    const name = joinModal.name && joinModal.name.trim() ? joinModal.name.trim() : undefined;
    // create
    if(joinModal.mode!=="edit"){
      const from=nodes.find(n=>n.id===joinModal.from); const to=nodes.find(n=>n.id===joinModal.to); if(!from || !to || joinModal.pairs.length===0){ setJoinModal(p=>({...p, open:false})); return; }
      const tA = tables[from.id]; const tB = tables[to.id]; const { rows, columns } = joinTables(tA.rows, tB.rows, joinModal.pairs, joinModal.joinType);
      const newId=`${from.id}_${to.id}`; const newNode={id:newId,x:(from.x+to.x)/2+18,y:(from.y+to.y)/2+18,title:name||`${from.title} + ${to.title}`,keys:joinModal.pairs.map(p=>p.a),_pw:null};
      setNodes(prev=>{ const attached=prev.map(n=>n.id===from.id?{...n,attachedTo:newId}:n.id===to.id?{...n,attachedTo:newId}:n); const updated=attached.concat(newNode); const rect=canvasRef.current.getBoundingClientRect(); const adjusted=resolveOverlaps(updated,rect.width/scale,rect.height/scale,140); return updated.map(n=>({...n,...(adjusted.find(a=>a.id===n.id)||{})})); });
      setTables(prev=>({ ...prev, [newId]: { meta: { owner:"Data Platform", domain:`${(tables[from.id]?.meta?.domain)||""}+${(tables[to.id]?.meta?.domain)||""}`, sla:"D+1", pii:(tables[from.id]?.meta?.pii)||(tables[to.id]?.meta?.pii)||false, freshness:"24h", cost:"₹ —", lastUpdated:new Date().toISOString().slice(0,10) }, columns, rows: rows.slice(0,200), joinSpec:{ fromId:from.id, toId:to.id, joinType:joinModal.joinType, pairs:[...joinModal.pairs] } } }));
      setSelectedNodeId(newId);
      setJoinModal({open:false,mode:"create",editNodeId:null,from:null,to:null,suggestions:[],selected:[],joinType:"inner",pairs:[],name:""});
      return;
    }
    // edit existing
    const editId = joinModal.editNodeId; if(!editId) { setJoinModal(p=>({...p, open:false})); return; }
    const specFrom = joinModal.from, specTo = joinModal.to; const tA=tables[specFrom], tB=tables[specTo]; if(!tA||!tB) { setJoinModal(p=>({...p, open:false})); return; }
    const { rows, columns } = joinTables(tA.rows, tB.rows, joinModal.pairs, joinModal.joinType);
    setTables(prev=>({ ...prev, [editId]: { ...(prev[editId]||{}), columns, rows: rows.slice(0,200), joinSpec:{ fromId:specFrom, toId:specTo, joinType:joinModal.joinType, pairs:[...joinModal.pairs] } } }));
    if(name){ setNodes(prev=> prev.map(n=> n.id===editId ? { ...n, title:name } : n)); }
    setJoinModal({open:false,mode:"create",editNodeId:null,from:null,to:null,suggestions:[],selected:[],joinType:"inner",pairs:[],name:""});
  }

  function addPair(){ const aCols = tables[joinModal.from]?.columns || []; const bCols = tables[joinModal.to]?.columns || []; if(!aCols.length||!bCols.length) return; const next = { a:aCols[0], b:bCols[0] }; setJoinModal(p=>({...p, pairs:[...p.pairs, next]})); }
  function updatePair(idx, side, val){ setJoinModal(p=>{ const pairs=[...p.pairs]; pairs[idx] = { ...pairs[idx], [side]: val }; return {...p, pairs}; }); }
  function removePair(idx){ setJoinModal(p=>({ ...p, pairs: p.pairs.filter((_,i)=>i!==idx) })); }

  function addNode(){ const id=String.fromCharCode(65+nodes.length); const rect=canvasRef.current.getBoundingClientRect(); const usableW = Math.max(rect.width/scale - 280, 200); const candidate={id, x:Math.round(140+(nodes.length*120)%usableW), y:360, title:`Product ${id}`, keys:["user_id"], _pw:null}; setNodes(p=>{ const updated=[...p,candidate]; const adjusted=resolveOverlaps(updated,rect.width/scale,rect.height/scale,120); return updated.map(n=>({...n,...(adjusted.find(a=>a.id===n.id)||{})})); }); setTables(p=> ({...p, [id]: { meta:{ owner:"Data Platform", domain:"Adhoc", sla:"—", pii:false, freshness:"—", cost:"—", lastUpdated:new Date().toISOString().slice(0,10)}, columns:["user_id"], rows:[] } })); }
  function autoAdjust(){ const rect=canvasRef.current.getBoundingClientRect(); setNodes(p=>{ const adjusted=resolveOverlaps(p,rect.width/scale,rect.height/scale,160); return p.map(n=>({...n,...(adjusted.find(a=>a.id===n.id)||{})})); }); }
  function editKeys(node){ const v=prompt("Keys (comma separated)",(node.keys||[]).join(", ")); if(v!==null){ const keys=v.split(",").map(s=>s.trim()).filter(Boolean); setNodes(p=>p.map(n=>n.id===node.id?{...n,keys}:n)); } }
  const deleteNode = id => { setNodes(p=>p.filter(n=>n.id!==id)); setTables(p=>{ const q={...p}; delete q[id]; return q; }); if(selectedNodeId===id) setSelectedNodeId(null); };

  const connections = nodes.filter(n=>n.attachedTo).map(n=>({from:n,to:nodes.find(x=>x.id===n.attachedTo)})).filter(c=>c.to);
  function connectionPath(a,b){ const x1=a.x,y1=a.y,x2=b.x,y2=b.y,mx=(x1+x2)/2,my=(y1+y2)/2,dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,px=-dy/len,py=dx/len,o=20; const cx=mx+px*o,cy=my+py*o; return { d:`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`, labelX: mx+px*14, labelY: my+py*14 }; }

  // Modal scroll lock
  useEffect(()=>{ if(!joinModal.open) return; const prev = document.body.style.overflow; document.body.style.overflow = "hidden"; return ()=> { document.body.style.overflow = prev; }; },[joinModal.open]);

  // Header
  const header = e("div", { className: "hj-header" },
    e("h3", null, "Data Product Canvas"),
    e("div", { className: "hj-actions" },
      e("button", { onClick: addNode }, "Add"),
      e("button", { onClick: autoAdjust }, "Auto adjust"),
      e("button", { onClick: zoomOut, title: "Zoom out (Ctrl/⌘ + wheel)" }, "−"),
      e("button", { onClick: zoomReset, title: "Reset zoom" }, "100%"),
      e("button", { onClick: zoomIn, title: "Zoom in (Ctrl/⌘ + wheel)" }, "＋")
    )
  );

  // Connectors layer
  const connectors = e("svg", { className: "hj-svg", style: { pointerEvents: "none" } },
    connections.map((c)=>{ const p=connectionPath(c.from,c.to); return (
      e("g", { key: `${c.from.id}-${c.to.id}` },
        e("path", { d: p.d, fill: "none", stroke: "#94a3b8", strokeWidth: "2", strokeLinecap: "round" }),
        e("rect", { x: p.labelX-44, y: p.labelY-11, width: "88", height: "22", rx: "11", fill: "#fff", stroke: "#e2e8f0" }),
        e("text", { x: p.labelX, y: p.labelY+5, fontSize: "12", textAnchor: "middle", fill: "#0f172a" }, `${c.from.id} → ${c.to.id}`)
      )
    );})
  );

  // Nodes
  const nodeEls = nodes.map(node=>{
    const isHover = hoverTarget===node.id || (dragging && dragging.id===node.id && hoverTarget);
    const selected = selectedNodeId===node.id;
    const polygon = e("polygon", { points: hexPoints(HEX_SIZE,HEX_SIZE,HEX_SIZE), fill: "url(#grad)", stroke: isHover?"#0284c7":(selected?"#0ea5e9":"#e2e8f0"), strokeWidth: (isHover||selected)?3:1, style: { filter: "drop-shadow(0 6px 12px rgba(15,23,42,.06))" } });
    const defs = e("defs", null, e("linearGradient", { id:"grad", x1:"0", x2:"1" }, e("stop", { offset:"0%", stopColor:"#ffffff" }), e("stop", { offset:"100%", stopColor:"#f0f9ff" }) ) );
    const idText = e("text", { x: HEX_SIZE, y: HEX_SIZE-6, textAnchor: "middle", fontSize: "13", fontWeight: "600", fill: "#0f172a" }, node.id);
    const svg = e("svg", { width: HEX_SIZE*2, height: HEX_SIZE*2, onPointerDown: (ev)=>{ ev.preventDefault(); startDrag(ev,node); }, onClick: ()=> setSelectedNodeId(node.id) }, polygon, defs, idText);

    const pill = e("div", { ref: (el)=>{ if(!el) return; const w=el.offsetWidth; if(w && w!==node._pw){ setNodes(p=>p.map(n=>n.id===node.id?{...n,_pw:w}:n)); } }, className: "hj-pill", style: { top: HEX_SIZE+PILL_MARGIN } },
      e("div", { className: "hj-pill-text", title: node.title }, node.title),
      e("div", { className: "hj-pill-actions" },
        e("button", { onClick: ()=>{ (tables[node.id]?.joinSpec ? openJoinEdit(node) : openProductModal(node)); }, title: "Edit" }, "✎"),
        e("button", { onClick: ()=>deleteNode(node.id), title: "Delete" }, "🗑")
      )
    );

    return e("div", { key: node.id, className: `hj-node ${selected?"selected":""}`, style: { left: node.x-HEX_SIZE, top: node.y-HEX_SIZE } }, svg, pill);
  });

  // Canvas
  const zoomWrap = e("div", { ref: zoomWrapRef, className: "hj-zoom-wrap", style: { transform:`scale(${scale})`, transformOrigin:'top left', width: `${100/scale}%`, height: `${100/scale}%`, position:'relative' } }, connectors, ...nodeEls);
  const canvasScroll = e("div", { className: "hj-canvas-scroll", style: { position:'relative', height:'100%', overflow:'auto' } }, zoomWrap);
  const canvas = e("div", { ref: canvasRef, className: "hj-canvas" }, canvasScroll);

  // Right panel
  const sel = selectedNodeId ? tables[selectedNodeId] : null;
  const panel = e("div", { className: "hj-panel" },
    e("h4", null, selectedNodeId ? `Product ${selectedNodeId}` : "No selection"),
    selectedNodeId && sel ? e(React.Fragment, null,
      e("div", { className:"hj-kv" },
        e("div", { className:"k" }, "Owner"), e("div", { className:"v" }, sel.meta?.owner||"—"),
        e("div", { className:"k" }, "Domain"), e("div", { className:"v" }, sel.meta?.domain||"—"),
        e("div", { className:"k" }, "SLA"), e("div", { className:"v" }, sel.meta?.sla||"—"),
        e("div", { className:"k" }, "PII"), e("div", { className:"v" }, String(sel.meta?.pii||false)),
        e("div", { className:"k" }, "Freshness"), e("div", { className:"v" }, sel.meta?.freshness||"—"),
        e("div", { className:"k" }, "Last Updated"), e("div", { className:"v" }, sel.meta?.lastUpdated||"—")
      ),
      e("div", { className:"small" }, `${(sel.rows||[]).length} rows • ${((sel.columns)||[]).length} columns`),
      (sel.columns && sel.columns.length) ? e("table", { className:"hj-table" },
        e("thead", null, e("tr", null, sel.columns.slice(0,6).map(c=> e("th", { key:c }, c) ))),
        e("tbody", null, (sel.rows||[]).slice(0,6).map((r,i)=> e("tr", { key:i }, sel.columns.slice(0,6).map(c=> e("td", { key:c }, String(r[c]??"")) ))) )
      ) : e("div", { className:"small" }, "No data")
    ) : e("div", { className:"small" }, "Select a product hexagon to see details.")
  );

  // Join type icons
  const jtIcon = (t)=>{ const common = { width:18, height:18, viewBox:"0 0 24 24" }; const mk = (left,right,over)=> e("svg", common, e("rect", { x:3, y:5, width:8, height:14, rx:2, fill:left }), e("rect", { x:13, y:5, width:8, height:14, rx:2, fill:right }), over ? e("rect", { x:8, y:7, width:8, height:10, rx:2, fill:over }) : null ); switch(t){ case "inner": return mk("#dbeafe","#dbeafe","#93c5fd"); case "left": return mk("#93c5fd","#eee",null); case "right": return mk("#eee","#93c5fd",null); case "full": return mk("#93c5fd","#93c5fd",null); default: return mk("#eee","#eee",null);} };

  // Modal - JOIN
  const modal = joinModal.open ? createPortal(
    e("div", { className: "hj-modal-backdrop", onClick: ()=>setJoinModal(p=>({...p, open:false})) },
      e("div", { className: "hj-modal", onClick: (e)=>e.stopPropagation() },
        e("div", { className: "hj-modal-header" },
          e("div", null,
            e("div", { className: "hj-modal-title" }, joinModal.mode==="edit"?"Edit joined product":"Create joined product"),
            e("div", { className: "hj-modal-sub" }, `${joinModal.from} + ${joinModal.to}`)
          ),
          e("button", { onClick: ()=>setJoinModal(p=>({...p, open:false})) }, "✕")
        ),
        e("div", { className:"hj-modal-label" }, "Join type"),
        e("div", { className:"hj-join-types" }, ["inner","left","right","full"].map(t=> e("div", { key:t, className:`hj-chip ${joinModal.joinType===t?"active":""}`, onClick:()=>setJoinModal(p=>({...p, joinType:t})) }, jtIcon(t), e("span", null, t.toUpperCase())) )),
        e("div", { className:"hj-modal-label" }, "Join on"),
        joinModal.pairs.length===0 ? e("div", { className:"hj-muted" }, "No columns selected. Add a pair.") : null,
        ...joinModal.pairs.map((pair,idx)=> e("div", { key:idx, className:"hj-pair-row" },
          e("select", { className:"hj-select", value:pair.a, onChange:(ev)=>updatePair(idx,"a",ev.target.value) }, (tables[joinModal.from]?.columns||[]).map(c=> e("option", { key:c, value:c }, c)) ),
          e("span", { className:"hj-muted", style:{textAlign:"center" }, }, "↔"),
          e("select", { className:"hj-select", value:pair.b, onChange:(ev)=>updatePair(idx,"b",ev.target.value) }, (tables[joinModal.to]?.columns||[]).map(c=> e("option", { key:c, value:c }, c)) ),
          e("button", { onClick: ()=>removePair(idx), title:"Remove" }, "🗑")
        )),
        e("button", { onClick: addPair }, "+ Add column pair"),
        e("input", { className: "hj-input", placeholder: "Joined product name (optional)", value: joinModal.name||"", onChange: (ev)=> setJoinModal(p=>({...p, name:ev.target.value})) }),
        e("div", { className: "hj-modal-actions" },
          e("button", { onClick: ()=>setJoinModal(p=>({...p, open:false})) }, "Cancel"),
          e("button", { className: "hj-primary", style:{background:'#0284c7',color:'#fff',minWidth:100}, onClick: confirmJoinWithOptions }, joinModal.mode==="edit"?"Update":"Create")
        )
      )
    ),
    document.body
  ) : null;

  // Modal - PRODUCT (edit base table)
  const pModal = productModal.open ? createPortal(
    e("div", { className: "hj-modal-backdrop", onClick: ()=>setProductModal(p=>({...p, open:false})) },
      e("div", { className: "hj-modal", onClick: (e)=>e.stopPropagation() },
        e("div", { className: "hj-modal-header" },
          e("div", null, e("div", { className: "hj-modal-title" }, "Edit product"), e("div", { className: "hj-modal-sub" }, productModal.nodeId) ),
          e("button", { onClick: ()=>setProductModal(p=>({...p, open:false})) }, "✕")
        ),
        e("label", { className:"hj-modal-label" }, "Name"),
        e("input", { className:"hj-input", value:productModal.title, onChange:(ev)=>setProductModal(p=>({...p, title:ev.target.value})) }),
        e("label", { className:"hj-modal-label" }, "Owner"),
        e("input", { className:"hj-input", value:productModal.owner, onChange:(ev)=>setProductModal(p=>({...p, owner:ev.target.value})) }),
        e("label", { className:"hj-modal-label" }, "Domain"),
        e("input", { className:"hj-input", value:productModal.domain, onChange:(ev)=>setProductModal(p=>({...p, domain:ev.target.value})) }),
        e("label", { className:"hj-modal-label" }, "SLA"),
        e("input", { className:"hj-input", value:productModal.sla, onChange:(ev)=>setProductModal(p=>({...p, sla:ev.target.value})) }),
        e("div", { className:"hj-row" },
          e("label", { className:"hj-modal-label", style:{marginRight:8} }, "PII"),
          e("input", { type:"checkbox", checked:productModal.pii, onChange:(ev)=>setProductModal(p=>({...p, pii:ev.target.checked})) })
        ),
        e("label", { className:"hj-modal-label" }, "Freshness"),
        e("input", { className:"hj-input", value:productModal.freshness, onChange:(ev)=>setProductModal(p=>({...p, freshness:ev.target.value})) }),
        e("label", { className:"hj-modal-label" }, "Keys (comma separated)"),
        e("input", { className:"hj-input", value:productModal.keys, onChange:(ev)=>setProductModal(p=>({...p, keys:ev.target.value})) }),
        e("div", { className: "hj-modal-actions" },
          e("button", { onClick: ()=>setProductModal(p=>({...p, open:false})) }, "Cancel"),
          e("button", { className: "hj-primary", style:{background:'#0284c7',color:'#fff',minWidth:100}, onClick: ()=>{
            const id = productModal.nodeId; if(!id) return;
            setNodes(prev=> prev.map(n=> n.id===id ? { ...n, title: productModal.title, keys: productModal.keys.split(',').map(s=>s.trim()).filter(Boolean) } : n));
            setTables(prev=> ({ ...prev, [id]: { ...(prev[id]||{}), meta:{ ...(prev[id]?.meta||{}), owner:productModal.owner, domain:productModal.domain, sla:productModal.sla, pii:productModal.pii, freshness:productModal.freshness } } }));
            setProductModal({ open:false, nodeId:null, title:"", owner:"", domain:"", sla:"", pii:false, freshness:"", keys:"" });
          } }, "Save")
        )
      )
    ),
    document.body
  ) : null;

  return e("div", { className: "hj-root" }, header, e("div", { className: "hj-body" }, e("div", null, canvas), panel), modal, pModal );
}
