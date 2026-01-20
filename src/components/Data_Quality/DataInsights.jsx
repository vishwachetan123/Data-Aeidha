import React, { useEffect, useState, useMemo, useRef } from "react";
import { useDataSelectionContext } from "../../contexts/DataSelectionContext";
import {
    LineChart, Line, BarChart, Bar, AreaChart, Area,
    ScatterChart, Scatter, PieChart, Pie, Cell,
    RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
    FunnelChart, Funnel, Treemap, RadialBarChart, RadialBar,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LabelList, Label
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
    TableChartOutlined,
    DeleteOutline,
    HistoryOutlined,
    SaveOutlined,
    FolderOpenOutlined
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
        const val = data[0]?.[column];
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
    const { root, depth, x, y, width, height, index, name } = props;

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

function ChartCard({ chart, index, onUpdate, onDelete, localData, uploadedFileName, onResize }) {
    const [editMode, setEditMode] = useState(false);
    const [xColumn, setXColumn] = useState(chart.xColumn);
    const [yColumns, setYColumns] = useState(chart.yColumns || [chart.yColumn].filter(Boolean)); 
    const [chartType, setChartType] = useState(chart.chartType);
    const [isResizing, setIsResizing] = useState(false);
    const [dimensions, setDimensions] = useState({ width: chart.width || 280, height: chart.height || 280 });
    const chartRef = useRef(null);
    
    // START NEW CUSTOMIZATION STATES
    const [visualTitle, setVisualTitle] = useState(chart.visualTitle || ''); 
    const [showLegend, setShowLegend] = useState(chart.showLegend !== undefined ? chart.showLegend : true);
    const [xAxisLabel, setXAxisLabel] = useState(chart.xAxisLabel || chart.xColumn); 
    const [yAxisLabel, setYAxisLabel] = useState(chart.yAxisLabel || (yColumns.length > 0 ? yColumns.join(', ') : 'Values')); 
    // END NEW CUSTOMIZATION STATES

    const sourceData = chart.dataset === uploadedFileName ? localData : [];
    const columnOptions = mockBackend.getColumns(sourceData);

    const saveEdit = () => {
        onUpdate(index, { 
            ...chart, 
            xColumn, 
            yColumns, 
            chartType,
            visualTitle, 
            showLegend, 
            xAxisLabel, 
            yAxisLabel,
            width: dimensions.width,
            height: dimensions.height
        });
        setEditMode(false);
    };

    const handleMouseDown = (e) => {
        e.preventDefault();
        setIsResizing(true);
        
        const startX = e.clientX;
        const startY = e.clientY;
        const startWidth = dimensions.width;
        const startHeight = dimensions.height;

        const handleMouseMove = (moveEvent) => {
            const deltaX = moveEvent.clientX - startX;
            const deltaY = moveEvent.clientY - startY;
            
            const newWidth = Math.max(280, startWidth + deltaX);
            const newHeight = Math.max(280, startHeight + deltaY);
            
            setDimensions({ width: newWidth, height: newHeight });
        };

        const handleMouseUp = () => {
            setIsResizing(false);
            if (onResize) {
                onResize(index, dimensions);
            }
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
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
        ).slice(0, 50); // Limit data points for performance

        if (processedData.length === 0 || numericYColumns.length === 0) {
            return <div className="no-data" style={{display:'flex', alignItems:'center', justifyContent:'center', height:'100%', color:'#605E5C'}}>Select Category (X) and Numeric Value (Y) columns.</div>;
        }

        const CommonProps = { data: processedData, margin: { top: 30, right: 20, left: 10, bottom: 40 } };
        const pieY = numericYColumns.length > 0 ? numericYColumns[0] : null;

        // Common Axis Props
        const XAxisProps = {
            dataKey: xColumn, 
            tick: {fontSize: 10, fill: '#605E5C'}, 
            axisLine: {stroke: '#E1DFDD'}, 
            interval: 0, 
            angle: -45, 
            textAnchor: "end",
            height: 60,
        };
        const YAxisProps = {
            tick: {fontSize: 10, fill: '#605E5C'}, 
            axisLine: {stroke: '#E1DFDD'}, 
            width: 45
        };

        const chartTitle = visualTitle || `${yColumns.join(', ')} by ${xColumn}`;

        const renderAxisLabels = (
            <>
                <XAxis {...XAxisProps}>
                    <Label value={xAxisLabel || xColumn} offset={-5} position="bottom" style={{ textAnchor: 'middle', fill: '#323130', fontSize: '12px' }} />
                </XAxis>
                <YAxis {...YAxisProps}>
                    <Label value={yAxisLabel || yColumns.join(', ')} angle={-90} position="left" style={{ textAnchor: 'middle', fill: '#323130', fontSize: '12px' }} />
                </YAxis>
            </>
        );

        const renderHeader = (
             <div style={{ position: 'absolute', top: '10px', left: '15px', right: '15px', textAlign: 'center', fontSize: '13px', fontWeight: '600', color: '#323130' }}>
                {chartTitle}
            </div>
        );


        switch (chart.chartType) {
            case "BarChart":
                return (
                    <ResponsiveContainer width="100%" height="100%">
                        {renderHeader}
                        <BarChart {...CommonProps}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E1DFDD" />
                            {renderAxisLabels}
                            <Tooltip content={<CustomTooltip />} cursor={{fill: '#F3F2F1'}} />
                            {showLegend && <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />}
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
                        {renderHeader}
                        <LineChart {...CommonProps}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E1DFDD" />
                            {renderAxisLabels}
                            <Tooltip content={<CustomTooltip />} />
                            {showLegend && <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />}
                            {numericYColumns.map((col, i) => (
                                <Line key={col} type="monotone" dataKey={col} name={col} stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot={{r: 3, fill: '#fff', strokeWidth: 2}} activeDot={{r: 5}} />
                            ))}
                        </LineChart>
                    </ResponsiveContainer>
                );
            case "AreaChart":
                return (
                    <ResponsiveContainer width="100%" height="100%">
                        {renderHeader}
                        <AreaChart {...CommonProps}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E1DFDD" />
                            {renderAxisLabels}
                            <Tooltip content={<CustomTooltip />} />
                            {showLegend && <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />}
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
                        {renderHeader}
                        <PieChart margin={{ top: 20, right: 0, left: 0, bottom: 20 }}>
                            <Tooltip content={<CustomTooltip />} />
                            {showLegend && <Legend wrapperStyle={{ fontSize: '10px' }} verticalAlign="bottom" height={36}/>}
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
                        {renderHeader}
                        <ScatterChart {...CommonProps}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E1DFDD" />
                            <XAxis type="category" {...XAxisProps}>
                                <Label value={xAxisLabel || xColumn} offset={-5} position="bottom" style={{ textAnchor: 'middle', fill: '#323130', fontSize: '12px' }} />
                            </XAxis>
                            <YAxis type="number" {...YAxisProps}>
                                <Label value={yAxisLabel || yColumns.join(', ')} angle={-90} position="left" style={{ textAnchor: 'middle', fill: '#323130', fontSize: '12px' }} />
                            </YAxis>
                            <Tooltip cursor={{strokeDasharray: '3 3'}} content={<CustomTooltip />} />
                            {showLegend && <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />}
                            {numericYColumns.map((col, i) => (
                                <Scatter key={col} name={col} data={processedData} fill={COLORS[i % COLORS.length]} />
                            ))}
                        </ScatterChart>
                    </ResponsiveContainer>
                );
            case "RadarChart":
                return (
                    <ResponsiveContainer width="100%" height="100%">
                        {renderHeader}
                        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={processedData}>
                            <PolarGrid stroke="#E1DFDD" />
                            <PolarAngleAxis dataKey={xColumn} tick={{fontSize: 10, fill: '#605E5C'}} />
                            <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={{fontSize: 10, fill: '#605E5C'}} />
                            {numericYColumns.map((col, i) => (
                                <Radar key={col} name={col} dataKey={col} stroke={COLORS[i % COLORS.length]} fill={COLORS[i % COLORS.length]} fillOpacity={0.4} />
                            ))}
                            {showLegend && <Legend wrapperStyle={{ fontSize: '10px' }} />}
                            <Tooltip content={<CustomTooltip />} />
                        </RadarChart>
                    </ResponsiveContainer>
                );
            case "FunnelChart":
                if (!pieY) return <div className="no-data" style={{padding:'20px', fontSize:'12px', color:'#999'}}>Funnel needs a numeric column</div>;
                const sortedData = [...processedData].sort((a, b) => b[pieY] - a[pieY]);
                return (
                    <ResponsiveContainer width="100%" height="100%">
                        {renderHeader}
                        <FunnelChart margin={{ top: 40, right: 30, left: 20, bottom: 20 }}>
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
                        {renderHeader}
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
                            {showLegend && <Legend iconSize={10} wrapperStyle={{ fontSize: '10px' }} layout="vertical" verticalAlign="middle" align="right" />}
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
                        {renderHeader}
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
        <div 
            ref={chartRef}
            className="chart-card" 
            style={{ 
                height: `${dimensions.height}px`, 
                width: `${dimensions.width}px`,
                position: 'relative', 
                overflow: 'hidden',
                display: 'flex', flexDirection: 'column',
                border: '1px solid #E0E0E0', borderRadius: '4px', background: '#fff',
                boxShadow: '0 1.6px 3.6px 0 rgba(0,0,0,0.132)',
                transition: isResizing ? 'none' : 'all 0.3s ease',
                gridColumn: `span ${Math.ceil(dimensions.width / 280)}`
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid #F3F2F1' }}>
                <div>
                    <h3 style={{margin: 0, fontSize: '14px', fontWeight: '600', color: '#242424', fontFamily: 'Segoe UI' }}>
                        {visualTitle || `${yColumns.join(', ')} by ${chart.xColumn}`}
                    </h3>
                    <span style={{fontSize: '11px', color: '#616161'}}>{chart.dataset}</span>
                </div>
                <div style={{display: 'flex', gap: '8px'}}>
                    <button onClick={() => setEditMode(!editMode)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#616161' }}><SettingsOutlined fontSize="small" /></button>
                    <button onClick={() => onDelete(chart.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#616161' }}><CloseOutlined fontSize="small" /></button>
                </div>
            </div>
            
            {/* Chart Area: Padding adjusted to account for title and axis labels */}
            <div style={{ flex: 1, minHeight: 0, padding: chart.chartType === 'PieChart' || chart.chartType === 'RadialBarChart' || chart.chartType === 'FunnelChart' || chart.chartType === 'Treemap' ? '10px' : '0 10px 10px 10px' }}>
                {renderChart()}
            </div>

            {editMode && (
                <div style={{
                    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(255,255,255,0.98)', zIndex: 20, padding: '20px',
                    display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto'
                }}>
                    <h4 style={{margin: '0 0 5px 0', fontSize: '14px', color: '#0078D4'}}>Data Mapping</h4>
                    <hr style={{ border: 'none', borderTop: '1px solid #E1DFDD', margin: '0 0 10px 0' }} />
                    
                    <label style={{fontSize: '12px', fontWeight: '600', color: '#323130'}}>Type</label>
                    <select value={chartType} onChange={e => setChartType(e.target.value)} className="pbi-select" style={{width: '100%', padding: '6px'}}>
                        {CHART_TYPES.map(c => <option key={c} value={c}>{c.replace('Chart', '')}</option>)}
                    </select>

                    <label style={{fontSize: '12px', fontWeight: '600', color: '#323130'}}>X-Axis (Category)</label>
                    <select value={xColumn} onChange={e => setXColumn(e.target.value)} className="pbi-select" style={{width: '100%', padding: '6px'}}>
                        {columnOptions.map(col => <option key={col} value={col}>{col}</option>)}
                    </select>

                    <label style={{fontSize: '12px', fontWeight: '600', color: '#323130'}}>Y-Axis (Values - Multi)</label>
                    <MultiSelect 
                        options={columnOptions} 
                        selected={yColumns} 
                        onChange={setYColumns} 
                        label="Y-Axis" 
                        disabled={false}
                    />
                    
                    <hr style={{ border: 'none', borderTop: '1px solid #E1DFDD', margin: '10px 0' }} />

                    {/* --- Formatting Group (NEW UI) --- */}
                    <h4 style={{margin: '0 0 5px 0', fontSize: '14px', color: '#0078D4'}}>Formatting</h4>
                    
                    <label style={{fontSize: '12px', fontWeight: '600', color: '#323130'}}>Visual Title</label>
                    <input 
                        type="text" 
                        value={visualTitle} 
                        onChange={e => setVisualTitle(e.target.value)} 
                        className="pbi-input" 
                        placeholder="e.g., Total Sales by Region"
                        style={{ padding: '6px 10px', border: '1px solid #d1d1d1', borderRadius: '4px', fontSize: '13px' }}
                    />
                    
                    <label style={{fontSize: '12px', fontWeight: '600', color: '#323130'}}>X-Axis Label</label>
                    <input 
                        type="text" 
                        value={xAxisLabel} 
                        onChange={e => setXAxisLabel(e.target.value)} 
                        className="pbi-input" 
                        placeholder={xColumn}
                        style={{ padding: '6px 10px', border: '1px solid #d1d1d1', borderRadius: '4px', fontSize: '13px' }}
                    />
                    
                    <label style={{fontSize: '12px', fontWeight: '600', color: '#323130'}}>Y-Axis Label</label>
                    <input 
                        type="text" 
                        value={yAxisLabel} 
                        onChange={e => setYAxisLabel(e.target.value)} 
                        className="pbi-input" 
                        placeholder={yColumns.length > 0 ? yColumns.join(', ') : 'Values'}
                        style={{ padding: '6px 10px', border: '1px solid #d1d1d1', borderRadius: '4px', fontSize: '13px' }}
                    />

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input 
                            type="checkbox" 
                            checked={showLegend} 
                            onChange={e => setShowLegend(e.target.checked)} 
                            id={`showLegend-${index}`}
                            style={{ accentColor: '#0078D4' }}
                        />
                        <label htmlFor={`showLegend-${index}`} style={{fontSize: '12px', fontWeight: '600', color: '#323130'}}>Show Legend</label>
                    </div>
                    
                    {/* --- Action Buttons --- */}
                    <div style={{ display: 'flex', gap: '10px', marginTop: '10px', paddingBottom: '20px' }}>
                        <button onClick={saveEdit} className="refresh-btn" style={{ flex: 1, padding: '6px', background:'#0078D4', color:'white', border: 'none', borderRadius: '4px' }}>Update</button>
                        <button onClick={() => setEditMode(false)} className="refresh-btn" style={{ flex: 1, background: '#E1DFDD', color: '#323130', padding: '6px', border: 'none', borderRadius: '4px' }}>Cancel</button>
                    </div>
                </div>
            )}
            
            {/* Custom Resize Handle */}
            <div 
                className="resize-handle" 
                onMouseDown={handleMouseDown}
                style={{
                    position: 'absolute',
                    right: '0',
                    bottom: '0',
                    width: '16px',
                    height: '16px',
                    cursor: 'nwse-resize',
                    background: 'linear-gradient(135deg, transparent 0%, transparent 50%, #E0E0E0 50%, #E0E0E0 100%)',
                    borderTopLeftRadius: '4px',
                    opacity: isResizing ? 1 : 0.6,
                    transition: 'opacity 0.2s ease',
                    zIndex: 10
                }}
                onMouseEnter={(e) => {
                    e.target.style.background = 'linear-gradient(135deg, transparent 0%, transparent 50%, #0078D4 50%, #0078D4 100%)';
                }}
                onMouseLeave={(e) => {
                    if (!isResizing) {
                        e.target.style.background = 'linear-gradient(135deg, transparent 0%, transparent 50%, #E0E0E0 50%, #E0E0E0 100%)';
                    }
                }}
            />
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
    // LocalStorage Keys
    const STORAGE_KEYS = {
        CHARTS: 'datainsights_charts',
        KPIS: 'datainsights_kpis',
        DATASETS: 'datainsights_datasets',
        UPLOADED_FILE: 'datainsights_uploaded_file',
        UPLOADED_DATA: 'datainsights_uploaded_data',
        SAVED_REPORTS: 'datainsights_saved_reports'
    };

    // Load saved state from LocalStorage
    const loadSavedState = () => {
        try {
            const savedCharts = localStorage.getItem(STORAGE_KEYS.CHARTS);
            const savedKpis = localStorage.getItem(STORAGE_KEYS.KPIS);
            const savedDatasets = localStorage.getItem(STORAGE_KEYS.DATASETS);
            const savedFileName = localStorage.getItem(STORAGE_KEYS.UPLOADED_FILE);
            const savedData = localStorage.getItem(STORAGE_KEYS.UPLOADED_DATA);
            const savedReportsList = localStorage.getItem(STORAGE_KEYS.SAVED_REPORTS);

            return {
                charts: savedCharts ? JSON.parse(savedCharts) : [],
                dashboardKpis: savedKpis ? JSON.parse(savedKpis) : [],
                datasets: savedDatasets ? JSON.parse(savedDatasets) : [],
                uploadedFileName: savedFileName || "",
                localData: savedData ? JSON.parse(savedData) : null,
                savedReports: savedReportsList ? JSON.parse(savedReportsList) : []
            };
        } catch (error) {
            console.error('Error loading saved state:', error);
            return {
                charts: [],
                dashboardKpis: [],
                datasets: [],
                uploadedFileName: "",
                localData: null,
                savedReports: []
            };
        }
    };

    // Save state to LocalStorage
    const saveState = (charts, dashboardKpis, datasets, uploadedFileName, localData) => {
        try {
            localStorage.setItem(STORAGE_KEYS.CHARTS, JSON.stringify(charts));
            localStorage.setItem(STORAGE_KEYS.KPIS, JSON.stringify(dashboardKpis));
            localStorage.setItem(STORAGE_KEYS.DATASETS, JSON.stringify(datasets));
            localStorage.setItem(STORAGE_KEYS.UPLOADED_FILE, uploadedFileName);
            if (localData) {
                localStorage.setItem(STORAGE_KEYS.UPLOADED_DATA, JSON.stringify(localData));
            }
        } catch (error) {
            console.error('Error saving state:', error);
        }
    };

    // Save reports to LocalStorage
    const saveReports = () => {
        try {
            localStorage.setItem(STORAGE_KEYS.SAVED_REPORTS, JSON.stringify(savedReports));
        } catch (error) {
            console.error('Error saving reports:', error);
        }
    };

    // Initialize state with saved data
    const savedState = loadSavedState();
    const [charts, setCharts] = useState(savedState.charts);
    const [dashboardKpis, setDashboardKpis] = useState(savedState.dashboardKpis);
    const [datasets, setDatasets] = useState(savedState.datasets);
    const [localData, setLocalData] = useState(savedState.localData);
    const [uploadedFileName, setUploadedFileName] = useState(savedState.uploadedFileName); 
    const [showBuilder, setShowBuilder] = useState(true); 
    const [activeTab, setActiveTab] = useState('builder'); // 'builder' or 'history'
    const [savedReports, setSavedReports] = useState(savedState.savedReports);
    const [reportName, setReportName] = useState(''); 
    
    // Auto-save effects
    useEffect(() => {
        saveState(charts, dashboardKpis, datasets, uploadedFileName, localData);
    }, [charts, dashboardKpis, datasets, uploadedFileName, localData]);

    useEffect(() => {
        saveReports();
    }, [savedReports]); 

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

    // Clear all saved data
    const clearAllData = () => {
        try {
            Object.values(STORAGE_KEYS).forEach(key => {
                localStorage.removeItem(key);
            });
            setCharts([]);
            setDashboardKpis([]);
            setDatasets([]);
            setLocalData(null);
            setUploadedFileName("");
            setSelectedDataset("");
            setSelectedColumn("");
            setSelectedMetric("");
            setSelectedXAxis("");
            setSelectedYColumns([]);
        } catch (error) {
            console.error('Error clearing data:', error);
        }
    };

    const handleAddVisual = () => {
        if (!selectedDataset) return;

        if (builderType === 'kpi') {
            if (!selectedColumn || !selectedMetric) return;
            const val = mockBackend.calculateKPI(localData, selectedColumn, selectedMetric);
            setDashboardKpis([...dashboardKpis, {
                title: `${selectedMetric} of ${selectedColumn}`,
                value: val,
                dataset: selectedDataset,
                column: selectedColumn
            }]);
        } else {
            if (!selectedXAxis || selectedYColumns.length === 0) return;
            setCharts([...charts, {
                id: Date.now() + Math.random(), // Add unique ID
                dataset: selectedDataset,
                xColumn: selectedXAxis,
                yColumns: selectedYColumns, 
                chartType: selectedChartType,
                // Initial customization defaults
                visualTitle: `${selectedYColumns.join(', ')} by ${selectedXAxis}`,
                showLegend: true,
                xAxisLabel: selectedXAxis,
                yAxisLabel: selectedYColumns.length > 1 ? 'Values' : selectedYColumns[0],
                width: 280,
                height: 280
            }]);
        }
    };

    const handleChartResize = (index, dimensions) => {
        setCharts(prev => prev.map((chart, i) => 
            i === index ? { ...chart, width: dimensions.width, height: dimensions.height } : chart
        ));
    };

    // Save current report to device storage
    const saveToDevice = async () => {
        if (!reportName.trim()) {
            alert('Please enter a report name');
            return;
        }
        
        const newReport = {
            id: Date.now(),
            name: reportName.trim(),
            createdAt: new Date().toISOString(),
            charts: charts,
            kpis: dashboardKpis,
            datasets: datasets,
            uploadedFileName: uploadedFileName,
            localData: localData
        };
        
        console.log('Saving report to device:', newReport);
        
        try {
            // Try File System Access API first (modern browsers)
            if ('showSaveFilePicker' in window) {
                const fileHandle = await window.showSaveFilePicker({
                    suggestedName: `${reportName.trim()}.json`,
                    types: [{
                        description: 'JSON files',
                        accept: { 'application/json': ['.json'] }
                    }]
                });
                
                const writable = await fileHandle.createWritable();
                await writable.write(JSON.stringify(newReport, null, 2));
                await writable.close();
                
                console.log('Report saved to device successfully');
                alert('Report saved to device successfully!');
            } else {
                // Fallback: Download as file
                const dataStr = JSON.stringify(newReport, null, 2);
                const dataBlob = new Blob([dataStr], { type: 'application/json' });
                
                const link = document.createElement('a');
                link.href = URL.createObjectURL(dataBlob);
                link.download = `${reportName.trim()}.json`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(link.href);
                
                console.log('Report downloaded successfully');
                alert('Report downloaded successfully!');
            }
            
            setReportName('');
        } catch (error) {
            console.error('Error saving report to device:', error);
            alert('Error saving report: ' + error.message);
        }
    };

    // Load report from device storage
    const loadFromDevice = async () => {
        try {
            let fileContent = '';
            
            // Try File System Access API first (modern browsers)
            if ('showOpenFilePicker' in window) {
                const [fileHandle] = await window.showOpenFilePicker({
                    types: [{
                        description: 'JSON files',
                        accept: { 'application/json': ['.json'] }
                    }, {
                        description: 'Text files',
                        accept: { 'text/plain': ['.txt'] }
                    }]
                });
                
                const file = await fileHandle.getFile();
                fileContent = await file.text();
            } else {
                // Fallback: File input
                return new Promise((resolve) => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = '*/*';
                    
                    input.onchange = async (e) => {
                        const file = e.target.files[0];
                        if (file) {
                            fileContent = await file.text();
                            resolve(fileContent);
                        }
                    };
                    
                    input.click();
                });
            }
            
            if (fileContent) {
                const report = JSON.parse(fileContent);
                console.log('Loading report from device:', report);
                
                // Update state
                setCharts(report.charts || []);
                setDashboardKpis(report.kpis || []);
                setDatasets(report.datasets || []);
                setUploadedFileName(report.uploadedFileName || '');
                setLocalData(report.localData || null);
                setSelectedDataset(report.uploadedFileName || '');
                setActiveTab('builder');
                
                // Also update localStorage to persist the loaded report
                try {
                    localStorage.setItem(STORAGE_KEYS.CHARTS, JSON.stringify(report.charts || []));
                    localStorage.setItem(STORAGE_KEYS.KPIS, JSON.stringify(report.kpis || []));
                    localStorage.setItem(STORAGE_KEYS.DATASETS, JSON.stringify(report.datasets || []));
                    localStorage.setItem(STORAGE_KEYS.UPLOADED_FILE, report.uploadedFileName || '');
                    if (report.localData) {
                        localStorage.setItem(STORAGE_KEYS.UPLOADED_DATA, JSON.stringify(report.localData));
                    }
                    console.log('Report loaded from device and saved to localStorage successfully');
                } catch (error) {
                    console.error('Error saving loaded report to localStorage:', error);
                }
                
                alert('Report loaded successfully!');
            }
        } catch (error) {
            if (error.name === 'AbortError') {
                // User cancelled the file picker - don't show error
                console.log('File picker cancelled by user');
                return;
            }
            console.error('Error loading report from device:', error);
            alert('Error loading report: ' + error.message);
        }
    };

    // Save current report (localStorage version - kept for compatibility)
    const saveCurrentReport = () => {
        if (!reportName.trim()) {
            alert('Please enter a report name');
            return;
        }
        
        const newReport = {
            id: Date.now(),
            name: reportName.trim(),
            createdAt: new Date().toISOString(),
            charts: charts,
            kpis: dashboardKpis,
            datasets: datasets,
            uploadedFileName: uploadedFileName,
            localData: localData
        };
        
        console.log('Saving report:', newReport);
        
        // Update saved reports state
        const updatedReports = [...savedReports, newReport];
        setSavedReports(updatedReports);
        
        // Immediately save to localStorage
        try {
            localStorage.setItem(STORAGE_KEYS.SAVED_REPORTS, JSON.stringify(updatedReports));
            console.log('Report saved to localStorage successfully');
        } catch (error) {
            console.error('Error saving report to localStorage:', error);
        }
        
        setReportName('');
        alert('Report saved successfully!');
    };

    // Load a saved report
    const loadReport = (report) => {
        console.log('Loading report:', report);
        
        // Update state
        setCharts(report.charts || []);
        setDashboardKpis(report.kpis || []);
        setDatasets(report.datasets || []);
        setUploadedFileName(report.uploadedFileName || '');
        setLocalData(report.localData || null);
        setSelectedDataset(report.uploadedFileName || '');
        setActiveTab('builder');
        
        // Also update localStorage to persist the loaded report
        try {
            localStorage.setItem(STORAGE_KEYS.CHARTS, JSON.stringify(report.charts || []));
            localStorage.setItem(STORAGE_KEYS.KPIS, JSON.stringify(report.kpis || []));
            localStorage.setItem(STORAGE_KEYS.DATASETS, JSON.stringify(report.datasets || []));
            localStorage.setItem(STORAGE_KEYS.UPLOADED_FILE, report.uploadedFileName || '');
            if (report.localData) {
                localStorage.setItem(STORAGE_KEYS.UPLOADED_DATA, JSON.stringify(report.localData));
            }
            console.log('Report loaded and saved to localStorage successfully');
        } catch (error) {
            console.error('Error loading report to localStorage:', error);
        }
    };

    // Delete a saved report
    const deleteReport = (reportId) => {
        setSavedReports(savedReports.filter(report => report.id !== reportId));
    };

    return (
        <div className="dashboard-content" style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            height: '100vh', 
            height: '100dvh', // Dynamic viewport height for mobile compatibility
            overflow: 'hidden', 
            fontFamily: 'Segoe UI, sans-serif',
            position: 'relative',
            width: '100%',
            maxWidth: '100vw'
        }}>
            
            {/* 1. Header */}
            <div className="dashboard-header" style={{ 
                height: '54px', 
                flexShrink: 0, 
                zIndex: 100, 
                borderBottom: '1px solid #E0E0E0', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between', 
                padding: '0 20px', 
                backgroundColor: '#fff',
                position: 'sticky',
                top: 0,
                width: '100%',
                minWidth: '300px' // Minimum width for zoomed out view
            }}>
                <div className="header-left" style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
                   <TableChartOutlined style={{color: '#0078D4'}} />
                   <h1 style={{fontSize: '16px', fontWeight: '600', color: '#201F1E', margin: 0}}>Data Insights Studio</h1>
                </div>
                <div className="header-right" style={{display: 'flex', gap: '10px'}}>
                    <button 
                        className="refresh-btn" 
                        onClick={clearAllData}
                        style={{
                            background: '#FFF', 
                            color: '#D13438', 
                            border: '1px solid #D13438',
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '6px', 
                            padding: '6px 12px', 
                            fontSize: '13px', 
                            borderRadius: '2px'
                        }}
                        title="Clear all saved data and start fresh"
                    >
                       <DeleteOutline fontSize="small" />
                       Clear All
                    </button>
                    <label className="refresh-btn" style={{ 
                        cursor: 'pointer', background: '#FFFFFF', color: '#0078D4', border: '1px solid #0078D4',
                        display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', fontSize: '13px', borderRadius: '2px'
                    }}>
                       <UploadFileOutlined fontSize="small" />
                       Upload Local CSV ({uploadedFileName || 'None'})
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

            {/* Tab Navigation */}
            <div style={{ 
                height: '40px', 
                flexShrink: 0, 
                borderBottom: '1px solid #E0E0E0', 
                display: 'flex', 
                alignItems: 'center', 
                padding: '0 20px', 
                backgroundColor: '#fff',
                position: 'sticky',
                top: '54px',
                width: '100%',
                minWidth: '300px',
                flexWrap: 'wrap',
                gap: '10px'
            }}>
                <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                    <button 
                        onClick={() => setActiveTab('builder')}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: activeTab === 'builder' ? '#0078D4' : '#605E5C',
                            fontSize: '13px',
                            fontWeight: activeTab === 'builder' ? '600' : '400',
                            cursor: 'pointer',
                            padding: '8px 0',
                            borderBottom: activeTab === 'builder' ? '2px solid #0078D4' : 'none'
                        }}
                    >
                        <BarChartOutlined fontSize="small" style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                        Builder
                    </button>
                    <button 
                        onClick={() => setActiveTab('history')}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: activeTab === 'history' ? '#0078D4' : '#605E5C',
                            fontSize: '13px',
                            fontWeight: activeTab === 'history' ? '600' : '400',
                            cursor: 'pointer',
                            padding: '8px 0',
                            borderBottom: activeTab === 'history' ? '2px solid #0078D4' : 'none'
                        }}
                    >
                        <HistoryOutlined fontSize="small" style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                        History ({savedReports.length})
                    </button>
                </div>
                {activeTab === 'builder' && (
                    <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <input 
                            type="text" 
                            value={reportName} 
                            onChange={e => setReportName(e.target.value)} 
                            placeholder="Enter report name..."
                            style={{ 
                                padding: '4px 8px', 
                                border: '1px solid #d1d1d1', 
                                borderRadius: '2px', 
                                fontSize: '12px' 
                            }}
                        />
                        <button 
                            onClick={saveCurrentReport}
                            style={{
                                background: '#0078D4',
                                color: '#FFF',
                                border: 'none',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                padding: '4px 8px',
                                fontSize: '12px',
                                borderRadius: '2px',
                                cursor: 'pointer'
                            }}
                        >
                            <SaveOutlined fontSize="small" />
                            Save Report
                        </button>
                        <button 
                            onClick={saveToDevice}
                            style={{
                                background: '#107C10',
                                color: '#FFF',
                                border: 'none',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                padding: '4px 8px',
                                fontSize: '12px',
                                borderRadius: '2px',
                                cursor: 'pointer'
                            }}
                        >
                            <SaveOutlined fontSize="small" />
                            Save to Device
                        </button>
                        <button 
                            onClick={loadFromDevice}
                            style={{
                                background: '#D13438',
                                color: '#FFF',
                                border: 'none',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                padding: '4px 8px',
                                fontSize: '12px',
                                borderRadius: '2px',
                                cursor: 'pointer'
                            }}
                        >
                            <FolderOpenOutlined fontSize="small" />
                            Load from Device
                        </button>
                    </div>
                )}
            </div>

            <div style={{ 
    display: 'flex', 
    flex: 1, 
    overflow: 'hidden', 
    backgroundColor: '#F3F2F1',
    minHeight: 'calc(100vh - 94px)', // Account for header + tab nav
    minHeight: 'calc(100dvh - 94px)', // Dynamic viewport for mobile
    width: '100%',
    position: 'relative'
}}>
                
                {/* Conditionally render sidebar or history content */}
                {activeTab === 'builder' ? (
                    <>
                    {/* 2. Visual Builder Sidebar (Collapsible) */}
                    <div style={{ 
                        width: showBuilder ? '280px' : '60px', 
                        minWidth: showBuilder ? '200px' : '60px', // Responsive minimum width
                        maxWidth: '400px', // Maximum width for large screens
                        flexShrink: 0, 
                        background: '#FFFFFF', 
                        borderRight: '1px solid #E0E0E0',
                        overflowY: 'auto', 
                        boxShadow: '2px 0 6px rgba(0,0,0,0.05)',
                        transition: 'width 0.3s ease',
                        padding: showBuilder ? '16px' : '16px 0',
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center',
                        position: 'relative',
                        zIndex: 10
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
                <div style={{ 
                    flex: 1, 
                    overflowY: 'auto', 
                    padding: '24px',
                    padding: 'clamp(12px, 3vw, 24px)', // Responsive padding
                    width: '100%',
                    minWidth: '300px' // Minimum width for zoomed out view
                }}>
                    
                    {/* KPI Row */}
                    {dashboardKpis.length > 0 && (
                        <div className="metrics-grid" style={{ 
                            marginBottom: '24px', 
                            marginBottom: 'clamp(16px, 4vw, 24px)', // Responsive margin
                            display: 'grid', 
                            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', // Smaller min for zoom
                            gridTemplateColumns: 'repeat(auto-fill, minmax(clamp(150px, 20vw, 200px), 1fr))', // Fully responsive
                            gap: '16px',
                            gap: 'clamp(8px, 2vw, 16px)' // Responsive gap
                        }}>
                            {dashboardKpis.map((item, index) => (
                                <KpiCard key={index} item={item} index={index} onDelete={(i) => setDashboardKpis(prev => prev.filter((_, idx) => idx !== i))} />
                            ))}
                        </div>
                    )}

                    {/* Charts Grid */}
                    <div className="charts-row" style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', // Smaller min for zoom
                        gridTemplateColumns: 'repeat(auto-fill, minmax(clamp(200px, 25vw, 300px), 1fr))', // Fully responsive
                        gap: '16px',
                        gap: 'clamp(8px, 2vw, 16px)', // Responsive gap
                        alignItems: 'start',
                        width: '100%'
                    }}>
                        {charts.map((chart, idx) => (
                            <ChartCard
                                key={chart.id}
                                chart={chart}
                                index={idx}
                                localData={localData}
                                uploadedFileName={uploadedFileName}
                                onUpdate={(i, updated) => setCharts(prev => prev.map((c, index) => index === i ? updated : c))}
                                onDelete={(id) => setCharts(prev => prev.filter(chart => chart.id !== id))}
                                onResize={handleChartResize}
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
                    </>
                    ) : (
                    /* History Tab Content */
                    <div style={{ 
                        flex: 1, 
                        padding: '24px', 
                        padding: 'clamp(12px, 3vw, 24px)', // Responsive padding
                        overflowY: 'auto',
                        display: 'flex',
                        flexDirection: 'column',
                        width: '100%',
                        minWidth: '300px' // Minimum width for zoomed out view
                    }}>
                        <h2 style={{ 
                            margin: '0 0 24px 0', 
                            margin: '0 0 clamp(16px, 4vw, 24px) 0', // Responsive margin
                            fontSize: '18px', 
                            fontSize: 'clamp(16px, 2vw, 18px)', // Responsive font
                            fontWeight: '600', 
                            color: '#323130' 
                        }}>Saved Reports</h2>
                        
                        {savedReports.length === 0 ? (
                            <div style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                height: '60%',
                                color: '#605E5C',
                                padding: 'clamp(20px, 5vw, 40px)'
                            }}>
                                <div style={{ 
                                    background: '#fff', 
                                    padding: '40px 60px', 
                                    padding: 'clamp(20px, 4vw, 40px) clamp(30px, 5vw, 60px)', // Responsive padding
                                    borderRadius: '8px', 
                                    border: '1px dashed #C8C6C4', 
                                    textAlign: 'center',
                                    maxWidth: '500px'
                                }}>
                                    <HistoryOutlined style={{ 
                                        fontSize: '48px', 
                                        fontSize: 'clamp(32px, 4vw, 48px)', // Responsive icon
                                        color: '#0078D4', 
                                        marginBottom: '16px',
                                        marginBottom: 'clamp(12px, 2vw, 16px)' // Responsive margin
                                    }} />
                                    <h3 style={{ 
                                        margin: '0 0 8px 0', 
                                        margin: '0 0 clamp(6px, 1vw, 8px) 0', // Responsive margin
                                        color: '#323130',
                                        fontSize: 'clamp(14px, 1.5vw, 16px)' // Responsive font
                                    }}>No saved reports</h3>
                                    <p style={{ 
                                        margin: 0, 
                                        fontSize: '14px', 
                                        fontSize: 'clamp(12px, 1.2vw, 14px)' // Responsive font
                                    }}>Create and save reports to see them here.</p>
                                </div>
                            </div>
                        ) : (
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', // Smaller min for zoom
                                gridTemplateColumns: 'repeat(auto-fill, minmax(clamp(250px, 30vw, 350px), 1fr))', // Fully responsive
                                gap: '16px',
                                gap: 'clamp(8px, 2vw, 16px)' // Responsive gap
                            }}>
                                {savedReports.map((report) => (
                                    <div key={report.id} style={{
                                        background: '#fff',
                                        border: '1px solid #E0E0E0',
                                        borderRadius: '8px',
                                        padding: '16px',
                                        padding: 'clamp(12px, 2vw, 16px)', // Responsive padding
                                        boxShadow: '0 1.6px 3.6px 0 rgba(0,0,0,0.132)',
                                        transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                                    }}>
                                        <div style={{ 
                                            display: 'flex', 
                                            justifyContent: 'space-between', 
                                            alignItems: 'flex-start', 
                                            marginBottom: '12px',
                                            marginBottom: 'clamp(8px, 1.5vw, 12px)' // Responsive margin
                                        }}>
                                            <h3 style={{ 
                                                margin: 0, 
                                                fontSize: '14px', 
                                                fontSize: 'clamp(12px, 1.5vw, 14px)', // Responsive font
                                                fontWeight: '600', 
                                                color: '#323130',
                                                flex: 1,
                                                marginRight: '8px',
                                                wordBreak: 'break-word' // Prevent long names from overflowing
                                            }}>
                                                {report.name}
                                            </h3>
                                            <button
                                                onClick={() => deleteReport(report.id)}
                                                style={{
                                                    background: 'none',
                                                    border: 'none',
                                                    cursor: 'pointer',
                                                    color: '#A19F9D',
                                                    padding: '4px',
                                                    padding: 'clamp(2px, 0.5vw, 4px)', // Responsive padding
                                                    borderRadius: '4px',
                                                    transition: 'background-color 0.2s ease',
                                                    flexShrink: 0
                                                }}
                                                onMouseEnter={(e) => e.target.style.backgroundColor = '#F0F0F0'}
                                                onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                                            >
                                                <CloseOutlined fontSize="small" />
                                            </button>
                                        </div>
                                        
                                        <div style={{ 
                                            fontSize: '12px', 
                                            fontSize: 'clamp(10px, 1.2vw, 12px)', // Responsive font
                                            color: '#605E5C', 
                                            marginBottom: '12px',
                                            marginBottom: 'clamp(8px, 1.5vw, 12px)' // Responsive margin
                                        }}>
                                            <div>Created: {new Date(report.createdAt).toLocaleDateString()}</div>
                                            <div>Charts: {report.charts?.length || 0}</div>
                                            <div>KPIs: {report.kpis?.length || 0}</div>
                                            <div>Dataset: {report.uploadedFileName || 'None'}</div>
                                        </div>
                                        
                                        <button
                                            onClick={() => loadReport(report)}
                                            style={{
                                                width: '100%',
                                                background: '#0078D4',
                                                color: '#fff',
                                                border: 'none',
                                                padding: '8px',
                                                padding: 'clamp(6px, 1.5vw, 8px)', // Responsive padding
                                                borderRadius: '4px',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '6px',
                                                gap: 'clamp(4px, 1vw, 6px)', // Responsive gap
                                                fontSize: '12px',
                                                fontSize: 'clamp(10px, 1.2vw, 12px)', // Responsive font
                                                transition: 'background-color 0.2s ease',
                                                fontWeight: '500'
                                            }}
                                            onMouseEnter={(e) => e.target.style.backgroundColor = '#106EBE'}
                                            onMouseLeave={(e) => e.target.style.backgroundColor = '#0078D4'}
                                        >
                                            <FolderOpenOutlined fontSize="small" />
                                            Load Report
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}