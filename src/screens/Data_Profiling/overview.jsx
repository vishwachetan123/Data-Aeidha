import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart as ReBarChart,
  Bar as ReBar,
  XAxis as ReXAxis,
  YAxis as ReYAxis,
  Tooltip as ReTooltip,
  ResponsiveContainer as ReResponsive,
  PieChart as RePieChart,
  Pie as RePie,
  Cell as ReCell,
  Legend as ReLegend,
  CartesianGrid as ReGrid
} from 'recharts';

import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

import './overview.css';

// register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const generateRandom = (arr, variance = 0.05) =>
  arr.map(v => {
    const randomFactor = 1 + (Math.random() - 0.5) * 2 * variance;
    return Math.max(0, Math.round(v * randomFactor));
  });

const defaultDatasets = {
  sales_data: {
    rows: 15000,
    columns: [
      { name: 'CustomerID', type: 'string', values: Array.from({ length: 5000 }, (_, i) => `C${i + 1}`) },
      { name: 'OrderDate', type: 'date', values: Array.from({ length: 365 }, (_, i) => `2024-01-${(i % 28) + 1}`) },
      { name: 'ProductID', type: 'string', values: Array.from({ length: 800 }, (_, i) => `P${i + 1}`) },
      { name: 'SalesAmount', type: 'number', values: [1200, 850, 670, 1450, 2300, 890, 560, 3200, 780, 1100, 920, 1300, 680, 2100] },
      { name: 'Region', type: 'string', values: ['North', 'South', 'East', 'West'] },
      { name: 'CustomerAge', type: 'number', values: [25,32,45,28,55,38,29,42,35,31,27,33,40,36] }
    ]
  },
  customer_data: {
    rows: 12000,
    columns: [
      { name: 'CustomerID', type: 'string', values: Array.from({ length: 4800 }, (_, i) => `CU${i + 1}`) },
      { name: 'SignupDate', type: 'date', values: Array.from({ length: 365 }, (_, i) => `2024-02-${(i % 28) + 1}`) },
      { name: 'Email', type: 'string', values: Array.from({ length: 4800 }, (_, i) => `user${i+1}@ex.com`) },
      { name: 'Phone', type: 'string', values: Array.from({ length: 3000 }, (_, i) => `+1-555-${1000 + i}`) },
      { name: 'CustomerAge', type: 'number', values: [22,31,45,27,39,48,50,36,26,29,34,41] }
    ]
  },
  product_data: {
    rows: 2000,
    columns: [
      { name: 'ProductID', type: 'string', values: Array.from({ length: 900 }, (_, i) => `PR${i + 1}`) },
      { name: 'Category', type: 'string', values: ['Electronics','Home','Toys','Books'] },
      { name: 'Price', type: 'number', values: [99,150,249,399,29,49,12,8,5,229,499] },
      { name: 'LaunchDate', type: 'date', values: Array.from({ length: 200 }, (_, i) => `2023-${(i%12)+1}-${((i%28)+1)}`) }
    ]
  }
};

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7f50', '#8dd1e1'];

export default function PowerBIDataQualityDashboard() {
  // UI state
  const [selectedDataset, setSelectedDataset] = useState('sales_data');
  const [timeRange, setTimeRange] = useState('30d');
  const [refreshKey, setRefreshKey] = useState(0); // used to re-generate simulated data

  // base dataset - recompute when dataset or refreshKey changes
  const activeDataset = useMemo(() => {
    // deep clone base then slightly randomize numeric arrays to simulate a profiling run
    const base = JSON.parse(JSON.stringify(defaultDatasets[selectedDataset]));
    base.columns = base.columns.map(col => {
      if (col.type === 'number') {
        return { ...col, values: generateRandom(Array.isArray(col.values) ? col.values : [0,0,0,0,0], 0.12) };
      }
      if (col.type === 'string' && Array.isArray(col.values) && col.values.length > 50) {
        // simulate unique IDs
        return { ...col, values: col.values };
      }
      return { ...col };
    });
    return base;
  }, [selectedDataset, refreshKey]);

  // compute derived metrics from activeDataset
  const computedColumns = useMemo(() => {
    const cols = activeDataset.columns.map(col => {
      // Simulate nulls - based on column type and timeRange
      const baseNullRate = col.name === 'CustomerAge' ? 0.02 : col.name === 'OrderDate' ? 0.004 : 0.0;
      const timeFactor = timeRange === '7d' ? 0.5 : timeRange === '90d' ? 1.1 : 1; // simulate effect
      const nullRate = Math.min(0.6, baseNullRate * timeFactor + Math.random()*0.03);
      const total = activeDataset.rows;
      const nulls = Math.round(total * nullRate);

      // uniqueness estimate (distinct count / rows) - if values array exists, derive
      let distinct = col.values && Array.isArray(col.values) ? new Set(col.values).size : Math.max(1, Math.round(activeDataset.rows * (0.2 + Math.random() * 0.8)));
      const uniquenessPct = Math.min(100, Math.round((distinct / activeDataset.rows) * 10000) / 100);

      // completeness %, uniqueness %, outliers (simulate)
      const completeness = Math.round((1 - nullRate) * 1000) / 10;
      // uniqueness in input was sometimes small decimals; normalize to percentages
      const uniqueness = Math.round(uniquenessPct * 10) / 10;
      const outliers = col.type === 'number' ? Math.round((Math.random() * 3 + 1) * (col.values ? col.values.length / 10 : 1)) : 0;

      return {
        ...col,
        nulls,
        distinct,
        completeness,
        uniqueness,
        outliers
      };
    });
    return cols;
  }, [activeDataset, timeRange]);

  // overall DQ metrics aggregator
  const dqMetrics = useMemo(() => {
    const completeness = Math.round((computedColumns.reduce((s,c)=>s+c.completeness,0) / computedColumns.length) * 10) / 10 || 100;
    const uniqueness = Math.round((computedColumns.reduce((s,c)=>s+c.uniqueness,0) / computedColumns.length) * 10) / 10 || 100;
    const correctness = Math.round((90 + Math.random()*8) * 10) / 10; // simulated
    const integrity = Math.round((computedColumns.reduce((s,c)=>s + (100 - (c.nulls/activeDataset.rows*100 || 0)),0) / computedColumns.length) * 10) / 10;
    const consistency = Math.round((88 + Math.random()*10) * 10) / 10;
    const timeliness = Math.round((92 + Math.random()*6) * 10) / 10;
    const overall = Math.round(((completeness + uniqueness + correctness + integrity + consistency + timeliness) / 6) * 10) / 10;
    return { completeness, uniqueness, correctness, integrity, consistency, timeliness, overall };
  }, [computedColumns, activeDataset.rows]);

  // patterns (simulate small changes when refresh)
  const patterns = useMemo(() => [
    { rule: 'Email Format', compliance: Math.round((98 + Math.random()*1.5) * 10) / 10, trend: Math.round((Math.random()*2 - 0.5) * 10) / 10 },
    { rule: 'Phone Format', compliance: Math.round((87 + Math.random()*3) * 10) / 10, trend: Math.round((Math.random()*2 - 1) * 10) / 10 },
    { rule: 'Date ISO', compliance: Math.round((99 + Math.random()*0.5) * 10) / 10, trend: Math.round((Math.random()*0.8) * 10) / 10 },
    { rule: 'Currency', compliance: Math.round((95 + Math.random()*2) * 10) / 10, trend: Math.round((Math.random()*2) * 10) / 10 }
  ], [selectedDataset, refreshKey]);

  // relationships - derive issues as inverse of integrity randomness
  const relationships = useMemo(() => {
    const base = [
      { from: 'Customers', to: 'Sales', strength: Math.round((97 + Math.random()*3) * 10) / 10, issues: Math.round(Math.random() * 20) },
      { from: 'Products', to: 'Sales', strength: Math.round((98 + Math.random()*2) * 10) / 10, issues: Math.round(Math.random() * 10) },
      { from: 'Regions', to: 'Customers', strength: Math.round((90 + Math.random()*8) * 10) / 10, issues: Math.round(Math.random() * 500) }
    ];
    return base;
  }, [selectedDataset, refreshKey]);

  // distributions computed from numeric column values (used for histogram)
  const distributions = useMemo(() => {
    const dist = {};
    computedColumns.forEach(c => {
      if (c.type === 'number') {
        // if there are values array, spread it; otherwise generate synthetic distribution
        const baseVals = Array.isArray(c.values) ? c.values : Array.from({ length: 200 }, () => Math.round(Math.random()*1000));
        dist[c.name] = baseVals.slice(0, Math.min(baseVals.length, 200)).map(v => Number(v));
      }
    });
    return dist;
  }, [computedColumns]);

  // Chart.js histogram data generator (8 buckets)
  const histogramConfig = (values) => {
    if (!values || values.length === 0) return null;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    const buckets = 8;
    const bucketSize = range / buckets;
    const labels = [];
    const counts = new Array(buckets).fill(0);
    for (let i = 0; i < buckets; i++) {
      const s = Math.round(min + i * bucketSize);
      const e = Math.round(min + (i + 1) * bucketSize);
      labels.push(`${s}-${e}`);
    }
    values.forEach(v => {
      let idx = Math.floor((v - min) / bucketSize);
      if (idx >= buckets) idx = buckets - 1;
      if (idx < 0) idx = 0;
      counts[idx]++;
    });

    return {
      labels,
      datasets: [
        {
          label: 'Count',
          data: counts,
          // Chart.js uses default colors; we are not specifying colors to respect the rule of not forcing colors
        }
      ]
    };
  };

  // Small helpers for UI actions
  function onRefresh() {
    // bump refreshKey to re-generate dataset with slight variances
    setRefreshKey(k => k + 1);
  }

  // When dataset or timeRange changes, we may auto-refresh to simulate re-profiling
  useEffect(() => {
    // auto refresh once on change
    setTimeout(() => setRefreshKey(k => k + 1), 150);
  }, [selectedDataset, timeRange]);

  // Render
  return (
    <div className="powerbi-dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-main">
          <h1>Data Quality Assessment</h1>
          <div className="header-controls">
            <select
              value={selectedDataset}
              onChange={(e) => setSelectedDataset(e.target.value)}
              className="control-select"
            >
              <option value="sales_data">Sales Data</option>
              <option value="customer_data">Customer Data</option>
              <option value="product_data">Product Data</option>
            </select>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="control-select"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
            <button className="refresh-btn" onClick={onRefresh}>Refresh</button>
          </div>
        </div>
        <div className="header-stats">
          <div className="stat-card primary">
            <div className="stat-value">{dqMetrics.overall}%</div>
            <div className="stat-label">Overall Quality</div>
          </div>
         
         
        </div>
      </div>

      {/* Main Dashboard Grid */}
      <div className="dashboard-grid">

        {/* Row 1: Key Metrics */}
        <div className="metric-strip">
          {Object.entries(dqMetrics).map(([metric, value]) => (
            <div key={metric} className="metric-item">
              <div className="metric-name">{metric}</div>
              <div className="metric-value">{value}%</div>
              <div className="metric-bar">
                <div
                  className={`metric-fill ${value >= 95 ? 'excellent' : value >= 85 ? 'good' : 'poor'}`}
                  style={{ width: `${value}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>

        {/* Row 2: Core Visualizations */}
        <div className="viz-row">

          {/* Completeness & Uniqueness */}
          <div className="viz-card">
            <div className="card-header">
              <h3>Completeness & Uniqueness</h3>
              <div className="card-actions">⋯</div>
            </div>
            <div className="completeness-grid">
              {computedColumns.map(col => (
                <div key={col.name} className="column-metric">
                  <div className="column-header">
                    <span className="column-name">{col.name}</span>
                    <span className="column-type">{col.type}</span>
                  </div>

                  {/* Small Recharts compact horizontal bar for completeness */}
                  <div className="metric-bars">
                    <div style={{ width: '100%', height: 60 }}>
                      <ReResponsive width="100%" height={60}>
                        <ReBarChart
                          data={[{ name: col.name, completeness: col.completeness, uniqueness: col.uniqueness }]}
                          layout="vertical"
                          margin={{ top: 5, right: 20, bottom: 5, left: 0 }}
                        >
                          <ReXAxis type="number" hide domain={[0, 100]} />
                          <ReYAxis type="category" dataKey="name" hide />
                          <ReTooltip />
                          <ReBar dataKey="completeness" stackId="a" barSize={12} />
                          <ReBar dataKey="uniqueness" stackId="a" barSize={12} />
                        </ReBarChart>
                      </ReResponsive>
                    </div>

                    <div className="metric-bar-compact">
                      <div className="bar-label">Complete</div>
                      <div className="bar-container">
                        <div
                          className="bar-fill completeness"
                          style={{ width: `${col.completeness}%` }}
                        ></div>
                        <span className="bar-value">{col.completeness}%</span>
                      </div>
                    </div>
                    <div className="metric-bar-compact">
                      <div className="bar-label">Unique</div>
                      <div className="bar-container">
                        <div
                          className="bar-fill uniqueness"
                          style={{ width: `${col.uniqueness}%` }}
                        ></div>
                        <span className="bar-value">{col.uniqueness}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Data Distribution */}
          <div className="viz-card">
            <div className="card-header">
              <h3>Value Distribution & Outliers</h3>
              <div className="card-actions">⋯</div>
            </div>
            <div className="distribution-viz">
              {Object.entries(distributions).length === 0 && <div style={{ padding: 16 }}>No numeric columns to display.</div>}
              {Object.entries(distributions).map(([column, values]) => {
                const hist = histogramConfig(values);
                return (
                  <div key={column} className="distribution-item">
                    <div className="dist-header">
                      <span>{column}</span>
                      <span className="outlier-count">
                        {computedColumns.find(c => c.name === column)?.outliers || 0} outliers
                      </span>
                    </div>

                    {/* Chart.js Bar histogram */}
                    <div style={{ width: '100%', height: 140 }}>
                      {hist ? (
                        <Bar
                          data={hist}
                          options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                              legend: { display: false },
                              tooltip: { mode: 'index', intersect: false }
                            },
                            scales: {
                              x: { ticks: { maxRotation: 0, minRotation: 0 } },
                              y: { beginAtZero: true }
                            }
                          }}
                        />
                      ) : (
                        <div style={{ padding: 8 }}>No distribution data</div>
                      )}
                    </div>

                    {/* compact histogram bars for CSS fallback (keeps original UI look) */}
                    <div className="histogram-compact" style={{ display: 'none' }}>
                      {Array.from({ length: 8 }, (_, i) => {
                        const min = Math.min(...values);
                        const max = Math.max(...values);
                        const range = max - min;
                        const bucketSize = range / 8;
                        const bucketMin = min + i * bucketSize;
                        const bucketMax = bucketMin + bucketSize;
                        const count = values.filter(v => v >= bucketMin && v < bucketMax).length;
                        const height = (count / values.length) * 100;

                        return (
                          <div
                            key={i}
                            className="histogram-bar"
                            style={{ height: `${Math.max(height, 5)}%` }}
                            title={`${Math.round(bucketMin)}-${Math.round(bucketMax)}: ${count}`}
                          />
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Row 3: Additional Metrics */}
        <div className="viz-row">

          {/* Pattern Compliance */}
          <div className="viz-card">
            <div className="card-header">
              <h3>Pattern Compliance</h3>
              <div className="card-actions">⋯</div>
            </div>
            <div className="compliance-grid">
              {patterns.map(pattern => (
                <div key={pattern.rule} className="compliance-item">
                  <div className="compliance-header">
                    <span className="rule-name">{pattern.rule}</span>
                    <span className={`trend ${pattern.trend >= 0 ? 'positive' : 'negative'}`}>
                      {pattern.trend >= 0 ? '↗' : '↘'} {Math.abs(pattern.trend)}%
                    </span>
                  </div>
                  <div style={{ width: '100%', height: 22 }}>
                    {/* tiny Recharts bar to show compliance */}
                    <ReResponsive width="100%" height={22}>
                      <ReBarChart data={[{ x: pattern.rule, compliance: pattern.compliance }]} layout="horizontal" margin={{ left: 0, right: 0 }}>
                        <ReXAxis hide type="category" dataKey="x" />
                        <ReYAxis hide type="number" domain={[0, 100]} />
                        <ReTooltip />
                        <ReBar dataKey="compliance" barSize={14} />
                      </ReBarChart>
                    </ReResponsive>
                  </div>
                  <div className="compliance-meter">
                    <div
                      className="compliance-fill"
                      style={{ width: `${pattern.compliance}%` }}
                    />
                    <div className="compliance-value">{pattern.compliance}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Data Relationships */}
          <div className="viz-card">
            <div className="card-header">
              <h3>Data Relationships</h3>
              <div className="card-actions">⋯</div>
            </div>
            <div className="relationships-viz">
              {relationships.map(rel => (
                <div key={`${rel.from}-${rel.to}`} className="relationship-item">
                  <div className="rel-line">
                    <span className="rel-from">{rel.from}</span>
                    <div className="rel-connector">
                      <div className="rel-strength-line">
                        <div
                          className="strength-fill"
                          style={{ width: `${rel.strength}%` }}
                        />
                      </div>
                      <span className="rel-type">1:N</span>
                    </div>
                    <span className="rel-to">{rel.to}</span>
                  </div>
                  <div className="rel-meta">
                    <span className="strength-value">{rel.strength}% integrity</span>
                    <span className="issue-count">{rel.issues} issues</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quality Issues */}
         

        {/* Row 4: Summary Metrics */}
        <div className="summary-row">
          <div className="summary-card">
            <div className="summary-header">
              <h4>Data Health Summary</h4>
              <div className="summary-trend positive">+2.1%</div>
            </div>
            <div className="health-metrics">
              <div className="health-metric">
                <span className="health-label">Excellent Quality</span>
                <span className="health-value">{computedColumns.filter(c => c.completeness >= 98 && c.uniqueness >= 80).length} columns</span>
              </div>
              <div className="health-metric">
                <span className="health-label">Needs Attention</span>
                <span className="health-value">{computedColumns.filter(c => c.completeness < 98 && c.completeness >= 90).length} columns</span>
              </div>
              <div className="health-metric">
                <span className="health-label">Critical Issues</span>
                <span className="health-value">{computedColumns.filter(c => c.completeness < 90 || c.uniqueness < 20).length} columns</span>
              </div>
            </div>
          </div>

          <div className="summary-card">
            <div className="summary-header">
              <h4>Recent Activity</h4>
              <div className="summary-badge">2 new</div>
            </div>
            <div className="activity-list">
              <div className="activity-item">
                <div className="activity-icon">✓</div>
                <div className="activity-content">
                  <div>Data validation completed</div>
                  <div className="activity-time">2 hours ago</div>
                </div>
              </div>
              <div className="activity-item">
                <div className="activity-icon">⚠</div>
                <div className="activity-content">
                  <div>Outliers detected in SalesAmount</div>
                  <div className="activity-time">4 hours ago</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div> {/* end dashboard-grid */}
    </div>
    </div>
  );
}
