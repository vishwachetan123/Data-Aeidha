import React, { useEffect, useState } from "react";
// Try to import axios normally, fallback to CDN if needed
let axios;
try {
  axios = require('axios');
} catch (e) {
  // If axios is not found, create a simple fetch-based axios-like client
  axios = {
    get: async (url) => {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response was not ok');
      return { data: await response.json() };
    },
    post: async (url, data) => {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Network response was not ok');
      return { data: await response.json() };
    }
  };
  console.warn('Using fallback HTTP client. For better performance, run: npm install axios');
}
import { useDataSelectionContext } from "../../contexts/DataSelectionContext";
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  ScatterChart, Scatter, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import "./DataInsights.css";

const API = "http://localhost:8000";

const COLORS = [
  "#8884d8", "#82ca9d", "#ffc658", "#ff8042"
];

function ChartCard({ chart, index, onUpdate, onDelete }) {
  const [editMode, setEditMode] = useState(false);
  const [xColumn, setXColumn] = useState(chart.xColumn);
  const [yColumn, setYColumn] = useState(chart.yColumn);
  const [chartType, setChartType] = useState(chart.chartType);
  const [columnOptions, setColumnOptions] = useState([]);
  const [chartOptions, setChartOptions] = useState([]);

  useEffect(() => {
    axios.post(`${API}/columns`, { dataset_name: chart.dataset }).then(res => {
      setColumnOptions(res.data.columns);
    });
  }, [chart.dataset]);

  useEffect(() => {
    if (xColumn && yColumn) {
      axios.post(`${API}/suggest-charts`, {
        dataset_name: chart.dataset,
        x_column: xColumn,
        y_column: yColumn
      }).then(res => {
        setChartOptions(res.data.charts);
      });
    }
  }, [xColumn, yColumn]);

  const saveEdit = () => {
    axios.post(`${API}/get-data`, {
      dataset_name: chart.dataset,
      x_column: xColumn,
      y_column: yColumn
    }).then(res => {
      onUpdate(index, {
        ...chart,
        xColumn,
        yColumn,
        chartType,
        data: res.data
      });
      setEditMode(false);
    });
  };

  const renderChart = () => {
    const data = chart.data;
    const xKey = chart.xColumn;
    const yKey = chart.yColumn;
    const groupedData = Object.values(
      chart.data.reduce((acc, item) => {
        const category = item[xKey];
        const value = Number(item[yKey]);

        if (!category || isNaN(value)) return acc;

        if (!acc[category]) {
          acc[category] = { [xKey]: category, [yKey]: 0 };
        }
        acc[category][yKey] += value;

        return acc;
      }, {})
    );

    switch (chart.chartType) {
      case "BarChart":
        return (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={groupedData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={xKey} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey={yKey}>
                {groupedData.map((_, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        );
      case "LineChart":
        return (
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={xKey} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey={yKey}
                stroke="#8884d8"
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        );
      case "AreaChart":
        return (
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={xKey} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area
                type="monotone"
                dataKey={yKey}
                stroke="#bfa046"
                fill="#f0e7d8"
              />
            </AreaChart>
          </ResponsiveContainer>
        );
      case "ScatterChart":
        return (
          <ResponsiveContainer width="100%" height={250}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={xKey} name={xKey} />
              <YAxis dataKey={yKey} name={yKey} />
              <Tooltip />
              <Legend />
              <Scatter name={yKey} data={data} fill="#8884d8" />
            </ScatterChart>
          </ResponsiveContainer>
        );
      case "PieChart":
        return (
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Tooltip />
              <Legend />
              <Pie data={groupedData} dataKey={yKey} nameKey={xKey} cx="50%" cy="50%" outerRadius={80}>
                {groupedData.map((_, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        );
      default:
        return <p>Unsupported chart type</p>;
    }
  };

  return (
    <div className="chart-card">
      <h4>{chart.chartType} – {chart.dataset}</h4>
      {renderChart()}
      <div className="edit-buttons">
        <button onClick={() => setEditMode(!editMode)}>Edit</button>
        <button onClick={() => onDelete(index)}>Delete</button>
      </div>
      {editMode && (
        <div className="controls">
          <select value={xColumn} onChange={e => setXColumn(e.target.value)}>
            <option value="">X Axis</option>
            {columnOptions.map(col => (
              <option key={col} value={col}>{col}</option>
            ))}
          </select>
          <select value={yColumn} onChange={e => setYColumn(e.target.value)}>
            <option value="">Y Axis</option>
            {columnOptions.map(col => (
              <option key={col} value={col}>{col}</option>
            ))}
          </select>
          <select value={chartType} onChange={e => setChartType(e.target.value)}>
            <option value="">Chart Type</option>
            {chartOptions.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <button onClick={saveEdit}>Save</button>
        </div>
      )}
    </div>
  );
}

export default function DataInsights() {
  const [datasets, setDatasets] = useState([]);
  const [tab, setTab] = useState("kpi");
  const [charts, setCharts] = useState([]);
  
  const {
    fileContentDict,
    setFileContentDict,
    selectedRegion,
    selectedCountry,
    selectedCustomer,
    selectedSourceData
  } = useDataSelectionContext();

  const [selectedDataset, setSelectedDataset] = useState("");
  const [columns, setColumns] = useState([]);
  const [selectedColumn, setSelectedColumn] = useState("");
  const [kpis, setKpis] = useState([]);
  const [selectedKpi, setSelectedKpi] = useState("");
  const [kpiPreview, setKpiPreview] = useState(null);
  const [dashboardKpis, setDashboardKpis] = useState([]);
  
  useEffect(() => {
    if (selectedRegion && selectedCountry && selectedCustomer && selectedSourceData) {
      fetch(
        `http://localhost:8000/api/files-with-content?region=${encodeURIComponent(selectedRegion)}&country=${encodeURIComponent(selectedCountry)}&customer=${encodeURIComponent(selectedCustomer)}&source=${encodeURIComponent(selectedSourceData)}`
      )
        .then((res) => res.json())
        .then((data) => {
          setFileContentDict(data);
          fetch("http://localhost:8000/datasets").then((res) => res.json())
            .then((data) => {setDatasets(data);});
          console.log("Fetched Datasets:", datasets);
        });
    }
  }, [selectedRegion, selectedCountry, selectedCustomer, selectedSourceData]);

  useEffect(() => {
    if (selectedDataset && fileContentDict[selectedDataset]?.columns?.length > 0) {
      setColumns(fileContentDict[selectedDataset].columns.sort());
    } else {
      setColumns([]);
    }
  }, [selectedDataset, fileContentDict]);

  useEffect(() => {
    if (selectedDataset && selectedColumn) {
      fetch("http://localhost:8000/kpis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dataset_name: selectedDataset, column_name: selectedColumn })
      })
        .then(res => res.json())
        .then(data => setKpis(data.kpis));
    }
  }, [selectedColumn, selectedDataset]);

  const addChart = (chart) => setCharts(prev => [...prev, chart]);
  const updateChart = (idx, updated) => {
    setCharts(prev => prev.map((c, i) => (i === idx ? updated : c)));
  };
  const deleteChart = (idx) => {
    setCharts(prev => prev.filter((_, i) => i !== idx));
  };
  const generateKPI = () => {
    if (!selectedDataset || !selectedKpi) return;
    fetch("http://localhost:8000/kpi-value", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dataset_name: selectedDataset, kpi_name: selectedKpi })
    })
      .then(res => res.json())
      .then(data => {
        setKpiPreview({
          title: selectedKpi,
          value: data.value,
          dataset: selectedDataset,
          column: selectedColumn
        });
      });
  };

  const addToDashboard = () => {
    if (kpiPreview) setDashboardKpis([...dashboardKpis, kpiPreview]);
  };

  const updateDashboardKpi = (index, updated) => {
    const newList = [...dashboardKpis];
    newList[index] = updated;
    setDashboardKpis(newList);
  };

  return (
    <div className="app-container">
      <div className="tab-selector">
        <button className={tab === "kpi" ? "active" : ""} onClick={() => setTab("kpi")}>Performance Indicators</button>
        <button className={tab === "viz" ? "active" : ""} onClick={() => setTab("viz")}>Critical Data Insights</button>
      </div>
      {tab === "kpi" ? (
        <div className="panel">
          <h2>KPI Dashboard</h2>
          <div className="controls">
            <select value={selectedDataset} onChange={e => setSelectedDataset(e.target.value)}>
              <option value="">Select the dataset</option>
              {fileContentDict && Object.keys(fileContentDict).map(filename => (
                <option key={filename} value={filename}>{filename}</option>
              ))}
            </select>
            <select value={selectedColumn} onChange={e => setSelectedColumn(e.target.value)}>
              <option value="">Select Column</option>
              {columns.map(col => (<option key={col} value={col}>{col}</option>))}
            </select>
            <select value={selectedKpi} onChange={e => setSelectedKpi(e.target.value)}>
              <option value="">Select KPI</option>
              {kpis.map(k => <option key={k} value={k}>{k}</option>)}
            </select>
            <button onClick={generateKPI}>Generate KPI Card</button>
          </div>
          {/* Static KPI Preview Card */}
          <div className="kpi-preview">
            {kpiPreview ? (
              <>
                <h3>{kpiPreview.title}</h3>
                <p>{kpiPreview.value}</p>
                <button onClick={addToDashboard}>Add to Dashboard</button>
              </>
            ) : (
              <p>Select dataset, column, and KPI to preview</p>
            )}
          </div>
          {/* Add scroll bar if items become more */}
          <div className="matrix" style={{ maxHeight: "350px", overflowY: dashboardKpis.length > 4 ? "auto" : "visible" }}>
            {dashboardKpis.map((item, index) => (
              <KpiCard
                key={index}
                item={item}
                index={index}
                updateDashboardKpi={updateDashboardKpi}
                datasets={datasets}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="panel">
          <h2>Data Visualization</h2>
          <ChartBuilder datasets={datasets} onAdd={addChart} />
          {/* Add scroll bar if items become more */}
          <div className="chart-grid" style={{ maxHeight: "350px", overflowY: charts.length > 4 ? "auto" : "visible" }}>
            {charts.map((chart, idx) => (
              <ChartCard
                key={idx}
                chart={chart}
                index={idx}
                onUpdate={updateChart}
                onDelete={deleteChart}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ChartBuilder({ datasets, onAdd }) {
  const [dataset, setDataset] = useState("");
  const [xColumn, setXColumn] = useState("");
  const [yColumn, setYColumn] = useState("");
  const [chartType, setChartType] = useState("");
  const [columns, setColumns] = useState([]);
  const [suggestedCharts, setSuggestedCharts] = useState([]);

  useEffect(() => {
    if (dataset) {
      axios.post(`${API}/columns`, { dataset_name: dataset }).then(res => {
        setColumns(res.data.columns);
      });
    }
  }, [dataset]);

  useEffect(() => {
    if (xColumn && yColumn) {
      axios.post(`${API}/suggest-charts`, {
        dataset_name: dataset,
        x_column: xColumn,
        y_column: yColumn
      }).then(res => setSuggestedCharts(res.data.charts));
    }
  }, [xColumn, yColumn]);

  const generateChart = () => {
    axios.post(`${API}/get-data`, {
      dataset_name: dataset,
      x_column: xColumn,
      y_column: yColumn
    }).then(res => {
      onAdd({
        dataset,
        xColumn,
        yColumn,
        chartType,
        data: res.data
      });
    });
  };

  return (
    <div className="controls">
      <select value={dataset} onChange={e => setDataset(e.target.value)}>
        <option value="">Select Dataset</option>
        {datasets.map(ds => <option key={ds} value={ds}>{ds}</option>)}
      </select>
      <select value={xColumn} onChange={e => setXColumn(e.target.value)}>
        <option value="">X Axis</option>
        {columns.map(col => <option key={col} value={col}>{col}</option>)}
      </select>
      <select value={yColumn} onChange={e => setYColumn(e.target.value)}>
        <option value="">Y Axis</option>
        {columns.map(col => <option key={col} value={col}>{col}</option>)}
      </select>
      <select value={chartType} onChange={e => setChartType(e.target.value)}>
        <option value="">Chart Type</option>
        {suggestedCharts.map(c => <option key={c} value={c}>{c}</option>)}
      </select>
      <button disabled={!dataset || !xColumn || !yColumn || !chartType} onClick={generateChart}>
        Generate Chart
      </button>
    </div>
  );
}

function KpiCard({ item, index, updateDashboardKpi, datasets }) {
  const [isEditing, setIsEditing] = useState(false);
  const [newTitle, setNewTitle] = useState(item.title);
  const [dataset, setDataset] = useState(item.dataset);
  const [columns, setColumns] = useState([]);
  const [column, setColumn] = useState(item.column);
  const [kpis, setKpis] = useState([]);
  const [kpi, setKpi] = useState(item.title);

  useEffect(() => {
    fetch("http://localhost:8000/columns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dataset_name: dataset })
    })
      .then(res => res.json())
      .then(data => setColumns(data.columns));
  }, [dataset]);

  useEffect(() => {
    fetch("http://localhost:8000/kpis", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dataset_name: dataset, column_name: column })
    })
      .then(res => res.json())
      .then(data => setKpis(data.kpis));
  }, [column]);

  const saveChanges = () => {
    fetch("http://localhost:8000/kpi-value", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dataset_name: dataset, kpi_name: kpi })
    })
      .then(res => res.json())
      .then(data => {
        updateDashboardKpi(index, {
          title: newTitle,
          value: data.value,
          dataset,
          column
        });
        setIsEditing(false);
      });
  };

  return (
    <div className="kpi-card">
      {isEditing ? (
        <>
          <input type="text" value={newTitle} onChange={e => setNewTitle(e.target.value)} />
          <select value={dataset} onChange={e => setDataset(e.target.value)}>
            {datasets.map(ds => <option key={ds} value={ds}>{ds}</option>)}
          </select>

          <select value={column} onChange={e => setColumn(e.target.value)}>
            {columns.map(col => <option key={col} value={col}>{col}</option>)}
          </select>

          <select value={kpi} onChange={e => {
            const selectedKpi = e.target.value;
            setKpi(selectedKpi);
            setNewTitle(`${column} - ${selectedKpi}`);
          }}>
            {kpis.map(k => <option key={k} value={k}>{k}</option>)}
          </select>

          <div>
            <button onClick={saveChanges}>Save</button>
            <button onClick={() => setIsEditing(false)}>Cancel</button>
          </div>
        </>
      ) : (
        <>
          <h3>{item.title}</h3>
          <p>{item.value}</p>
          <button onClick={() => setIsEditing(true)}>Edit</button>
        </>
      )}
    </div>
  );
}