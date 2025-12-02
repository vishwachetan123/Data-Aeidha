import React, { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend, CartesianGrid, LineChart, Line, AreaChart, Area
} from 'recharts';
import { Bar as ChartJSBar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip as ChartJSTooltip,
  Legend as ChartJSLegend,
  ArcElement
} from 'chart.js';
import './ProfileAndDQInsights.css';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, ChartJSTooltip, ChartJSLegend, ArcElement);

const ProfileAndDQInsights = () => {
  const [selectedDataset, setSelectedDataset] = useState('sales_data');
  const [timeRange, setTimeRange] = useState('30d');
  const [activeTab, setActiveTab] = useState('profile');
  const [selectedColumn, setSelectedColumn] = useState(null);

  // Dataset definitions matching your Power BI structure
  const datasets = {
    sales_data: {
      name: 'Sales Data',
      rows: 15000,
      description: 'Transactional sales data with customer and product information',
      lastProfiled: '2024-01-15 14:30',
      columns: [
        {
          name: 'CustomerID',
          type: 'string',
          dataType: 'VARCHAR(50)',
          nullCount: 0,
          totalCount: 15000,
          uniqueCount: 15000,
          completeness: 100,
          uniqueness: 100,
          minLength: 8,
          maxLength: 8,
          pattern: 'CUST_XXXX',
          description: 'Unique customer identifier with consistent formatting',
          category: 'Identifier',
          qualityScore: 98,
          suggestions: ['Primary key candidate', 'No data quality issues'],
          sampleValues: Array.from({ length: 5000 }, (_, i) => `C${i + 1}`),
          patternCompliance: 99.8,
          dataFreshness: 100,
          constraintViolations: 0
        },
        {
          name: 'OrderDate',
          type: 'date',
          dataType: 'DATE',
          nullCount: 12,
          totalCount: 15000,
          uniqueCount: 365,
          completeness: 99.92,
          uniqueness: 2.43,
          minValue: '2023-01-01',
          maxValue: '2024-01-15',
          pattern: 'YYYY-MM-DD',
          description: 'Date when order was placed',
          category: 'Temporal',
          qualityScore: 96,
          suggestions: ['Consider filling null values with default date'],
          sampleValues: Array.from({ length: 365 }, (_, i) => `2024-01-${(i % 28) + 1}`),
          patternCompliance: 99.5,
          dataFreshness: 95,
          constraintViolations: 12
        },
        {
          name: 'ProductID',
          type: 'string',
          dataType: 'VARCHAR(20)',
          nullCount: 0,
          totalCount: 15000,
          uniqueCount: 850,
          completeness: 100,
          uniqueness: 5.67,
          minLength: 6,
          maxLength: 6,
          pattern: 'PROD_XX',
          description: 'Unique product identifier',
          category: 'Identifier',
          qualityScore: 97,
          suggestions: ['Foreign key relationship with Products table'],
          sampleValues: Array.from({ length: 800 }, (_, i) => `P${i + 1}`),
          patternCompliance: 98.2,
          dataFreshness: 98,
          constraintViolations: 0
        },
        {
          name: 'SalesAmount',
          type: 'number',
          dataType: 'DECIMAL(10,2)',
          nullCount: 8,
          totalCount: 15000,
          uniqueCount: 12450,
          completeness: 99.95,
          uniqueness: 83.0,
          minValue: 0.50,
          maxValue: 4850.00,
          avgValue: 245.67,
          stdDev: 345.23,
          description: 'Total sales amount in USD',
          category: 'Financial',
          qualityScore: 95,
          suggestions: ['Check for outliers above $4000', 'Consider currency conversion for international sales'],
          sampleValues: [1200, 850, 670, 1450, 2300, 890, 560, 3200, 780, 1100, 920, 1300, 680, 2100],
          patternCompliance: 96.8,
          dataFreshness: 99,
          constraintViolations: 45
        },
        {
          name: 'Region',
          type: 'string',
          dataType: 'VARCHAR(20)',
          nullCount: 5,
          totalCount: 15000,
          uniqueCount: 4,
          completeness: 99.97,
          uniqueness: 0.03,
          minLength: 5,
          maxLength: 9,
          pattern: 'Fixed Values',
          description: 'Geographical region',
          category: 'Geographical',
          qualityScore: 92,
          suggestions: ['Standardize region names', 'Add region hierarchy'],
          sampleValues: ['North', 'South', 'East', 'West'],
          patternCompliance: 94.2,
          dataFreshness: 92,
          constraintViolations: 8
        },
        {
          name: 'CustomerAge',
          type: 'number',
          dataType: 'INTEGER',
          nullCount: 25,
          totalCount: 15000,
          uniqueCount: 58,
          completeness: 99.83,
          uniqueness: 0.39,
          minValue: 18,
          maxValue: 78,
          avgValue: 42.5,
          stdDev: 12.3,
          description: 'Customer age in years',
          category: 'Demographic',
          qualityScore: 94,
          suggestions: ['Validate age range 18-100', 'Consider age group categorization'],
          sampleValues: [25, 32, 45, 28, 55, 38, 29, 42, 35, 31, 27, 33, 40, 36],
          patternCompliance: 97.1,
          dataFreshness: 96,
          constraintViolations: 25
        }
      ]
    },
    customer_data: {
      name: 'Customer Data',
      rows: 12000,
      description: 'Customer master data with contact information',
      lastProfiled: '2024-01-15 13:45',
      columns: [
        {
          name: 'CustomerID',
          type: 'string',
          dataType: 'VARCHAR(50)',
          nullCount: 0,
          totalCount: 12000,
          uniqueCount: 12000,
          completeness: 100,
          uniqueness: 100,
          description: 'Unique customer identifier',
          category: 'Identifier',
          qualityScore: 99,
          suggestions: ['Primary key for customer table'],
          sampleValues: Array.from({ length: 4800 }, (_, i) => `CU${i + 1}`),
          patternCompliance: 99.9,
          dataFreshness: 100,
          constraintViolations: 0
        }
      ]
    },
    product_data: {
      name: 'Product Data',
      rows: 2000,
      description: 'Product catalog and pricing information',
      lastProfiled: '2024-01-15 12:20',
      columns: [
        {
          name: 'ProductID',
          type: 'string',
          dataType: 'VARCHAR(20)',
          nullCount: 0,
          totalCount: 2000,
          uniqueCount: 2000,
          completeness: 100,
          uniqueness: 100,
          description: 'Unique product identifier',
          category: 'Identifier',
          qualityScore: 99,
          suggestions: ['Primary key for products'],
          sampleValues: Array.from({ length: 900 }, (_, i) => `PR${i + 1}`),
          patternCompliance: 99.7,
          dataFreshness: 98,
          constraintViolations: 0
        }
      ]
    }
  };

  const activeDataset = datasets[selectedDataset];
  
  // Set default selected column
  React.useEffect(() => {
    if (activeDataset.columns.length > 0 && !selectedColumn) {
      setSelectedColumn(activeDataset.columns[0].name);
    }
  }, [activeDataset, selectedColumn]);

  // Overall DQ metrics
  const dqMetrics = useMemo(() => {
    const columns = activeDataset.columns;
    const completeness = Math.round(columns.reduce((sum, col) => sum + col.completeness, 0) / columns.length);
    const uniqueness = Math.round(columns.reduce((sum, col) => sum + col.uniqueness, 0) / columns.length);
    const qualityScore = Math.round(columns.reduce((sum, col) => sum + col.qualityScore, 0) / columns.length);
    const patternCompliance = Math.round(columns.reduce((sum, col) => sum + col.patternCompliance, 0) / columns.length);
    const dataFreshness = Math.round(columns.reduce((sum, col) => sum + col.dataFreshness, 0) / columns.length);
    
    return {
      completeness,
      uniqueness,
      qualityScore,
      patternCompliance,
      dataFreshness,
      overall: Math.round((completeness + uniqueness + qualityScore + patternCompliance + dataFreshness) / 5)
    };
  }, [activeDataset]);

  // Data quality checks
  const qualityChecks = useMemo(() => [
    {
      name: 'Completeness Check',
      description: 'Verify no missing values in required fields',
      status: dqMetrics.completeness >= 95 ? 'passed' : dqMetrics.completeness >= 85 ? 'warning' : 'failed',
      score: dqMetrics.completeness,
      impact: 'High',
      lastRun: '2024-01-15 14:30'
    },
    {
      name: 'Uniqueness Validation',
      description: 'Ensure unique constraints are maintained',
      status: dqMetrics.uniqueness >= 90 ? 'passed' : dqMetrics.uniqueness >= 80 ? 'warning' : 'failed',
      score: dqMetrics.uniqueness,
      impact: 'High',
      lastRun: '2024-01-15 14:30'
    },
    {
      name: 'Pattern Compliance',
      description: 'Validate data format and patterns',
      status: dqMetrics.patternCompliance >= 95 ? 'passed' : dqMetrics.patternCompliance >= 85 ? 'warning' : 'failed',
      score: dqMetrics.patternCompliance,
      impact: 'Medium',
      lastRun: '2024-01-15 14:30'
    },
    {
      name: 'Data Freshness',
      description: 'Check data timeliness and updates',
      status: dqMetrics.dataFreshness >= 90 ? 'passed' : dqMetrics.dataFreshness >= 80 ? 'warning' : 'failed',
      score: dqMetrics.dataFreshness,
      impact: 'Medium',
      lastRun: '2024-01-15 14:30'
    },
    {
      name: 'Constraint Validation',
      description: 'Verify foreign key and business rule constraints',
      status: 'passed',
      score: 98.5,
      impact: 'High',
      lastRun: '2024-01-15 14:30'
    },
    {
      name: 'Statistical Outliers',
      description: 'Detect anomalous data patterns',
      status: 'warning',
      score: 87.2,
      impact: 'Low',
      lastRun: '2024-01-15 14:30'
    }
  ], [dqMetrics]);

  // Data quality trends
  const qualityTrends = useMemo(() => [
    { date: '2024-01-08', completeness: 98.2, uniqueness: 96.5, overall: 96.8 },
    { date: '2024-01-09', completeness: 98.5, uniqueness: 96.8, overall: 97.1 },
    { date: '2024-01-10', completeness: 98.3, uniqueness: 97.1, overall: 97.2 },
    { date: '2024-01-11', completeness: 98.7, uniqueness: 97.3, overall: 97.5 },
    { date: '2024-01-12', completeness: 98.9, uniqueness: 97.5, overall: 97.7 },
    { date: '2024-01-13', completeness: 99.1, uniqueness: 97.8, overall: 98.0 },
    { date: '2024-01-14', completeness: 99.2, uniqueness: 98.1, overall: 98.3 },
    { date: '2024-01-15', completeness: dqMetrics.completeness, uniqueness: dqMetrics.uniqueness, overall: dqMetrics.overall }
  ], [dqMetrics]);

  // Issue distribution
  const issueDistribution = useMemo(() => [
    { type: 'Missing Values', count: activeDataset.columns.reduce((sum, col) => sum + col.nullCount, 0), color: '#ff4d4f' },
    { type: 'Pattern Violations', count: activeDataset.columns.reduce((sum, col) => sum + (100 - col.patternCompliance), 0), color: '#faad14' },
    { type: 'Constraint Issues', count: activeDataset.columns.reduce((sum, col) => sum + col.constraintViolations, 0), color: '#1890ff' },
    { type: 'Data Freshness', count: activeDataset.columns.reduce((sum, col) => sum + (100 - col.dataFreshness), 0), color: '#52c41a' }
  ], [activeDataset]);

  // Column quality distribution
  const columnQualityDistribution = useMemo(() => {
    const excellent = activeDataset.columns.filter(col => col.qualityScore >= 95).length;
    const good = activeDataset.columns.filter(col => col.qualityScore >= 85 && col.qualityScore < 95).length;
    const poor = activeDataset.columns.filter(col => col.qualityScore < 85).length;
    
    return [
      { quality: 'Excellent (95-100%)', count: excellent, color: '#52c41a' },
      { quality: 'Good (85-94%)', count: good, color: '#faad14' },
      { quality: 'Needs Attention (<85%)', count: poor, color: '#ff4d4f' }
    ];
  }, [activeDataset]);

  const selectedColumnData = activeDataset.columns.find(col => col.name === selectedColumn);

  // Histogram config for numeric columns
  const histogramConfig = (values) => {
    if (!values || values.length === 0 || !Array.isArray(values)) return null;
    
    const numericValues = values.filter(v => typeof v === 'number');
    if (numericValues.length === 0) return null;
    
    const min = Math.min(...numericValues);
    const max = Math.max(...numericValues);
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
    
    numericValues.forEach(v => {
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
          backgroundColor: '#1890ff',
          borderColor: '#096dd9',
          borderWidth: 1
        }
      ]
    };
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip power-bi-tooltip">
          <div className="tooltip-header">{label}</div>
          <div className="tooltip-content">
            {payload.map((entry, index) => (
              <div key={index} className="tooltip-item">
                <span className="tooltip-dot" style={{ backgroundColor: entry.color }}></span>
                <span className="tooltip-label">{entry.name}:</span>
                <span className="tooltip-value">{entry.value}%</span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="profile-dq-insights">
      {/* Header */}
      <div className="powerbi-header">
        <div className="header-content">
          <div className="title-section">
            <h1>Data Profile & Quality Insights</h1>
            <div className="dataset-info">
              <span className="info-item">📊 {activeDataset.columns.length} columns</span>
              <span className="info-item">🗂️ {activeDataset.rows.toLocaleString()} records</span>
              <span className="info-item">🕐 Last profiled: {activeDataset.lastProfiled}</span>
            </div>
          </div>
          <div className="controls-section">
            <div className="filter-group">
              <label>DATASET</label>
              <select 
                value={selectedDataset} 
                onChange={(e) => setSelectedDataset(e.target.value)}
                className="control-select"
              >
                <option value="sales_data">Sales Data</option>
                <option value="customer_data">Customer Data</option>
                <option value="product_data">Product Data</option>
              </select>
            </div>
            <div className="filter-group">
              <label>TIME RANGE</label>
              <select 
                value={timeRange} 
                onChange={(e) => setTimeRange(e.target.value)}
                className="control-select"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
              </select>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="kpi-grid-powerbi">
          <div className="kpi-card-powerbi primary">
            <div className="kpi-icon">⭐</div>
            <div className="kpi-content">
              <div className="kpi-value">{dqMetrics.overall}%</div>
              <div className="kpi-label">Overall Quality</div>
              <div className="kpi-trend positive">+2.1%</div>
            </div>
          </div>
          <div className="kpi-card-powerbi">
            <div className="kpi-icon">✓</div>
            <div className="kpi-content">
              <div className="kpi-value">{dqMetrics.completeness}%</div>
              <div className="kpi-label">Completeness</div>
            </div>
          </div>
          <div className="kpi-card-powerbi">
            <div className="kpi-icon">🔍</div>
            <div className="kpi-content">
              <div className="kpi-value">{dqMetrics.uniqueness}%</div>
              <div className="kpi-label">Uniqueness</div>
            </div>
          </div>
          <div className="kpi-card-powerbi">
            <div className="kpi-icon">🔄</div>
            <div className="kpi-content">
              <div className="kpi-value">{dqMetrics.patternCompliance}%</div>
              <div className="kpi-label">Pattern Compliance</div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="tab-navigation">
        <button 
          className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          Data Profile
        </button>
        <button 
          className={`tab-btn ${activeTab === 'quality' ? 'active' : ''}`}
          onClick={() => setActiveTab('quality')}
        >
          Quality Checks
        </button>
        <button 
          className={`tab-btn ${activeTab === 'insights' ? 'active' : ''}`}
          onClick={() => setActiveTab('insights')}
        >
          DQ Insights
        </button>
      </div>

      {/* Main Content */}
      <div className="main-content-powerbi">
        {activeTab === 'profile' && (
          <div className="profile-content">
            {/* Left Column - Column Overview */}
            <div className="charts-column">
              {/* Column Quality Distribution */}
              <div className="chart-card-powerbi">
                <div className="chart-header">
                  <h3>Column Quality Distribution</h3>
                </div>
                <div className="chart-container-powerbi">
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={columnQualityDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="count"
                      >
                        {columnQualityDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Data Quality Trends */}
              <div className="chart-card-powerbi">
                <div className="chart-header">
                  <h3>Data Quality Trends</h3>
                </div>
                <div className="chart-container-powerbi">
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={qualityTrends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="date" />
                      <YAxis domain={[85, 100]} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="overall" stroke="#1890ff" strokeWidth={2} />
                      <Line type="monotone" dataKey="completeness" stroke="#52c41a" strokeWidth={2} />
                      <Line type="monotone" dataKey="uniqueness" stroke="#faad14" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Issue Distribution */}
              <div className="chart-card-powerbi">
                <div className="chart-header">
                  <h3>Issue Distribution</h3>
                </div>
                <div className="chart-container-powerbi">
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={issueDistribution}>
                      <XAxis dataKey="type" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                        {issueDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Right Column - Column Details */}
            <div className="sidebar-powerbi">
              {/* Selected Column Header */}
              <div className="data-table-card">
                <div className="card-header-compact">
                  <h3>Column Analysis - {selectedColumn}</h3>
                </div>
                <div className="column-header-content">
                  <div className="column-tags">
                    <span className="tag data-type">{selectedColumnData?.dataType}</span>
                    <span className="tag category">{selectedColumnData?.category}</span>
                    <span className="tag quality">Quality: {selectedColumnData?.qualityScore}/100</span>
                  </div>
                  <div className="column-stats-overview">
                    <div className="stat">
                      <div className="stat-value">{selectedColumnData?.completeness}%</div>
                      <div className="stat-label">Complete</div>
                    </div>
                    <div className="stat">
                      <div className="stat-value">{selectedColumnData?.uniqueness?.toFixed(1)}%</div>
                      <div className="stat-label">Unique</div>
                    </div>
                    <div className="stat">
                      <div className="stat-value">{selectedColumnData?.nullCount}</div>
                      <div className="stat-label">Nulls</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Column Metrics */}
              <div className="data-table-card">
                <div className="card-header-compact">
                  <h3>Quality Metrics</h3>
                </div>
                <div className="quality-metrics-grid">
                  <div className="quality-metric">
                    <div className="metric-label">Pattern Compliance</div>
                    <div className="metric-value">{selectedColumnData?.patternCompliance}%</div>
                    <div className="metric-bar">
                      <div 
                        className="metric-fill" 
                        style={{ width: `${selectedColumnData?.patternCompliance}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="quality-metric">
                    <div className="metric-label">Data Freshness</div>
                    <div className="metric-value">{selectedColumnData?.dataFreshness}%</div>
                    <div className="metric-bar">
                      <div 
                        className="metric-fill" 
                        style={{ width: `${selectedColumnData?.dataFreshness}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="quality-metric">
                    <div className="metric-label">Constraint Issues</div>
                    <div className="metric-value">{selectedColumnData?.constraintViolations}</div>
                    <div className="metric-bar">
                      <div 
                        className="metric-fill warning" 
                        style={{ width: `${Math.min(selectedColumnData?.constraintViolations * 10, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Value Distribution */}
              {selectedColumnData?.type === 'number' && selectedColumnData.sampleValues && (
                <div className="chart-card-powerbi">
                  <div className="chart-header">
                    <h3>Value Distribution</h3>
                  </div>
                  <div className="chart-container-powerbi">
                    <div style={{ height: '200px' }}>
                      {histogramConfig(selectedColumnData.sampleValues) ? (
                        <ChartJSBar 
                          data={histogramConfig(selectedColumnData.sampleValues)} 
                          options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                              legend: { display: false }
                            }
                          }}
                        />
                      ) : (
                        <div className="no-data-message">No distribution data available</div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'quality' && (
          <div className="quality-content">
            {/* Quality Checks Grid */}
            <div className="quality-checks-grid">
              {qualityChecks.map((check, index) => (
                <div key={index} className={`quality-check-card ${check.status}`}>
                  <div className="check-header">
                    <div className="check-status">
                      <div className={`status-indicator ${check.status}`}>
                        {check.status === 'passed' ? '✓' : check.status === 'warning' ? '⚠' : '✗'}
                      </div>
                      <span className="check-name">{check.name}</span>
                    </div>
                    <div className="check-score">{check.score}%</div>
                  </div>
                  <div className="check-description">{check.description}</div>
                  <div className="check-meta">
                    <span className={`impact-badge impact-${check.impact.toLowerCase()}`}>
                      {check.impact} Impact
                    </span>
                    <span className="last-run">Last run: {check.lastRun}</span>
                  </div>
                  <div className="check-progress">
                    <div 
                      className={`progress-fill ${check.status}`}
                      style={{ width: `${check.score}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>

            {/* Quality Summary */}
            <div className="chart-row">
              <div className="chart-card-small">
                <div className="chart-header">
                  <h3>Check Performance</h3>
                </div>
                <div className="chart-container-enhanced">
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={qualityChecks}>
                      <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                      <YAxis domain={[0, 100]} />
                      <Tooltip />
                      <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                        {qualityChecks.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={entry.status === 'passed' ? '#52c41a' : entry.status === 'warning' ? '#faad14' : '#ff4d4f'} 
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="chart-card-small">
                <div className="chart-header">
                  <h3>Check Status Overview</h3>
                </div>
                <div className="status-overview">
                  <div className="status-metrics">
                    <div className="status-metric passed">
                      <div className="metric-value">
                        {qualityChecks.filter(c => c.status === 'passed').length}
                      </div>
                      <div className="metric-label">Passed</div>
                    </div>
                    <div className="status-metric warning">
                      <div className="metric-value">
                        {qualityChecks.filter(c => c.status === 'warning').length}
                      </div>
                      <div className="metric-label">Warning</div>
                    </div>
                    <div className="status-metric failed">
                      <div className="metric-value">
                        {qualityChecks.filter(c => c.status === 'failed').length}
                      </div>
                      <div className="metric-label">Failed</div>
                    </div>
                  </div>
                  <div className="status-chart">
                    <Doughnut
                      data={{
                        labels: ['Passed', 'Warning', 'Failed'],
                        datasets: [{
                          data: [
                            qualityChecks.filter(c => c.status === 'passed').length,
                            qualityChecks.filter(c => c.status === 'warning').length,
                            qualityChecks.filter(c => c.status === 'failed').length
                          ],
                          backgroundColor: ['#52c41a', '#faad14', '#ff4d4f'],
                          borderWidth: 0
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            position: 'bottom'
                          }
                        }
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'insights' && (
          <div className="insights-content">
            {/* Insights Overview */}
            <div className="insights-grid">
              <div className="insight-card critical">
                <div className="insight-header">
                  <div className="insight-icon">⚠️</div>
                  <div className="insight-title">Critical Issues</div>
                </div>
                <div className="insight-content">
                  <div className="insight-item">
                    <span className="issue-severity high">High</span>
                    <span className="issue-description">SalesAmount column has 45 constraint violations</span>
                  </div>
                  <div className="insight-item">
                    <span className="issue-severity medium">Medium</span>
                    <span className="issue-description">CustomerAge has 25 missing values affecting analysis</span>
                  </div>
                </div>
              </div>

              <div className="insight-card recommendation">
                <div className="insight-header">
                  <div className="insight-icon">💡</div>
                  <div className="insight-title">Recommendations</div>
                </div>
                <div className="insight-content">
                  <div className="insight-item">
                    <span className="rec-priority">High</span>
                    <span className="rec-description">Implement data validation rules for SalesAmount</span>
                  </div>
                  <div className="insight-item">
                    <span className="rec-priority">Medium</span>
                    <span className="rec-description">Add default values for CustomerAge missing data</span>
                  </div>
                </div>
              </div>

              <div className="insight-card trend">
                <div className="insight-header">
                  <div className="insight-icon">📈</div>
                  <div className="insight-title">Quality Trends</div>
                </div>
                <div className="insight-content">
                  <div className="trend-item positive">
                    <span className="trend-metric">Completeness</span>
                    <span className="trend-value">+2.1%</span>
                  </div>
                  <div className="trend-item positive">
                    <span className="trend-metric">Uniqueness</span>
                    <span className="trend-value">+1.8%</span>
                  </div>
                  <div className="trend-item negative">
                    <span className="trend-metric">Constraint Issues</span>
                    <span className="trend-value">+5</span>
                  </div>
                </div>
              </div>

              <div className="insight-card impact">
                <div className="insight-header">
                  <div className="insight-icon">🎯</div>
                  <div className="insight-title">Business Impact</div>
                </div>
                <div className="insight-content">
                  <div className="impact-item">
                    <span className="impact-area">Reporting Accuracy</span>
                    <span className="impact-score">94%</span>
                  </div>
                  <div className="impact-item">
                    <span className="impact-area">Decision Making</span>
                    <span className="impact-score">89%</span>
                  </div>
                  <div className="impact-item">
                    <span className="impact-area">Operational Efficiency</span>
                    <span className="impact-score">92%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Detailed Insights Chart */}
            <div className="chart-card-powerbi">
              <div className="chart-header">
                <h3>Data Quality Impact Analysis</h3>
              </div>
              <div className="chart-container-powerbi">
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={qualityTrends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[85, 100]} />
                    <Tooltip />
                    <Area type="monotone" dataKey="overall" stroke="#1890ff" fill="#1890ff" fillOpacity={0.3} />
                    <Area type="monotone" dataKey="completeness" stroke="#52c41a" fill="#52c41a" fillOpacity={0.3} />
                    <Area type="monotone" dataKey="uniqueness" stroke="#faad14" fill="#faad14" fillOpacity={0.3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileAndDQInsights;