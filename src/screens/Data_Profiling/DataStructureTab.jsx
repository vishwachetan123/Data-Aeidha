import React, { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend, CartesianGrid
} from 'recharts';
import { Bar as ChartJSBar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip as ChartJSTooltip,
  Legend as ChartJSLegend,
} from 'chart.js';
import './DataStructureTab.css';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, ChartJSTooltip, ChartJSLegend);

const DataStructureTab = () => {
  const [selectedDataset, setSelectedDataset] = useState('sales_data');
  const [selectedColumn, setSelectedColumn] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Dataset definitions from your Power BI dashboard
  const datasets = {
    sales_data: {
      name: 'Sales Data',
      rows: 15000,
      description: 'Transactional sales data with customer and product information',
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
          sampleValues: Array.from({ length: 5000 }, (_, i) => `C${i + 1}`)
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
          sampleValues: Array.from({ length: 365 }, (_, i) => `2024-01-${(i % 28) + 1}`)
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
          sampleValues: Array.from({ length: 800 }, (_, i) => `P${i + 1}`)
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
          sampleValues: [1200, 850, 670, 1450, 2300, 890, 560, 3200, 780, 1100, 920, 1300, 680, 2100]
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
          sampleValues: ['North', 'South', 'East', 'West']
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
          sampleValues: [25, 32, 45, 28, 55, 38, 29, 42, 35, 31, 27, 33, 40, 36]
        }
      ]
    },
    customer_data: {
      name: 'Customer Data',
      rows: 12000,
      description: 'Customer master data with contact information',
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
          sampleValues: Array.from({ length: 4800 }, (_, i) => `CU${i + 1}`)
        },
        {
          name: 'SignupDate',
          type: 'date',
          dataType: 'DATE',
          nullCount: 8,
          totalCount: 12000,
          uniqueCount: 365,
          completeness: 99.93,
          uniqueness: 3.04,
          description: 'Customer registration date',
          category: 'Temporal',
          qualityScore: 97,
          suggestions: ['Validate date ranges'],
          sampleValues: Array.from({ length: 365 }, (_, i) => `2024-02-${(i % 28) + 1}`)
        },
        {
          name: 'Email',
          type: 'string',
          dataType: 'VARCHAR(100)',
          nullCount: 45,
          totalCount: 12000,
          uniqueCount: 11950,
          completeness: 99.63,
          uniqueness: 99.58,
          description: 'Customer email address',
          category: 'Contact',
          qualityScore: 93,
          suggestions: ['Validate email format', 'Check for duplicate emails'],
          sampleValues: Array.from({ length: 4800 }, (_, i) => `user${i + 1}@ex.com`)
        },
        {
          name: 'Phone',
          type: 'string',
          dataType: 'VARCHAR(20)',
          nullCount: 120,
          totalCount: 12000,
          uniqueCount: 3000,
          completeness: 99.0,
          uniqueness: 25.0,
          description: 'Customer phone number',
          category: 'Contact',
          qualityScore: 88,
          suggestions: ['Standardize phone format', 'Validate country codes'],
          sampleValues: Array.from({ length: 3000 }, (_, i) => `+1-555-${1000 + i}`)
        },
        {
          name: 'CustomerAge',
          type: 'number',
          dataType: 'INTEGER',
          nullCount: 35,
          totalCount: 12000,
          uniqueCount: 62,
          completeness: 99.71,
          uniqueness: 0.52,
          description: 'Customer age in years',
          category: 'Demographic',
          qualityScore: 92,
          suggestions: ['Validate reasonable age ranges'],
          sampleValues: [22, 31, 45, 27, 39, 48, 50, 36, 26, 29, 34, 41]
        }
      ]
    },
    product_data: {
      name: 'Product Data',
      rows: 2000,
      description: 'Product catalog and pricing information',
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
          sampleValues: Array.from({ length: 900 }, (_, i) => `PR${i + 1}`)
        },
        {
          name: 'Category',
          type: 'string',
          dataType: 'VARCHAR(50)',
          nullCount: 0,
          totalCount: 2000,
          uniqueCount: 4,
          completeness: 100,
          uniqueness: 0.2,
          description: 'Product category',
          category: 'Classification',
          qualityScore: 95,
          suggestions: ['Add sub-category hierarchy'],
          sampleValues: ['Electronics', 'Home', 'Toys', 'Books']
        },
        {
          name: 'Price',
          type: 'number',
          dataType: 'DECIMAL(10,2)',
          nullCount: 5,
          totalCount: 2000,
          uniqueCount: 1500,
          completeness: 99.75,
          uniqueness: 75.0,
          description: 'Product price in USD',
          category: 'Financial',
          qualityScore: 96,
          suggestions: ['Monitor price outliers', 'Standardize currency'],
          sampleValues: [99, 150, 249, 399, 29, 49, 12, 8, 5, 229, 499]
        },
        {
          name: 'LaunchDate',
          type: 'date',
          dataType: 'DATE',
          nullCount: 15,
          totalCount: 2000,
          uniqueCount: 200,
          completeness: 99.25,
          uniqueness: 10.0,
          description: 'Product launch date',
          category: 'Temporal',
          qualityScore: 94,
          suggestions: ['Validate future dates', 'Track product lifecycle'],
          sampleValues: Array.from({ length: 200 }, (_, i) => `2023-${(i % 12) + 1}-${((i % 28) + 1)}`)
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

  // Filter columns based on search and category
  const filteredColumns = useMemo(() => {
    return activeDataset.columns.filter(column => {
      const matchesSearch = column.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          column.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || column.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [activeDataset, searchTerm, selectedCategory]);

  // Get unique categories
  const categories = useMemo(() => {
    const uniqueCategories = [...new Set(activeDataset.columns.map(col => col.category))];
    return uniqueCategories;
  }, [activeDataset]);

  // Data type distribution for charts
  const dataTypeDistribution = useMemo(() => {
    const typeCount = {};
    activeDataset.columns.forEach(col => {
      typeCount[col.type] = (typeCount[col.type] || 0) + 1;
    });
    
    return Object.entries(typeCount).map(([type, count]) => ({
      type: type.charAt(0).toUpperCase() + type.slice(1),
      count,
      percentage: Math.round((count / activeDataset.columns.length) * 100)
    }));
  }, [activeDataset]);

  // Category distribution for charts
  const categoryDistribution = useMemo(() => {
    const categoryCount = {};
    activeDataset.columns.forEach(col => {
      categoryCount[col.category] = (categoryCount[col.category] || 0) + 1;
    });
    
    return Object.entries(categoryCount).map(([category, count]) => ({
      category,
      count,
      color: getCategoryColor(category)
    }));
  }, [activeDataset]);

  // Value distribution for selected column
  const getValueDistribution = (columnName) => {
    const column = activeDataset.columns.find(col => col.name === columnName);
    if (!column) return [];
    
    if (column.type === 'number') {
      return [
        { range: '0-100', count: 3200, percentage: 21.3, color: '#0078d4' },
        { range: '100-500', count: 6850, percentage: 45.7, color: '#107c10' },
        { range: '500-1000', count: 2850, percentage: 19.0, color: '#ffaa44' },
        { range: '1000-2000', count: 1500, percentage: 10.0, color: '#d83b01' },
        { range: '2000+', count: 600, percentage: 4.0, color: '#b4009e' }
      ];
    } else if (column.type === 'string' && column.category === 'Geographical') {
      return [
        { range: 'North', count: 4200, percentage: 28.0, color: '#0078d4' },
        { range: 'South', count: 3900, percentage: 26.0, color: '#107c10' },
        { range: 'East', count: 3450, percentage: 23.0, color: '#ffaa44' },
        { range: 'West', count: 3450, percentage: 23.0, color: '#d83b01' }
      ];
    }
    
    return [];
  };

  const selectedColumnData = activeDataset.columns.find(col => col.name === selectedColumn);
  const valueDistribution = getValueDistribution(selectedColumn);

  // Helper function for category colors
  function getCategoryColor(category) {
    const colors = {
      'Identifier': '#0078d4',
      'Temporal': '#107c10',
      'Financial': '#d83b01',
      'Geographical': '#ffaa44',
      'Demographic': '#b4009e',
      'Contact': '#008575',
      'Classification': '#e3008c'
    };
    return colors[category] || '#605e5c';
  }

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
          backgroundColor: '#0078d4',
          borderColor: '#106ebe',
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
    <div className="data-structure-tab-powerbi">
      {/* Enhanced Header */}
      <div className="powerbi-header">
        <div className="header-content">
          <div className="title-section">
            <h1>Data Structure & Schema Analysis</h1>
            <div className="dataset-info">
              <span className="info-item">📊 {activeDataset.columns.length} columns</span>
              <span className="info-item">🗂️ {activeDataset.rows.toLocaleString()} records</span>
              <span className="info-item">⭐ {activeDataset.name}</span>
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
      </div>

      {/* Main Content */}
      <div className="main-content-powerbi">
        {/* Left Column - Navigation & Overview */}
        <div className="charts-column">
          {/* Search and Filter */}
          <div className="chart-card-powerbi">
            <div className="chart-header">
              <h3>Column Explorer</h3>
            </div>
            <div className="search-filter-section">
              <div className="search-box">
                <input
                  type="text"
                  placeholder="Search columns..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
                <span className="search-icon">🔍</span>
              </div>
              <div className="category-filter">
                <label>Filter by Category</label>
                <select 
                  value={selectedCategory} 
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="category-select"
                >
                  <option value="all">All Categories</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Columns List */}
          <div className="chart-card-powerbi">
            <div className="card-header-compact">
              <h3>Dataset Columns</h3>
              <span className="operations-count">{filteredColumns.length} columns</span>
            </div>
            <div className="operations-list-compact">
              {filteredColumns.map((column) => (
                <div 
                  key={column.name}
                  className={`operation-item ${selectedColumn === column.name ? 'active' : ''}`}
                  onClick={() => setSelectedColumn(column.name)}
                >
                  <div className="operation-main">
                    <div className="operation-header">
                      <span className="operation-type">{column.name}</span>
                      <span className="operation-date">{column.dataType}</span>
                    </div>
                    <div className="operation-details">
                      <div className="quality-indicator">
                        <div 
                          className="quality-dot" 
                          style={{ 
                            backgroundColor: column.qualityScore >= 95 ? '#107c10' : 
                                           column.qualityScore >= 90 ? '#ffaa44' : '#e81123' 
                          }}
                        ></div>
                        <span className="quality-value">{column.qualityScore}%</span>
                      </div>
                      <div className="operation-meta">
                        <span className="records">{column.category}</span>
                        <span className="duration">{column.completeness}% complete</span>
                      </div>
                    </div>
                  </div>
                  <div className={`status-indicator ${column.qualityScore >= 90 ? 'success' : 'warning'}`}>
                    {column.qualityScore >= 90 ? '✓' : '⚠'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Data Type Distribution */}
          <div className="chart-card-powerbi">
            <div className="chart-header">
              <h3>Data Type Distribution</h3>
            </div>
            <div className="chart-container-powerbi">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={dataTypeDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="count"
                  >
                    {dataTypeDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={getCategoryColor(entry.type)} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36}
                    formatter={(value) => <span style={{ fontSize: '11px' }}>{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Column - Detailed Analysis */}
        <div className="sidebar-powerbi">
          {/* Selected Column Header */}
          <div className="data-table-card">
            <div className="card-header-compact">
              <h3>{selectedColumn} - Column Analysis</h3>
              <div className="table-actions">
                <button className="export-btn">Export</button>
              </div>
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

          {/* Column Details */}
          <div className="data-table-card">
            <div className="card-header-compact">
              <h3>Basic Information</h3>
            </div>
            <div className="table-container">
              <table className="powerbi-table compact">
                <tbody>
                  <tr>
                    <td className="region-cell">Data Type</td>
                    <td>{selectedColumnData?.dataType}</td>
                  </tr>
                  <tr>
                    <td className="region-cell">Category</td>
                    <td>{selectedColumnData?.category}</td>
                  </tr>
                  <tr>
                    <td className="region-cell">Total Values</td>
                    <td>{selectedColumnData?.totalCount?.toLocaleString()}</td>
                  </tr>
                  <tr>
                    <td className="region-cell">Unique Values</td>
                    <td>{selectedColumnData?.uniqueCount?.toLocaleString()}</td>
                  </tr>
                  <tr>
                    <td className="region-cell">Null Values</td>
                    <td>{selectedColumnData?.nullCount} ({(selectedColumnData?.nullCount / selectedColumnData?.totalCount * 100).toFixed(2)}%)</td>
                  </tr>
                  {selectedColumnData?.pattern && (
                    <tr>
                      <td className="region-cell">Pattern</td>
                      <td className="pattern">{selectedColumnData.pattern}</td>
                    </tr>
                  )}
                  {selectedColumnData?.minValue && (
                    <tr>
                      <td className="region-cell">Min Value</td>
                      <td>{selectedColumnData.minValue}</td>
                    </tr>
                  )}
                  {selectedColumnData?.maxValue && (
                    <tr>
                      <td className="region-cell">Max Value</td>
                      <td>{selectedColumnData.maxValue}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Category Distribution */}
          <div className="chart-card-powerbi">
            <div className="chart-header">
              <h3>Category Distribution</h3>
            </div>
            <div className="chart-container-enhanced">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={categoryDistribution}>
                  <XAxis dataKey="category" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {categoryDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Value Distribution */}
          {valueDistribution.length > 0 && (
            <div className="chart-card-powerbi">
              <div className="chart-header">
                <h3>Value Distribution</h3>
              </div>
              <div className="chart-container-powerbi">
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={valueDistribution} layout="vertical">
                    <XAxis type="number" domain={[0, 100]} />
                    <YAxis 
                      type="category" 
                      dataKey="range" 
                      width={80}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip 
                      formatter={(value) => [`${value}%`, 'Percentage']}
                      labelFormatter={(label) => `Range: ${label}`}
                    />
                    <Bar dataKey="percentage" radius={[0, 4, 4, 0]}>
                      {valueDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Histogram for Numeric Columns */}
          {selectedColumnData?.type === 'number' && selectedColumnData.sampleValues && (
            <div className="chart-card-powerbi">
              <div className="chart-header">
                <h3>Value Distribution Histogram</h3>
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

    </div>
  );
};

export default DataStructureTab;