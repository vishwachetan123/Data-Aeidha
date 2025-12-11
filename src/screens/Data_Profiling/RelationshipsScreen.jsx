import React, { useState, useMemo } from 'react';
import Icon from '../../components/common/Icon';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend, CartesianGrid, LineChart, Line, AreaChart, Area,
  Sankey, Treemap, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import { Doughnut, Bar as ChartJSBar } from 'react-chartjs-2';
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
import './RelationshipsScreen.css';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, ChartJSTooltip, ChartJSLegend, ArcElement);

const RelationshipsScreen = () => {
  const [selectedDataset, setSelectedDataset] = useState('sales_data');
  const [activeTab, setActiveTab] = useState('relationships');
  const [selectedRelationship, setSelectedRelationship] = useState(null);

  // Extended dataset definitions with relationships
  const datasets = {
    sales_data: {
      name: 'Sales Data',
      rows: 15000,
      description: 'Transactional sales data with customer and product information',
      tables: ['Customers', 'Products', 'Sales', 'Regions'],
      relationships: [
        {
          id: 'cust_sales',
          fromTable: 'Customers',
          fromColumn: 'CustomerID',
          toTable: 'Sales',
          toColumn: 'CustomerID',
          type: 'One-to-Many',
          strength: 97.8,
          integrity: 99.2,
          issues: 12,
          volume: 15000,
          description: 'Customer to Sales relationship',
          cardinality: '1:N',
          foreignKey: true,
          lastValidated: '2024-01-15 14:30'
        },
        {
          id: 'prod_sales',
          fromTable: 'Products',
          fromColumn: 'ProductID',
          toTable: 'Sales',
          toColumn: 'ProductID',
          type: 'One-to-Many',
          strength: 98.5,
          integrity: 99.5,
          issues: 8,
          volume: 15000,
          description: 'Product to Sales relationship',
          cardinality: '1:N',
          foreignKey: true,
          lastValidated: '2024-01-15 14:30'
        },
        {
          id: 'region_cust',
          fromTable: 'Regions',
          fromColumn: 'RegionID',
          toTable: 'Customers',
          toColumn: 'Region',
          type: 'One-to-Many',
          strength: 92.3,
          integrity: 94.1,
          issues: 45,
          volume: 12000,
          description: 'Region to Customer relationship',
          cardinality: '1:N',
          foreignKey: false,
          lastValidated: '2024-01-15 14:30'
        }
      ],
      dataFlows: [
        {
          source: 'CRM System',
          target: 'Customers',
          frequency: 'Daily',
          reliability: 98.7,
          volume: 250,
          latency: '2 hours',
          quality: 96.5
        },
        {
          source: 'Product Catalog',
          target: 'Products',
          frequency: 'Weekly',
          reliability: 99.2,
          volume: 50,
          latency: '4 hours',
          quality: 97.8
        },
        {
          source: 'POS System',
          target: 'Sales',
          frequency: 'Real-time',
          reliability: 99.8,
          volume: 1200,
          latency: '5 minutes',
          quality: 98.2
        }
      ]
    },
    customer_data: {
      name: 'Customer Data',
      rows: 12000,
      description: 'Customer master data with contact information',
      tables: ['Customers', 'Addresses', 'Preferences'],
      relationships: [
        {
          id: 'cust_addr',
          fromTable: 'Customers',
          fromColumn: 'CustomerID',
          toTable: 'Addresses',
          toColumn: 'CustomerID',
          type: 'One-to-Many',
          strength: 96.2,
          integrity: 97.8,
          issues: 23,
          volume: 18000,
          description: 'Customer to Address relationship',
          cardinality: '1:N',
          foreignKey: true,
          lastValidated: '2024-01-15 13:45'
        },
        {
          id: 'cust_pref',
          fromTable: 'Customers',
          fromColumn: 'CustomerID',
          toTable: 'Preferences',
          toColumn: 'CustomerID',
          type: 'One-to-One',
          strength: 94.7,
          integrity: 95.3,
          issues: 15,
          volume: 12000,
          description: 'Customer to Preferences relationship',
          cardinality: '1:1',
          foreignKey: true,
          lastValidated: '2024-01-15 13:45'
        }
      ],
      dataFlows: [
        {
          source: 'Web Forms',
          target: 'Customers',
          frequency: 'Real-time',
          reliability: 97.5,
          volume: 80,
          latency: '1 minute',
          quality: 95.2
        },
        {
          source: 'Address Validation',
          target: 'Addresses',
          frequency: 'Batch',
          reliability: 99.1,
          volume: 120,
          latency: '30 minutes',
          quality: 96.8
        }
      ]
    },
    product_data: {
      name: 'Product Data',
      rows: 2000,
      description: 'Product catalog and pricing information',
      tables: ['Products', 'Categories', 'Inventory'],
      relationships: [
        {
          id: 'prod_cat',
          fromTable: 'Categories',
          fromColumn: 'CategoryID',
          toTable: 'Products',
          toColumn: 'Category',
          type: 'One-to-Many',
          strength: 98.9,
          integrity: 99.3,
          issues: 5,
          volume: 2000,
          description: 'Category to Product relationship',
          cardinality: '1:N',
          foreignKey: true,
          lastValidated: '2024-01-15 12:20'
        },
        {
          id: 'prod_inv',
          fromTable: 'Products',
          fromColumn: 'ProductID',
          toTable: 'Inventory',
          toColumn: 'ProductID',
          type: 'One-to-Many',
          strength: 97.4,
          integrity: 98.1,
          issues: 12,
          volume: 5000,
          description: 'Product to Inventory relationship',
          cardinality: '1:N',
          foreignKey: true,
          lastValidated: '2024-01-15 12:20'
        }
      ],
      dataFlows: [
        {
          source: 'Supplier API',
          target: 'Products',
          frequency: 'Daily',
          reliability: 98.3,
          volume: 25,
          latency: '2 hours',
          quality: 97.1
        },
        {
          source: 'Warehouse System',
          target: 'Inventory',
          frequency: 'Real-time',
          reliability: 99.5,
          volume: 200,
          latency: '10 minutes',
          quality: 98.6
        }
      ]
    }
  };

  const activeDataset = datasets[selectedDataset];
  
  // Set default selected relationship
  React.useEffect(() => {
    if (activeDataset.relationships.length > 0 && !selectedRelationship) {
      setSelectedRelationship(activeDataset.relationships[0].id);
    }
  }, [activeDataset, selectedRelationship]);

  // Relationship metrics
  const relationshipMetrics = useMemo(() => {
    const relationships = activeDataset.relationships;
    const avgStrength = Math.round(relationships.reduce((sum, rel) => sum + rel.strength, 0) / relationships.length);
    const avgIntegrity = Math.round(relationships.reduce((sum, rel) => sum + rel.integrity, 0) / relationships.length);
    const totalIssues = relationships.reduce((sum, rel) => sum + rel.issues, 0);
    const foreignKeyCount = relationships.filter(rel => rel.foreignKey).length;
    
    return {
      avgStrength,
      avgIntegrity,
      totalIssues,
      foreignKeyCount,
      relationshipCount: relationships.length,
      healthScore: Math.round((avgStrength + avgIntegrity) / 2)
    };
  }, [activeDataset]);

  // Data flow metrics
  const dataFlowMetrics = useMemo(() => {
    const flows = activeDataset.dataFlows;
    const avgReliability = Math.round(flows.reduce((sum, flow) => sum + flow.reliability, 0) / flows.length);
    const avgQuality = Math.round(flows.reduce((sum, flow) => sum + flow.quality, 0) / flows.length);
    const totalVolume = flows.reduce((sum, flow) => sum + flow.volume, 0);
    
    return {
      avgReliability,
      avgQuality,
      totalVolume,
      flowCount: flows.length
    };
  }, [activeDataset]);

  // Relationship types distribution
  const relationshipTypes = useMemo(() => {
    const types = {};
    activeDataset.relationships.forEach(rel => {
      types[rel.type] = (types[rel.type] || 0) + 1;
    });
    
    return Object.entries(types).map(([type, count]) => ({
      type,
      count,
      color: type === 'One-to-Many' ? '#1890ff' : type === 'One-to-One' ? '#52c41a' : '#faad14'
    }));
  }, [activeDataset]);

  // Relationship health distribution
  const relationshipHealth = useMemo(() => {
    const excellent = activeDataset.relationships.filter(rel => rel.integrity >= 95).length;
    const good = activeDataset.relationships.filter(rel => rel.integrity >= 90 && rel.integrity < 95).length;
    const poor = activeDataset.relationships.filter(rel => rel.integrity < 90).length;
    
    return [
      { health: 'Excellent (95-100%)', count: excellent, color: '#52c41a' },
      { health: 'Good (90-94%)', count: good, color: '#faad14' },
      { health: 'Needs Attention (<90%)', count: poor, color: '#ff4d4f' }
    ];
  }, [activeDataset]);

  // Data flow performance
  const flowPerformance = useMemo(() => {
    return activeDataset.dataFlows.map(flow => ({
      ...flow,
      performance: Math.round((flow.reliability + flow.quality) / 2)
    }));
  }, [activeDataset]);

  const selectedRelationshipData = activeDataset.relationships.find(rel => rel.id === selectedRelationship);

  // Custom tooltip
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

  // Relationship strength over time (simulated)
  const relationshipTrends = useMemo(() => [
    { date: '2024-01-08', strength: 95.2, integrity: 96.8, issues: 18 },
    { date: '2024-01-09', strength: 95.8, integrity: 97.1, issues: 16 },
    { date: '2024-01-10', strength: 96.3, integrity: 97.5, issues: 14 },
    { date: '2024-01-11', strength: 96.7, integrity: 97.8, issues: 13 },
    { date: '2024-01-12', strength: 97.1, integrity: 98.2, issues: 11 },
    { date: '2024-01-13', strength: 97.4, integrity: 98.5, issues: 10 },
    { date: '2024-01-14', strength: 97.6, integrity: 98.8, issues: 9 },
    { date: '2024-01-15', strength: relationshipMetrics.avgStrength, integrity: relationshipMetrics.avgIntegrity, issues: relationshipMetrics.totalIssues }
  ], [relationshipMetrics]);

  return (
    <div className="relationships-screen">
      {/* Header */}
      <div className="powerbi-header">
        <div className="header-content">
          <div className="title-section">
            <h1>Data Relationships & Lineage</h1>
            <div className="dataset-info">
              <span className="info-item">🔗 {activeDataset.relationships.length} relationships</span>
              <span className="info-item">📊 {activeDataset.tables.length} tables</span>
              <span className="info-item">🔄 {activeDataset.dataFlows.length} data flows</span>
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
          </div>
        </div>

        {/* KPI Cards */}
        <div className="kpi-grid-powerbi">
          <div className="kpi-card-powerbi primary">
            <div className="kpi-icon"><Icon name="link" className="primary" /></div>
            <div className="kpi-content">
              <div className="kpi-value">{relationshipMetrics.healthScore}%</div>
              <div className="kpi-label">Relationship Health</div>
              <div className="kpi-trend positive">+1.8%</div>
            </div>
          </div>
          <div className="kpi-card-powerbi">
            <div className="kpi-icon"><Icon name="check_circle" className="success" /></div>
            <div className="kpi-content">
              <div className="kpi-value">{relationshipMetrics.avgIntegrity}%</div>
              <div className="kpi-label">Data Integrity</div>
            </div>
          </div>
          <div className="kpi-card-powerbi">
            <div className="kpi-icon"><Icon name="flash_on" className="warning" /></div>
            <div className="kpi-content">
              <div className="kpi-value">{dataFlowMetrics.avgReliability}%</div>
              <div className="kpi-label">Flow Reliability</div>
            </div>
          </div>
          <div className="kpi-card-powerbi">
            <div className="kpi-icon"><Icon name="vpn_key" className="info" /></div>
            <div className="kpi-content">
              <div className="kpi-value">{relationshipMetrics.foreignKeyCount}</div>
              <div className="kpi-label">Foreign Keys</div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="tab-navigation">
        <button 
          className={`tab-btn ${activeTab === 'relationships' ? 'active' : ''}`}
          onClick={() => setActiveTab('relationships')}
        >
          Table Relationships
        </button>
        <button 
          className={`tab-btn ${activeTab === 'lineage' ? 'active' : ''}`}
          onClick={() => setActiveTab('lineage')}
        >
          Data Lineage
        </button>
        <button 
          className={`tab-btn ${activeTab === 'impact' ? 'active' : ''}`}
          onClick={() => setActiveTab('impact')}
        >
          Impact Analysis
        </button>
      </div>

      {/* Main Content */}
      <div className="main-content-powerbi">
        {activeTab === 'relationships' && (
          <div className="relationships-content">
            {/* Left Column - Relationships Overview */}
            <div className="charts-column">
              {/* Relationship Health */}
              <div className="chart-card-powerbi">
                <div className="chart-header">
                  <h3>Relationship Health Distribution</h3>
                </div>
                <div className="chart-container-powerbi">
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={relationshipHealth}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="count"
                      >
                        {relationshipHealth.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Relationship Trends */}
              <div className="chart-card-powerbi">
                <div className="chart-header">
                  <h3>Relationship Quality Trends</h3>
                </div>
                <div className="chart-container-powerbi">
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={relationshipTrends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="date" />
                      <YAxis domain={[85, 100]} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="strength" stroke="#1890ff" strokeWidth={2} />
                      <Line type="monotone" dataKey="integrity" stroke="#52c41a" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Relationship Types */}
              <div className="chart-card-powerbi">
                <div className="chart-header">
                  <h3>Relationship Types</h3>
                </div>
                <div className="chart-container-powerbi">
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={relationshipTypes}>
                      <XAxis dataKey="type" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                        {relationshipTypes.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Right Column - Relationship Details */}
            <div className="sidebar-powerbi">
              {/* Selected Relationship Header */}
              <div className="data-table-card">
                <div className="card-header-compact">
                  <h3>Relationship Details</h3>
                </div>
                <div className="relationship-header-content">
                  <div className="relationship-tags">
                    <span className="tag relationship-type">{selectedRelationshipData?.type}</span>
                    <span className="tag cardinality">{selectedRelationshipData?.cardinality}</span>
                    <span className="tag foreign-key">
                      {selectedRelationshipData?.foreignKey ? 'Foreign Key' : 'Logical'}
                    </span>
                  </div>
                  <div className="relationship-stats-overview">
                    <div className="stat">
                      <div className="stat-value">{selectedRelationshipData?.strength}%</div>
                      <div className="stat-label">Strength</div>
                    </div>
                    <div className="stat">
                      <div className="stat-value">{selectedRelationshipData?.integrity}%</div>
                      <div className="stat-label">Integrity</div>
                    </div>
                    <div className="stat">
                      <div className="stat-value">{selectedRelationshipData?.issues}</div>
                      <div className="stat-label">Issues</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Relationship Connection */}
              <div className="data-table-card">
                <div className="card-header-compact">
                  <h3>Connection Details</h3>
                </div>
                <div className="connection-details">
                  <div className="connection-line">
                    <div className="table-card source">
                      <div className="table-name">{selectedRelationshipData?.fromTable}</div>
                      <div className="column-name">{selectedRelationshipData?.fromColumn}</div>
                    </div>
                    <div className="connection-arrow">
                      <div className="arrow-line"></div>
                      <div className="arrow-head"></div>
                    </div>
                    <div className="table-card target">
                      <div className="table-name">{selectedRelationshipData?.toTable}</div>
                      <div className="column-name">{selectedRelationshipData?.toColumn}</div>
                    </div>
                  </div>
                  <div className="connection-meta">
                    <div className="meta-item">
                      <span className="meta-label">Volume:</span>
                      <span className="meta-value">{selectedRelationshipData?.volume?.toLocaleString()} records</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">Last Validated:</span>
                      <span className="meta-value">{selectedRelationshipData?.lastValidated}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">Description:</span>
                      <span className="meta-value">{selectedRelationshipData?.description}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Relationship Metrics */}
              <div className="data-table-card">
                <div className="card-header-compact">
                  <h3>Quality Metrics</h3>
                </div>
                <div className="quality-metrics-grid">
                  <div className="quality-metric">
                    <div className="metric-label">Relationship Strength</div>
                    <div className="metric-value">{selectedRelationshipData?.strength}%</div>
                    <div className="metric-bar">
                      <div 
                        className="metric-fill strength"
                        style={{ width: `${selectedRelationshipData?.strength}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="quality-metric">
                    <div className="metric-label">Data Integrity</div>
                    <div className="metric-value">{selectedRelationshipData?.integrity}%</div>
                    <div className="metric-bar">
                      <div 
                        className="metric-fill integrity"
                        style={{ width: `${selectedRelationshipData?.integrity}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="quality-metric">
                    <div className="metric-label">Issue Count</div>
                    <div className="metric-value">{selectedRelationshipData?.issues}</div>
                    <div className="metric-bar">
                      <div 
                        className="metric-fill issues"
                        style={{ width: `${Math.min(selectedRelationshipData?.issues * 10, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'lineage' && (
          <div className="lineage-content">
            {/* Data Flow Overview */}
            <div className="chart-card-powerbi">
              <div className="chart-header">
                <h3>Data Flow Performance</h3>
              </div>
              <div className="chart-container-powerbi">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={flowPerformance} layout="vertical">
                    <XAxis type="number" domain={[0, 100]} />
                    <YAxis 
                      type="category" 
                      dataKey="source" 
                      width={120}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip />
                    <Bar dataKey="performance" radius={[0, 4, 4, 0]}>
                      {flowPerformance.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={entry.performance >= 95 ? '#52c41a' : entry.performance >= 85 ? '#faad14' : '#ff4d4f'} 
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Data Flow Details */}
            <div className="data-flows-grid">
              {activeDataset.dataFlows.map((flow, index) => (
                <div key={index} className="data-flow-card">
                  <div className="flow-header">
                    <div className="flow-direction">
                      <span className="flow-source">{flow.source}</span>
                      <div className="flow-arrow">→</div>
                      <span className="flow-target">{flow.target}</span>
                    </div>
                    <div className="flow-reliability">
                      {flow.reliability}%
                    </div>
                  </div>
                  <div className="flow-metrics">
                    <div className="flow-metric">
                      <span className="metric-label">Frequency</span>
                      <span className="metric-value">{flow.frequency}</span>
                    </div>
                    <div className="flow-metric">
                      <span className="metric-label">Volume</span>
                      <span className="metric-value">{flow.volume}/day</span>
                    </div>
                    <div className="flow-metric">
                      <span className="metric-label">Latency</span>
                      <span className="metric-value">{flow.latency}</span>
                    </div>
                    <div className="flow-metric">
                      <span className="metric-label">Quality</span>
                      <span className="metric-value">{flow.quality}%</span>
                    </div>
                  </div>
                  <div className="flow-performance">
                    <div className="performance-bar">
                      <div 
                        className="performance-fill"
                        style={{ width: `${flow.reliability}%` }}
                      ></div>
                    </div>
                    <span className="performance-label">Reliability</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'impact' && (
          <div className="impact-content">
            {/* Impact Analysis */}
            <div className="impact-grid">
              <div className="impact-card critical">
                <div className="impact-header">
                  <div className="impact-icon"><Icon name="warning" className="warning" size="large" /></div>
                  <div className="impact-title">Critical Dependencies</div>
                </div>
                <div className="impact-content">
                  <div className="impact-item">
                    <span className="dependency-severity high">High</span>
                    <span className="dependency-description">
                      Sales table depends on Customer and Product relationships
                    </span>
                  </div>
                  <div className="impact-item">
                    <span className="dependency-severity medium">Medium</span>
                    <span className="dependency-description">
                      Customer preferences rely on customer master data
                    </span>
                  </div>
                </div>
              </div>

              <div className="impact-card recommendation">
                <div className="impact-header">
                  <div className="impact-icon"><Icon name="lightbulb" className="info" size="large" /></div>
                  <div className="impact-title">Optimization Suggestions</div>
                </div>
                <div className="impact-content">
                  <div className="impact-item">
                    <span className="rec-priority">High</span>
                    <span className="rec-description">
                      Add index on CustomerID in Sales table for better performance
                    </span>
                  </div>
                  <div className="impact-item">
                    <span className="rec-priority">Medium</span>
                    <span className="rec-description">
                      Implement cascade delete for product relationships
                    </span>
                  </div>
                </div>
              </div>

              <div className="impact-card trend">
                <div className="impact-header">
                  <div className="impact-icon"><Icon name="trending_up" className="primary" size="large" /></div>
                  <div className="impact-title">Relationship Trends</div>
                </div>
                <div className="impact-content">
                  <div className="trend-item positive">
                    <span className="trend-metric">Relationship Strength</span>
                    <span className="trend-value">+2.3%</span>
                  </div>
                  <div className="trend-item positive">
                    <span className="trend-metric">Data Integrity</span>
                    <span className="trend-value">+1.7%</span>
                  </div>
                  <div className="trend-item negative">
                    <span className="trend-metric">Constraint Issues</span>
                    <span className="trend-value">+3</span>
                  </div>
                </div>
              </div>

              <div className="impact-card coverage">
                <div className="impact-header">
                  <div className="impact-icon"><Icon name="track_changes" className="secondary" size="large" /></div>
                  <div className="impact-title">Coverage Analysis</div>
                </div>
                <div className="impact-content">
                  <div className="coverage-item">
                    <span className="coverage-area">Foreign Key Coverage</span>
                    <span className="coverage-score">94%</span>
                  </div>
                  <div className="coverage-item">
                    <span className="coverage-area">Relationship Validation</span>
                    <span className="coverage-score">89%</span>
                  </div>
                  <div className="coverage-item">
                    <span className="coverage-area">Data Lineage Tracking</span>
                    <span className="coverage-score">92%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Dependency Graph Summary */}
            <div className="chart-card-powerbi">
              <div className="chart-header">
                <h3>Relationship Dependency Map</h3>
              </div>
              <div className="dependency-summary">
                <div className="dependency-nodes">
                  {activeDataset.tables.map((table, index) => (
                    <div key={table} className="dependency-node">
                      <div className="node-header">{table}</div>
                      <div className="node-connections">
                        {activeDataset.relationships
                          .filter(rel => rel.fromTable === table || rel.toTable === table)
                          .map(rel => (
                            <div key={rel.id} className="connection">
                              {rel.fromTable === table ? '→ ' + rel.toTable : '← ' + rel.fromTable}
                            </div>
                          ))
                        }
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RelationshipsScreen;