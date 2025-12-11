import React, { useEffect, useState, useMemo, useRef } from "react";
import { useDataSelectionContext } from "../../contexts/DataSelectionContext";
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  ScatterChart, Scatter, PieChart, Pie, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  FunnelChart, Funnel, Treemap, RadialBarChart, RadialBar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LabelList
} from "recharts";

// Icons
import { 
  BarChartOutlined, 
  TimelineOutlined, 
  ScoreOutlined,
  AddOutlined,
  CloseOutlined,
  SettingsOutlined,
  UploadFileOutlined,
  TableChartOutlined
} from "@mui/icons-material";

import "./DataInsights.css";

// EXTENSIVE LIGHT-THEME PALETTE
const COLORS = [
  "#0078D4", "#00B7C3", "#00CC6A", "#FFB900", "#F7630C", "#C239B3", "#E3008C", "#8764B8",
  "#0099BC", "#2D7D9A", "#58D3F7", "#43B79E", "#107C10", "#7FA900", "#F2C811", "#FCE100",
  "#D13438", "#FF4343", "#E74856", "#E81123", "#EA005E", "#C30052", "#E3008C", "#BF0077",
  "#C239B3", "#9A0089", "#0078D7", "#0063B1", "#8E8CD8", "#6B69D6", "#8764B8", "#744DA9",
  "#B146C2", "#881798", "#0099BC", "#2D7D9A", "#00B7C3", "#038387", "#00CC6A", "#107C10"
];

// AVAILABLE CHART TYPES (Global Constant to fix ReferenceError)
const CHART_TYPES = [
  "BarChart", "LineChart", "AreaChart", "PieChart", 
  "ScatterChart", "RadarChart", "FunnelChart", 
  "RadialBarChart", "Treemap"
];

// --- 1. LOCAL "BACKEND" LOGIC ---
const mockBackend = {
  processCSV: (text) => {
    const lines = text.split('\n').filter(line => line.trim() !== '');
    if (lines.length === 0) return [];
    const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
    
    return lines.slice(1).map(line => {
      const values = line.split(','); 
      return headers.reduce((obj, header, index) => {
        let val = values[index]?.trim().replace(/^"|"$/g, '');
        if (!isNaN(val) && val !== '') val = Number(val);
        obj[header] = val;
        return obj;
      }, {});
    });
  },

  getColumns: (data) => {
    if (!data || data.length === 0) return [];
    return Object.keys(data[0]);
  },

  getKPIs: (data, column) => {
    if (!data || !column) return [];
    const val = data[0][column];
    const isNum = typeof val === 'number';
    return isNum ? ['Sum', 'Average', 'Min', 'Max', 'Count'] : ['Count', 'Unique Count'];
  },

  calculateKPI: (data, column, kpi) => {
    if (!data) return 0;
    const values = data.map(row => row[column]).filter(v => v !== undefined && v !== null && v !== '');
    
    switch(kpi) {
      case 'Sum': return values.reduce((a, b) => a + Number(b), 0).toFixed(2);
      case 'Average': return (values.reduce((a, b) => a + Number(b), 0) / values.length).toFixed(2);
      case 'Min': return Math.min(...values.map(v => Number(v)));
      case 'Max': return Math.max(...values.map(v => Number(v)));
      case 'Count': return values.length;
      case 'Unique Count': return new Set(values).size;
      default: return 0;
    }
  }
};

// --- HELPER: MULTI-SELECT DROPDOWN ---
function MultiSelect({ options, selected, onChange, label, disabled }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleOption = (option) => {
    const newSelected = selected.includes(option)
      ? selected.filter(item => item !== option)
      : [...selected, option];
    onChange(newSelected);
  };

  return (
    <div className="dataset-selector-wrapper" ref={containerRef} style={{ position: 'relative', width: '100%', marginTop: '5px' }}>
      <div 
        className={`dataset-selector ${disabled ? 'disabled' : ''}`} 
        onClick={() => !disabled && setIsOpen(!isOpen)}
        style={{ 
          cursor: disabled ? 'not-allowed' : 'pointer', 
          background: disabled ? '#f3f2f1' : '#fff',
          border: '1px solid #d1d1d1',
          borderRadius: '4px',
          padding: '6px 10px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center'
        }}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block', maxWidth: '90%', fontSize: '13px' }}>
          {selected.length === 0 ? `Select ${label}` : `${selected.length} selected`}
        </span>
        <span style={{ fontSize: '0.7em', color: '#666' }}>▼</span>
      </div>
      
      {isOpen && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, width: '100%',
          maxHeight: '200px', overflowY: 'auto',
          background: 'white', border: '1px solid #0078D4',
          zIndex: 1000, boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          borderRadius: '0 0 4px 4px'
        }}>
          {options.map(opt => (
            <div 
              key={opt} 
              onClick={() => toggleOption(opt)}
              style={{
                padding: '8px 12px', cursor: 'pointer',
                background: selected.includes(opt) ? '#EFF6FC' : 'transparent',
                display: 'flex', alignItems: 'center', gap: '8px'
              }}
            >
              <input type="checkbox" checked={selected.includes(opt)} readOnly style={{ cursor: 'pointer', accentColor: '#0078D4' }} />
              <span style={{ fontSize: '13px' }}>{opt}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// --- HELPER: CUSTOM TOOLTIP ---
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        backgroundColor: '#fff',
        border: '1px solid #E0E0E0',
        padding: '8px 12px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        borderRadius: '4px',
        fontSize: '12px',
        fontFamily: 'Segoe UI'
      }}>
        <p style={{ margin: '0 0 5px', fontWeight: '600', color: '#323130' }}>{label}</p>
        {payload.map((entry, index) => (
          <div key={index} style={{ display: 'flex', alignItems: 'center', marginBottom: '3px' }}>
            <span style={{ 
              display: 'inline-block', width: '8px', height: '8px', 
              borderRadius: '50%', backgroundColor: entry.color || entry.fill, marginRight: '8px' 
            }}></span>
            <span style={{ color: '#605E5C' }}>
              {entry.name}: <span style={{ fontWeight: '600', color: '#201F1E' }}>{entry.value}</span>
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

// --- CUSTOM CONTENT FOR TREEMAP ---
const CustomizedTreemapContent = (props) => {
  const { root, depth, x, y, width, height, index, name, value } = props;

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        style={{
          fill: COLORS[index % COLORS.length],
          stroke: '#fff',
          strokeWidth: 2 / (depth + 1e-10),
          strokeOpacity: 1 / (depth + 1e-10),
        }}
      />
      {width > 30 && height > 30 && (
        <text
          x={x + width / 2}
          y={y + height / 2}
          textAnchor="middle"
          fill="#fff"
          fontSize={10}
          style={{pointerEvents: 'none'}}
        >
          {name}
        </text>
      )}
    </g>
  );
};

// --- 2. COMPONENTS ---

function ChartCard({ chart, index, onUpdate, onDelete, localData, uploadedFileName }) {
  const [editMode, setEditMode] = useState(false);
  const [xColumn, setXColumn] = useState(chart.xColumn);
  const [yColumns, setYColumns] = useState(chart.yColumns || [chart.yColumn]); 
  const [chartType, setChartType] = useState(chart.chartType);
  
  const sourceData = chart.dataset === uploadedFileName ? localData : [];
  const columnOptions = mockBackend.getColumns(sourceData);

  const saveEdit = () => {
    onUpdate(index, { ...chart, xColumn, yColumns, chartType });
    setEditMode(false);
  };

  const renderChart = () => {
    const numericYColumns = yColumns.filter(col => {
      const sample = sourceData.find(row => row[col] !== undefined && row[col] !== null)?.[col];
      return typeof sample === 'number' && !isNaN(sample);
    });

    const processedData = Object.values(
      sourceData.reduce((acc, item) => {
        const key = item[xColumn];
        if (!key) return acc;
        
        if (!acc[key]) {
          acc[key] = { [xColumn]: key }; 
          numericYColumns.forEach(col => acc[key][col] = 0);
        }

        numericYColumns.forEach(col => {
          const val = Number(item[col]);
          if (!isNaN(val)) acc[key][col] += val;
        });

        return acc;
      }, {})
    ).slice(0, 50);

    if (processedData.length === 0) return <div className="no-data" style={{display:'flex', alignItems:'center', justifyContent:'center', height:'100%', color:'#605E5C'}}>No Numeric Data Found</div>;

    const CommonProps = { data: processedData, margin: { top: 20, right: 20, left: 10, bottom: 40 } };
    const pieY = numericYColumns.length > 0 ? numericYColumns[0] : null;

    switch (chart.chartType) {
      case "BarChart":
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart {...CommonProps}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E1DFDD" />
              <XAxis dataKey={xColumn} tick={{fontSize: 10, fill: '#605E5C'}} axisLine={{stroke: '#E1DFDD'}} interval={0} angle={-45} textAnchor="end" />
              <YAxis tick={{fontSize: 10, fill: '#605E5C'}} axisLine={{stroke: '#E1DFDD'}} width={35} />
              <Tooltip content={<CustomTooltip />} cursor={{fill: '#F3F2F1'}} />
              <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
              {numericYColumns.map((col, i) => (
                <Bar key={col} dataKey={col} name={col} fill={numericYColumns.length > 1 ? COLORS[i % COLORS.length] : undefined} radius={[2, 2, 0, 0]}>
                   {numericYColumns.length === 1 && processedData.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                   ))}
                   {numericYColumns.length === 1 && <LabelList dataKey={col} position="top" fontSize={10} fill="#605E5C" />}
                </Bar>
              ))}
            </BarChart>
          </ResponsiveContainer>
        );
      case "LineChart":
        return (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart {...CommonProps}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E1DFDD" />
              <XAxis dataKey={xColumn} tick={{fontSize: 10, fill: '#605E5C'}} axisLine={{stroke: '#E1DFDD'}} interval={0} angle={-45} textAnchor="end" />
              <YAxis tick={{fontSize: 10, fill: '#605E5C'}} axisLine={{stroke: '#E1DFDD'}} width={35} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
              {numericYColumns.map((col, i) => (
                <Line key={col} type="monotone" dataKey={col} name={col} stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot={{r: 3, fill: '#fff', strokeWidth: 2}} activeDot={{r: 5}} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        );
      case "AreaChart":
        return (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart {...CommonProps}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E1DFDD" />
              <XAxis dataKey={xColumn} tick={{fontSize: 10, fill: '#605E5C'}} axisLine={{stroke: '#E1DFDD'}} interval={0} angle={-45} textAnchor="end" />
              <YAxis tick={{fontSize: 10, fill: '#605E5C'}} axisLine={{stroke: '#E1DFDD'}} width={35} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
              {numericYColumns.map((col, i) => (
                <Area key={col} type="monotone" dataKey={col} name={col} stroke={COLORS[i % COLORS.length]} fill={COLORS[i % COLORS.length]} fillOpacity={0.2} />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        );
      case "PieChart":
        if (!pieY) return <div className="no-data" style={{padding:'20px', fontSize:'12px', color:'#999'}}>Select a numeric column</div>;
        return (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '10px' }} verticalAlign="bottom" height={36}/>
              <Pie 
                data={processedData} 
                dataKey={pieY}      
                nameKey={xColumn}   
                cx="50%" 
                cy="45%" 
                innerRadius={35} 
                outerRadius={65} 
                paddingAngle={2}
                stroke="#fff"
                strokeWidth={2}
              >
                {processedData.map((_, idx) => (
                  <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        );
      case "ScatterChart":
        if (!pieY) return <div className="no-data">Select Y Axis</div>;
        return (
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart {...CommonProps}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E1DFDD" />
              <XAxis type="category" dataKey={xColumn} name={xColumn} tick={{fontSize: 10, fill: '#605E5C'}} axisLine={{stroke: '#E1DFDD'}} interval={0} angle={-45} textAnchor="end" height={50} />
              <YAxis type="number" tick={{fontSize: 10, fill: '#605E5C'}} axisLine={{stroke: '#E1DFDD'}} width={35} />
              <Tooltip cursor={{strokeDasharray: '3 3'}} content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
              {numericYColumns.map((col, i) => (
                <Scatter key={col} name={col} data={processedData} fill={COLORS[i % COLORS.length]} />
              ))}
            </ScatterChart>
          </ResponsiveContainer>
        );
      case "RadarChart":
        return (
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={processedData}>
              <PolarGrid stroke="#E1DFDD" />
              <PolarAngleAxis dataKey={xColumn} tick={{fontSize: 10, fill: '#605E5C'}} />
              <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={{fontSize: 10, fill: '#605E5C'}} />
              {numericYColumns.map((col, i) => (
                <Radar key={col} name={col} dataKey={col} stroke={COLORS[i % COLORS.length]} fill={COLORS[i % COLORS.length]} fillOpacity={0.4} />
              ))}
              <Legend wrapperStyle={{ fontSize: '10px' }} />
              <Tooltip content={<CustomTooltip />} />
            </RadarChart>
          </ResponsiveContainer>
        );
      case "FunnelChart":
        if (!pieY) return <div className="no-data" style={{padding:'20px', fontSize:'12px', color:'#999'}}>Funnel needs a numeric column</div>;
        const sortedData = [...processedData].sort((a, b) => b[pieY] - a[pieY]);
        return (
           <ResponsiveContainer width="100%" height="100%">
            <FunnelChart>
              <Tooltip content={<CustomTooltip />} />
              <Funnel
                dataKey={pieY}
                data={sortedData}
                isAnimationActive
              >
                {sortedData.map((_, idx) => (
                  <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                ))}
                <LabelList position="right" fill="#605E5C" stroke="none" dataKey={xColumn} fontSize={10} />
              </Funnel>
            </FunnelChart>
          </ResponsiveContainer>
        );
      case "RadialBarChart":
         if (!pieY) return <div className="no-data" style={{padding:'20px', fontSize:'12px', color:'#999'}}>Radial needs a numeric column</div>;
         return (
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart cx="50%" cy="50%" innerRadius="20%" outerRadius="90%" barSize={10} data={processedData}>
              <RadialBar
                minAngle={15}
                label={{ position: 'insideStart', fill: '#fff', fontSize: '10px' }}
                background
                clockWise
                dataKey={pieY}
              >
                 {processedData.map((_, idx) => (
                  <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                ))}
              </RadialBar>
              <Legend iconSize={10} wrapperStyle={{ fontSize: '10px' }} layout="vertical" verticalAlign="middle" align="right" />
              <Tooltip content={<CustomTooltip />} />
            </RadialBarChart>
          </ResponsiveContainer>
         );
      case "Treemap":
         if (!pieY) return <div className="no-data" style={{padding:'20px', fontSize:'12px', color:'#999'}}>Treemap needs a numeric column</div>;
         const treeData = processedData.map((item, index) => ({
             name: item[xColumn],
             size: item[pieY],
             fill: COLORS[index % COLORS.length]
         }));
         return (
            <ResponsiveContainer width="100%" height="100%">
              <Treemap
                data={treeData}
                dataKey="size"
                aspectRatio={4 / 3}
                stroke="#fff"
                content={<CustomizedTreemapContent />}
              >
                 <Tooltip />
              </Treemap>
            </ResponsiveContainer>
         );
      default: return null;
    }
  };

  return (
    <div className="chart-card" style={{ 
      height: '280px', 
      width: '100%',
      position: 'relative', 
      resize: 'both', 
      overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
      border: '1px solid #E0E0E0', borderRadius: '4px', background: '#fff',
      boxShadow: '0 1.6px 3.6px 0 rgba(0,0,0,0.132)'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid #F3F2F1' }}>
        <div>
          <h3 style={{margin: 0, fontSize: '14px', fontWeight: '600', color: '#242424', fontFamily: 'Segoe UI' }}>
            {yColumns.join(', ')} by {chart.xColumn}
          </h3>
          <span style={{fontSize: '11px', color: '#616161'}}>{chart.dataset}</span>
        </div>
        <div style={{display: 'flex', gap: '8px'}}>
          <button onClick={() => setEditMode(!editMode)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#616161' }}><SettingsOutlined fontSize="small" /></button>
          <button onClick={() => onDelete(index)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#616161' }}><CloseOutlined fontSize="small" /></button>
        </div>
      </div>
      
      <div style={{ flex: 1, minHeight: 0, padding: '10px' }}>
        {renderChart()}
      </div>

      {editMode && (
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(255,255,255,0.98)', zIndex: 20, padding: '20px',
          display: 'flex', flexDirection: 'column', gap: '10px', justifyContent: 'center'
        }}>
          <h4 style={{margin: '0 0 5px 0', fontSize: '14px', color: '#0078D4'}}>Edit Visual</h4>
          
          <label style={{fontSize: '12px', fontWeight: '600', color: '#323130'}}>X-Axis</label>
          <select value={xColumn} onChange={e => setXColumn(e.target.value)} className="pbi-select" style={{width: '100%'}}>
            {columnOptions.map(col => <option key={col} value={col}>{col}</option>)}
          </select>

          <label style={{fontSize: '12px', fontWeight: '600', color: '#323130'}}>Y-Axis (Multi)</label>
          <MultiSelect 
            options={columnOptions} 
            selected={yColumns} 
            onChange={setYColumns} 
            label="Y-Axis" 
            disabled={false}
          />

          <label style={{fontSize: '12px', fontWeight: '600', color: '#323130'}}>Type</label>
          <select value={chartType} onChange={e => setChartType(e.target.value)} className="pbi-select" style={{width: '100%'}}>
            {CHART_TYPES.map(c => <option key={c} value={c}>{c.replace('Chart', '')}</option>)}
          </select>

          <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <button onClick={saveEdit} className="refresh-btn" style={{ flex: 1, padding: '6px', background:'#0078D4', color:'white' }}>Update</button>
            <button onClick={() => setEditMode(false)} className="refresh-btn" style={{ flex: 1, background: '#E1DFDD', color: '#323130', padding: '6px' }}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

function KpiCard({ item, index, onDelete }) {
  return (
    <div className="metric-card" style={{ 
      position: 'relative', minWidth: '200px', flex: '1 1 200px',
      padding: '16px', borderRadius: '4px', border: '1px solid #E0E0E0',
      background: '#fff', boxShadow: '0 1.6px 3.6px 0 rgba(0,0,0,0.132)'
    }}>
      <button 
        onClick={() => onDelete(index)}
        style={{
          position: 'absolute', top: '8px', right: '8px',
          background: 'none', border: 'none', cursor: 'pointer', color: '#A19F9D'
        }}
      >
        <CloseOutlined fontSize="small" />
      </button>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <span style={{fontSize: '13px', color: '#616161', marginBottom: '4px'}}>{item.title}</span>
        <span style={{fontSize: '32px', fontWeight: '600', color: '#201F1E', letterSpacing: '-0.5px'}}>{item.value}</span>
        <span style={{fontSize: '11px', color: '#8A8886', marginTop: '8px'}}>
          {item.dataset}
        </span>
      </div>
    </div>
  );
}

export default function DataInsights() {
  const [charts, setCharts] = useState([]);
  const [dashboardKpis, setDashboardKpis] = useState([]);
  const [datasets, setDatasets] = useState([]);
  const [localData, setLocalData] = useState(null);
  const [uploadedFileName, setUploadedFileName] = useState(""); 
  const [showBuilder, setShowBuilder] = useState(true); 
  
  // Builder State
  const [builderType, setBuilderType] = useState('kpi'); 
  const [selectedDataset, setSelectedDataset] = useState("");
  const [selectedColumn, setSelectedColumn] = useState(""); 
  const [selectedMetric, setSelectedMetric] = useState(""); 
  const [selectedXAxis, setSelectedXAxis] = useState(""); 
  const [selectedYColumns, setSelectedYColumns] = useState([]); 
  const [selectedChartType, setSelectedChartType] = useState("BarChart");

  const { fileContentDict } = useDataSelectionContext();

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const parsedData = mockBackend.processCSV(evt.target.result);
      setLocalData(parsedData);
      
      const fileName = file.name;
      setUploadedFileName(fileName);
      setDatasets([fileName]);
      setSelectedDataset(fileName);
    };
    reader.readAsText(file);
  };

  const columns = useMemo(() => {
    if (selectedDataset === uploadedFileName && localData) {
      return mockBackend.getColumns(localData);
    }
    return [];
  }, [selectedDataset, uploadedFileName, localData]);

  const kpiOptions = useMemo(() => {
    if (selectedDataset === uploadedFileName && localData) {
      return mockBackend.getKPIs(localData, selectedColumn);
    }
    return [];
  }, [selectedDataset, selectedColumn, uploadedFileName, localData]);

  const handleAddVisual = () => {
    if (builderType === 'kpi') {
      const val = mockBackend.calculateKPI(localData, selectedColumn, selectedMetric);
      setDashboardKpis([...dashboardKpis, {
        title: `${selectedMetric} of ${selectedColumn}`,
        value: val,
        dataset: selectedDataset,
        column: selectedColumn
      }]);
    } else {
      setCharts([...charts, {
        dataset: selectedDataset,
        xColumn: selectedXAxis,
        yColumns: selectedYColumns, 
        chartType: selectedChartType,
        data: localData 
      }]);
    }
  };

  return (
    <div className="dashboard-content" style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', fontFamily: 'Segoe UI, sans-serif' }}>
      
      {/* 1. Header */}
      <div className="dashboard-header" style={{ height: '54px', flexShrink: 0, zIndex: 100, borderBottom: '1px solid #E0E0E0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', backgroundColor: '#fff' }}>
        <div className="header-left" style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
           <TableChartOutlined style={{color: '#0078D4'}} />
           <h1 style={{fontSize: '16px', fontWeight: '600', color: '#201F1E', margin: 0}}>Data Insights Studio</h1>
        </div>
        <div className="header-right" style={{display: 'flex', gap: '10px'}}>
          <label className="refresh-btn" style={{ 
            cursor: 'pointer', background: '#FFFFFF', color: '#0078D4', border: '1px solid #0078D4',
            display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', fontSize: '13px', borderRadius: '2px'
          }}>
             <UploadFileOutlined fontSize="small" />
             Upload Local CSV
            <input type="file" accept=".csv" onChange={handleFileUpload} style={{ display: 'none' }} />
          </label>
          <button className="refresh-btn" onClick={() => setShowBuilder(!showBuilder)} style={{
            background: showBuilder ? '#EFF6FC' : '#fff', border: '1px solid #E1DFDD', color: '#323130',
             display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', fontSize: '13px', borderRadius: '2px'
          }}>
            {showBuilder ? 'Hide Builder' : 'Add Visual'}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', backgroundColor: '#F3F2F1' }}>
        
        {/* 2. Visual Builder Sidebar (Collapsible) */}
        <div style={{ 
          width: showBuilder ? '280px' : '60px', 
          flexShrink: 0, background: '#FFFFFF', 
          borderRight: '1px solid #E0E0E0',
          overflowY: 'auto', 
          boxShadow: '2px 0 6px rgba(0,0,0,0.05)',
          transition: 'width 0.3s ease',
          padding: showBuilder ? '16px' : '16px 0',
          display: 'flex', flexDirection: 'column', alignItems: 'center'
        }}>
          
          {showBuilder ? (
            <>
              {/* Full Builder UI */}
              <h3 style={{ marginTop: 0, marginBottom: '16px', fontSize: '14px', textTransform: 'uppercase', color: '#605E5C', fontWeight: '600', width: '100%' }}>BUILD VISUAL</h3>
              
              <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', width: '100%' }}>
                <button 
                  onClick={() => setBuilderType('kpi')}
                  style={{ 
                    flex: 1, padding: '10px', 
                    border: builderType === 'kpi' ? '1px solid #0078D4' : '1px solid #E1DFDD', 
                    background: builderType === 'kpi' ? '#EFF6FC' : '#FFF', 
                    cursor: 'pointer', fontSize: '12px', fontWeight: '600',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', borderRadius: '4px'
                  }}
                >
                  <ScoreOutlined fontSize="small" style={{color: builderType === 'kpi' ? '#0078D4' : '#605E5C'}} />
                  Performance
                </button>
                <button 
                  onClick={() => setBuilderType('chart')}
                  style={{ 
                    flex: 1, padding: '10px', 
                    border: builderType === 'chart' ? '1px solid #0078D4' : '1px solid #E1DFDD', 
                    background: builderType === 'chart' ? '#EFF6FC' : '#FFF', 
                    cursor: 'pointer', fontSize: '12px', fontWeight: '600',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', borderRadius: '4px'
                  }}
                >
                  <BarChartOutlined fontSize="small" style={{color: builderType === 'chart' ? '#0078D4' : '#605E5C'}} />
                  Insight
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: '#323130', display: 'block', marginBottom: '4px' }}>DATASET</label>
                  <select value={selectedDataset} onChange={e => setSelectedDataset(e.target.value)} className="dataset-selector" style={{ width: '100%', padding: '6px' }}>
                    <option value="">Select Data</option>
                    {datasets.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>

                {builderType === 'kpi' ? (
                  <>
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: 600, color: '#323130', display: 'block', marginBottom: '4px' }}>FIELD</label>
                      <select value={selectedColumn} onChange={e => setSelectedColumn(e.target.value)} className="dataset-selector" style={{ width: '100%', padding: '6px' }}>
                        <option value="">Select Column</option>
                        {columns.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: 600, color: '#323130', display: 'block', marginBottom: '4px' }}>AGGREGATION</label>
                      <select value={selectedMetric} onChange={e => setSelectedMetric(e.target.value)} className="dataset-selector" style={{ width: '100%', padding: '6px' }}>
                        <option value="">Select Function</option>
                        {kpiOptions.map(k => <option key={k} value={k}>{k}</option>)}
                      </select>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: 600, color: '#323130', display: 'block', marginBottom: '4px' }}>X-AXIS (CATEGORY)</label>
                      <select value={selectedXAxis} onChange={e => setSelectedXAxis(e.target.value)} className="dataset-selector" style={{ width: '100%', padding: '6px' }}>
                        <option value="">Select X Axis</option>
                        {columns.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: 600, color: '#323130', display: 'block', marginBottom: '4px' }}>Y-AXIS (VALUES)</label>
                      <MultiSelect 
                        options={columns} 
                        selected={selectedYColumns} 
                        onChange={setSelectedYColumns} 
                        label="Select Y Axis" 
                        disabled={!selectedDataset}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: 600, color: '#323130', display: 'block', marginBottom: '4px' }}>VISUAL TYPE</label>
                      <select value={selectedChartType} onChange={e => setSelectedChartType(e.target.value)} className="dataset-selector" style={{ width: '100%', padding: '6px' }}>
                        {/* USE GLOBAL CHART_TYPES CONSTANT */}
                        {CHART_TYPES.map(c => (
                          <option key={c} value={c}>{c.replace('Chart', '')}</option>
                        ))}
                      </select>
                    </div>
                  </>
                )}

                <button 
                  className="refresh-btn" 
                  style={{ 
                    width: '100%', justifyContent: 'center', marginTop: '20px', 
                    background: (!selectedDataset || (builderType === 'kpi' && !selectedMetric) || (builderType === 'chart' && (!selectedXAxis || selectedYColumns.length === 0))) ? '#F3F2F1' : '#0078D4',
                    color: (!selectedDataset || (builderType === 'kpi' && !selectedMetric) || (builderType === 'chart' && (!selectedXAxis || selectedYColumns.length === 0))) ? '#A19F9D' : '#FFF',
                    border: 'none', padding: '10px'
                  }}
                  onClick={handleAddVisual}
                  disabled={!selectedDataset || (builderType === 'kpi' && !selectedMetric) || (builderType === 'chart' && (!selectedXAxis || selectedYColumns.length === 0))}
                >
                  <AddOutlined fontSize="small" style={{marginRight: '5px'}}/> Add to Dashboard
                </button>
              </div>
            </>
          ) : (
            // Mini Sidebar Icons
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '10px' }}>
              <div title="Performance Indicators" style={{ cursor: 'pointer', padding: '10px', borderRadius: '4px', background: builderType === 'kpi' ? '#EFF6FC' : 'transparent', color: builderType === 'kpi' ? '#0078D4' : '#605E5C' }} onClick={() => { setBuilderType('kpi'); setShowBuilder(true); }}>
                <ScoreOutlined fontSize="medium" />
              </div>
              <div title="Critical Data Insights" style={{ cursor: 'pointer', padding: '10px', borderRadius: '4px', background: builderType === 'chart' ? '#EFF6FC' : 'transparent', color: builderType === 'chart' ? '#0078D4' : '#605E5C' }} onClick={() => { setBuilderType('chart'); setShowBuilder(true); }}>
                <BarChartOutlined fontSize="medium" />
              </div>
            </div>
          )}
        </div>

        {/* 3. Report Canvas */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          
          {/* KPI Row */}
          {dashboardKpis.length > 0 && (
            <div className="metrics-grid" style={{ marginBottom: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
              {dashboardKpis.map((item, index) => (
                <KpiCard key={index} item={item} index={index} onDelete={(i) => setDashboardKpis(prev => prev.filter((_, idx) => idx !== i))} />
              ))}
            </div>
          )}

          {/* Charts Grid */}
          <div className="charts-row" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', 
            gap: '16px',
            alignItems: 'start'
          }}>
            {charts.map((chart, idx) => (
              <ChartCard
                key={idx}
                chart={chart}
                index={idx}
                localData={localData}
                uploadedFileName={uploadedFileName}
                onUpdate={(i, updated) => setCharts(prev => prev.map((c, idx) => idx === i ? updated : c))}
                onDelete={(i) => setCharts(prev => prev.filter((_, idx) => idx !== i))}
              />
            ))}
          </div>

          {dashboardKpis.length === 0 && charts.length === 0 && (
            <div style={{ 
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              height: '80%', color: '#605E5C'
            }}>
              <div style={{ background: '#fff', padding: '40px 60px', borderRadius: '8px', border: '1px dashed #C8C6C4', textAlign: 'center' }}>
                <TimelineOutlined style={{ fontSize: '48px', color: '#0078D4', marginBottom: '16px' }} />
                <h3 style={{ margin: '0 0 8px 0', color: '#323130' }}>Start building your report</h3>
                <p style={{ margin: 0, fontSize: '14px' }}>Upload a dataset and use the builder to add visuals.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}