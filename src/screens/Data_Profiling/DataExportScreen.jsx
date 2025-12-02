import React, { useState, useMemo, useRef } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend, CartesianGrid, LineChart, Line
} from 'recharts';
import { Doughnut } from 'react-chartjs-2';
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
import './DataExportScreen.css';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, ChartJSTooltip, ChartJSLegend, ArcElement);

const DataExportScreen = () => {
  const [selectedDataset, setSelectedDataset] = useState('sales_data');
  const [activeTab, setActiveTab] = useState('export');
  const [selectedFormat, setSelectedFormat] = useState('csv');
  const [exportRange, setExportRange] = useState('all');
  const [includeMetadata, setIncludeMetadata] = useState(true);
  const [includeCompression, setIncludeCompression] = useState(true);
  const [includeHeaders, setIncludeHeaders] = useState(true);
  const [exportProgress, setExportProgress] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [selectedColumns, setSelectedColumns] = useState({});
  const [exportHistory, setExportHistory] = useState([]);
  const [settings, setSettings] = useState({
    defaultFormat: 'csv',
    autoCompress: 'always',
    includeMetadata: true,
    encryption: 'enabled',
    exportApproval: 'auto',
    sensitiveData: 'mask',
    emailConfirmation: true,
    notifyFailures: true,
    weeklyReport: false,
    retentionPeriod: '30',
    maxExportSize: '100',
    backupLocation: 'cloud'
  });

  // Extended dataset definitions with export capabilities
  const datasets = {
    sales_data: {
      name: 'Sales Data',
      rows: 15000,
      description: 'Transactional sales data with customer and product information',
      lastExported: '2024-01-14 16:45',
      exportSize: '45.2 MB',
      columns: [
        {
          name: 'CustomerID',
          type: 'string',
          dataType: 'VARCHAR(50)',
          exportable: true,
          sensitive: false,
          sampleValues: Array.from({ length: 5000 }, (_, i) => `C${i + 1}`)
        },
        {
          name: 'OrderDate',
          type: 'date',
          dataType: 'DATE',
          exportable: true,
          sensitive: false,
          sampleValues: Array.from({ length: 365 }, (_, i) => `2024-01-${(i % 28) + 1}`)
        },
        {
          name: 'ProductID',
          type: 'string',
          dataType: 'VARCHAR(20)',
          exportable: true,
          sensitive: false,
          sampleValues: Array.from({ length: 800 }, (_, i) => `P${i + 1}`)
        },
        {
          name: 'SalesAmount',
          type: 'number',
          dataType: 'DECIMAL(10,2)',
          exportable: true,
          sensitive: true,
          sampleValues: [1200, 850, 670, 1450, 2300, 890, 560, 3200, 780, 1100, 920, 1300, 680, 2100]
        },
        {
          name: 'Region',
          type: 'string',
          dataType: 'VARCHAR(20)',
          exportable: true,
          sensitive: false,
          sampleValues: ['North', 'South', 'East', 'West']
        },
        {
          name: 'CustomerAge',
          type: 'number',
          dataType: 'INTEGER',
          exportable: false,
          sensitive: true,
          sampleValues: [25, 32, 45, 28, 55, 38, 29, 42, 35, 31, 27, 33, 40, 36]
        }
      ],
      exportHistory: [
        { id: 1, date: '2024-01-14 16:45', format: 'CSV', rows: 15000, size: '45.2 MB', status: 'completed' },
        { id: 2, date: '2024-01-13 14:20', format: 'JSON', rows: 12000, size: '38.1 MB', status: 'completed' },
        { id: 3, date: '2024-01-12 11:15', format: 'Excel', rows: 15000, size: '52.7 MB', status: 'completed' },
        { id: 4, date: '2024-01-11 09:30', format: 'CSV', rows: 8000, size: '24.8 MB', status: 'failed' }
      ]
    },
    customer_data: {
      name: 'Customer Data',
      rows: 12000,
      description: 'Customer master data with contact information',
      lastExported: '2024-01-14 15:30',
      exportSize: '32.8 MB',
      columns: [
        {
          name: 'CustomerID',
          type: 'string',
          dataType: 'VARCHAR(50)',
          exportable: true,
          sensitive: false,
          sampleValues: Array.from({ length: 4800 }, (_, i) => `CU${i + 1}`)
        },
        {
          name: 'SignupDate',
          type: 'date',
          dataType: 'DATE',
          exportable: true,
          sensitive: false,
          sampleValues: Array.from({ length: 365 }, (_, i) => `2024-02-${(i % 28) + 1}`)
        },
        {
          name: 'Email',
          type: 'string',
          dataType: 'VARCHAR(100)',
          exportable: false,
          sensitive: true,
          sampleValues: Array.from({ length: 4800 }, (_, i) => `user${i + 1}@ex.com`)
        },
        {
          name: 'Phone',
          type: 'string',
          dataType: 'VARCHAR(20)',
          exportable: false,
          sensitive: true,
          sampleValues: Array.from({ length: 3000 }, (_, i) => `+1-555-${1000 + i}`)
        },
        {
          name: 'CustomerAge',
          type: 'number',
          dataType: 'INTEGER',
          exportable: false,
          sensitive: true,
          sampleValues: [22, 31, 45, 27, 39, 48, 50, 36, 26, 29, 34, 41]
        }
      ],
      exportHistory: [
        { id: 5, date: '2024-01-14 15:30', format: 'CSV', rows: 8500, size: '32.8 MB', status: 'completed' },
        { id: 6, date: '2024-01-13 13:45', format: 'JSON', rows: 12000, size: '41.2 MB', status: 'completed' },
        { id: 7, date: '2024-01-12 10:20', format: 'Excel', rows: 12000, size: '46.5 MB', status: 'completed' }
      ]
    },
    product_data: {
      name: 'Product Data',
      rows: 2000,
      description: 'Product catalog and pricing information',
      lastExported: '2024-01-14 14:15',
      exportSize: '8.7 MB',
      columns: [
        {
          name: 'ProductID',
          type: 'string',
          dataType: 'VARCHAR(20)',
          exportable: true,
          sensitive: false,
          sampleValues: Array.from({ length: 900 }, (_, i) => `PR${i + 1}`)
        },
        {
          name: 'Category',
          type: 'string',
          dataType: 'VARCHAR(50)',
          exportable: true,
          sensitive: false,
          sampleValues: ['Electronics', 'Home', 'Toys', 'Books']
        },
        {
          name: 'Price',
          type: 'number',
          dataType: 'DECIMAL(10,2)',
          exportable: true,
          sensitive: true,
          sampleValues: [99, 150, 249, 399, 29, 49, 12, 8, 5, 229, 499]
        },
        {
          name: 'LaunchDate',
          type: 'date',
          dataType: 'DATE',
          exportable: true,
          sensitive: false,
          sampleValues: Array.from({ length: 200 }, (_, i) => `2023-${(i % 12) + 1}-${((i % 28) + 1)}`)
        }
      ],
      exportHistory: [
        { id: 8, date: '2024-01-14 14:15', format: 'CSV', rows: 2000, size: '8.7 MB', status: 'completed' },
        { id: 9, date: '2024-01-13 12:30', format: 'JSON', rows: 2000, size: '9.2 MB', status: 'completed' },
        { id: 10, date: '2024-01-12 09:45', format: 'Excel', rows: 2000, size: '11.4 MB', status: 'completed' }
      ]
    }
  };

  const activeDataset = datasets[selectedDataset];

  // Initialize selected columns
  React.useEffect(() => {
    const initialSelection = {};
    activeDataset.columns.forEach(col => {
      initialSelection[col.name] = col.exportable;
    });
    setSelectedColumns(initialSelection);
  }, [activeDataset]);

  // Export statistics
  const exportStats = useMemo(() => {
    const history = [...activeDataset.exportHistory, ...exportHistory];
    const totalExports = history.length;
    const successfulExports = history.filter(exp => exp.status === 'completed').length;
    const totalRowsExported = history.reduce((sum, exp) => sum + exp.rows, 0);
    const avgExportSize = history.reduce((sum, exp) => {
      const size = parseFloat(exp.size);
      return sum + (isNaN(size) ? 0 : size);
    }, 0) / totalExports;
    
    return {
      totalExports,
      successRate: totalExports > 0 ? Math.round((successfulExports / totalExports) * 100) : 0,
      totalRowsExported,
      avgExportSize: Math.round(avgExportSize * 10) / 10
    };
  }, [activeDataset, exportHistory]);

  // Format distribution
  const formatDistribution = useMemo(() => {
    const history = [...activeDataset.exportHistory, ...exportHistory];
    const formats = {};
    history.forEach(exp => {
      formats[exp.format] = (formats[exp.format] || 0) + 1;
    });
    
    return Object.entries(formats).map(([format, count]) => ({
      format,
      count,
      color: format === 'CSV' ? '#1890ff' : format === 'JSON' ? '#52c41a' : '#faad14'
    }));
  }, [activeDataset, exportHistory]);

  // Export trends
  const exportTrends = useMemo(() => {
    const history = [...activeDataset.exportHistory, ...exportHistory];
    const trends = [];
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date.toISOString().split('T')[0];
    });
    
    last7Days.forEach(date => {
      const dayExports = history.filter(exp => exp.date.startsWith(date));
      trends.push({
        date,
        exports: dayExports.length,
        rows: dayExports.reduce((sum, exp) => sum + exp.rows, 0),
        size: dayExports.reduce((sum, exp) => {
          const size = parseFloat(exp.size);
          return sum + (isNaN(size) ? 0 : size);
        }, 0)
      });
    });
    
    return trends;
  }, [activeDataset, exportHistory]);

  // Exportable columns
  const exportableColumns = useMemo(() => {
    return activeDataset.columns.filter(col => col.exportable);
  }, [activeDataset]);

  const sensitiveColumns = useMemo(() => {
    return activeDataset.columns.filter(col => col.sensitive);
  }, [activeDataset]);

  // Column selection handlers
  const handleSelectAll = () => {
    const newSelection = {};
    activeDataset.columns.forEach(col => {
      newSelection[col.name] = col.exportable;
    });
    setSelectedColumns(newSelection);
  };

  const handleDeselectAll = () => {
    const newSelection = {};
    activeDataset.columns.forEach(col => {
      newSelection[col.name] = false;
    });
    setSelectedColumns(newSelection);
  };

  const handleColumnToggle = (columnName) => {
    setSelectedColumns(prev => ({
      ...prev,
      [columnName]: !prev[columnName]
    }));
  };

  // Export process simulation
  const simulateExport = () => {
    const selectedCount = Object.values(selectedColumns).filter(Boolean).length;
    const totalRows = activeDataset.rows;
    const estimatedSize = calculateEstimatedSize(selectedCount, totalRows);
    
    return new Promise((resolve) => {
      setIsExporting(true);
      setExportProgress(0);
      
      const interval = setInterval(() => {
        setExportProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            
            // Create export record
            const newExport = {
              id: Date.now(),
              date: new Date().toISOString().replace('T', ' ').substring(0, 16),
              format: selectedFormat.toUpperCase(),
              rows: totalRows,
              size: estimatedSize,
              status: 'completed'
            };
            
            setExportHistory(prev => [newExport, ...prev]);
            setIsExporting(false);
            resolve(newExport);
            return 100;
          }
          return prev + Math.random() * 15;
        });
      }, 300);
    });
  };

  const calculateEstimatedSize = (columnCount, rowCount) => {
    const baseSize = (columnCount * rowCount * 0.01) / 1024; // MB
    const formatMultiplier = selectedFormat === 'excel' ? 1.2 : selectedFormat === 'json' ? 1.1 : 1;
    const compressed = includeCompression ? 0.6 : 1;
    return (baseSize * formatMultiplier * compressed).toFixed(1) + ' MB';
  };

  const handleExport = async () => {
    try {
      const result = await simulateExport();
      alert(`Export completed successfully!\nFormat: ${result.format}\nRows: ${result.rows.toLocaleString()}\nSize: ${result.size}`);
    } catch (error) {
      alert('Export failed. Please try again.');
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  // Download handler
  const handleDownload = (exportItem) => {
    alert(`Downloading ${exportItem.format} file (${exportItem.size})...\nThis would trigger actual file download in a real application.`);
  };

  // Retry handler
  const handleRetry = (exportItem) => {
    setSelectedFormat(exportItem.format.toLowerCase());
    setExportRange('all');
    setActiveTab('export');
    alert(`Configured for ${exportItem.format} export. Click "Export Data" to proceed.`);
  };

  // Settings handlers
  const handleSettingChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSaveSettings = () => {
    localStorage.setItem('exportSettings', JSON.stringify(settings));
    alert('Settings saved successfully!');
  };

  const handleResetSettings = () => {
    const defaultSettings = {
      defaultFormat: 'csv',
      autoCompress: 'always',
      includeMetadata: true,
      encryption: 'enabled',
      exportApproval: 'auto',
      sensitiveData: 'mask',
      emailConfirmation: true,
      notifyFailures: true,
      weeklyReport: false,
      retentionPeriod: '30',
      maxExportSize: '100',
      backupLocation: 'cloud'
    };
    setSettings(defaultSettings);
    alert('Settings reset to defaults!');
  };

  // Export configuration options
  const exportOptions = {
    csv: { name: 'CSV', icon: '📄', description: 'Comma-separated values' },
    json: { name: 'JSON', icon: '🔷', description: 'JavaScript Object Notation' },
    excel: { name: 'Excel', icon: '📊', description: 'Microsoft Excel format' },
    xml: { name: 'XML', icon: '📋', description: 'eXtensible Markup Language' }
  };

  const rangeOptions = {
    all: { name: 'All Data', description: 'Export complete dataset' },
    last30: { name: 'Last 30 Days', description: 'Recent data only' },
    custom: { name: 'Custom Range', description: 'Select specific date range' }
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
                <span className="tooltip-value">{entry.value}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  const combinedHistory = [...activeDataset.exportHistory, ...exportHistory].sort((a, b) => 
    new Date(b.date) - new Date(a.date)
  );

  return (
    <div className="data-export-screen">
      {/* Header */}
      <div className="powerbi-header">
        <div className="header-content">
          <div className="title-section">
            <h1>Data Export & Download</h1>
            <div className="dataset-info">
              <span className="info-item">📊 {activeDataset.rows.toLocaleString()} records</span>
              <span className="info-item">📁 {exportableColumns.length} exportable columns</span>
              <span className="info-item">🕐 Last exported: {activeDataset.lastExported}</span>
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
            <div className="kpi-icon">📤</div>
            <div className="kpi-content">
              <div className="kpi-value">{exportStats.totalExports}</div>
              <div className="kpi-label">Total Exports</div>
              <div className="kpi-trend positive">+12%</div>
            </div>
          </div>
          <div className="kpi-card-powerbi">
            <div className="kpi-icon">✅</div>
            <div className="kpi-content">
              <div className="kpi-value">{exportStats.successRate}%</div>
              <div className="kpi-label">Success Rate</div>
            </div>
          </div>
          <div className="kpi-card-powerbi">
            <div className="kpi-icon">📈</div>
            <div className="kpi-content">
              <div className="kpi-value">{exportStats.totalRowsExported.toLocaleString()}</div>
              <div className="kpi-label">Rows Exported</div>
            </div>
          </div>
          <div className="kpi-card-powerbi">
            <div className="kpi-icon">💾</div>
            <div className="kpi-content">
              <div className="kpi-value">{exportStats.avgExportSize}MB</div>
              <div className="kpi-label">Avg Size</div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="tab-navigation">
        <button 
          className={`tab-btn ${activeTab === 'export' ? 'active' : ''}`}
          onClick={() => setActiveTab('export')}
        >
          Export Data
        </button>
        <button 
          className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          Export History
        </button>
        <button 
          className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          Export Settings
        </button>
      </div>

      {/* Main Content */}
      <div className="main-content-powerbi">
        {activeTab === 'export' && (
          <div className="export-content">
            {/* Left Column - Export Configuration */}
            <div className="charts-column">
              {/* Export Configuration */}
              <div className="chart-card-powerbi">
                <div className="chart-header">
                  <h3>Export Configuration</h3>
                </div>
                <div className="export-configuration">
                  {/* Format Selection */}
                  <div className="config-section">
                    <label className="config-label">Export Format</label>
                    <div className="format-grid">
                      {Object.entries(exportOptions).map(([key, option]) => (
                        <div 
                          key={key}
                          className={`format-option ${selectedFormat === key ? 'selected' : ''}`}
                          onClick={() => setSelectedFormat(key)}
                        >
                          <div className="format-icon">{option.icon}</div>
                          <div className="format-info">
                            <div className="format-name">{option.name}</div>
                            <div className="format-description">{option.description}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Data Range */}
                  <div className="config-section">
                    <label className="config-label">Data Range</label>
                    <div className="range-grid">
                      {Object.entries(rangeOptions).map(([key, option]) => (
                        <div 
                          key={key}
                          className={`range-option ${exportRange === key ? 'selected' : ''}`}
                          onClick={() => setExportRange(key)}
                        >
                          <div className="range-name">{option.name}</div>
                          <div className="range-description">{option.description}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Additional Options */}
                  <div className="config-section">
                    <label className="config-label">Export Options</label>
                    <div className="options-list">
                      <label className="option-checkbox">
                        <input 
                          type="checkbox" 
                          checked={includeMetadata}
                          onChange={(e) => setIncludeMetadata(e.target.checked)}
                        />
                        <span className="checkmark"></span>
                        Include data quality metadata
                      </label>
                      <label className="option-checkbox">
                        <input 
                          type="checkbox" 
                          checked={includeCompression}
                          onChange={(e) => setIncludeCompression(e.target.checked)}
                        />
                        <span className="checkmark"></span>
                        Compress export file
                      </label>
                      <label className="option-checkbox">
                        <input 
                          type="checkbox" 
                          checked={includeHeaders}
                          onChange={(e) => setIncludeHeaders(e.target.checked)}
                        />
                        <span className="checkmark"></span>
                        Include column headers
                      </label>
                    </div>
                  </div>

                  {/* Export Button */}
                  <div className="export-actions">
                    <button 
                      className={`export-button ${isExporting ? 'exporting' : ''}`}
                      onClick={handleExport}
                      disabled={isExporting}
                    >
                      {isExporting ? (
                        <>
                          <div className="export-spinner"></div>
                          Exporting... {exportProgress}%
                        </>
                      ) : (
                        <>
                          <span className="export-icon">📥</span>
                          Export Data
                        </>
                      )}
                    </button>
                    
                    {isExporting && (
                      <div className="export-progress">
                        <div className="progress-bar">
                          <div 
                            className="progress-fill"
                            style={{ width: `${exportProgress}%` }}
                          ></div>
                        </div>
                        <div className="progress-text">
                          Preparing {activeDataset.rows.toLocaleString()} records...
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Export Preview */}
              <div className="chart-card-powerbi">
                <div className="chart-header">
                  <h3>Export Preview</h3>
                </div>
                <div className="export-preview">
                  <div className="preview-header">
                    <span>Estimated Export Details</span>
                  </div>
                  <div className="preview-details">
                    <div className="preview-item">
                      <span className="preview-label">Format:</span>
                      <span className="preview-value">{exportOptions[selectedFormat].name}</span>
                    </div>
                    <div className="preview-item">
                      <span className="preview-label">Records:</span>
                      <span className="preview-value">{activeDataset.rows.toLocaleString()}</span>
                    </div>
                    <div className="preview-item">
                      <span className="preview-label">Selected Columns:</span>
                      <span className="preview-value">
                        {Object.values(selectedColumns).filter(Boolean).length} of {exportableColumns.length}
                      </span>
                    </div>
                    <div className="preview-item">
                      <span className="preview-label">Estimated Size:</span>
                      <span className="preview-value">
                        {calculateEstimatedSize(
                          Object.values(selectedColumns).filter(Boolean).length,
                          activeDataset.rows
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Column Selection */}
            <div className="sidebar-powerbi">
              {/* Column Selection */}
              <div className="data-table-card">
                <div className="card-header-compact">
                  <h3>Column Selection</h3>
                  <span className="selection-count">
                    {Object.values(selectedColumns).filter(Boolean).length} of {exportableColumns.length} columns
                  </span>
                </div>
                <div className="column-selection">
                  <div className="selection-actions">
                    <button className="selection-btn" onClick={handleSelectAll}>Select All</button>
                    <button className="selection-btn" onClick={handleDeselectAll}>Deselect All</button>
                  </div>
                  <div className="columns-list">
                    {activeDataset.columns.map((column) => (
                      <label key={column.name} className="column-checkbox">
                        <input 
                          type="checkbox" 
                          checked={selectedColumns[column.name] || false}
                          onChange={() => handleColumnToggle(column.name)}
                          disabled={!column.exportable}
                        />
                        <span className="checkmark"></span>
                        <div className="column-info">
                          <span className="column-name">{column.name}</span>
                          <span className="column-type">{column.dataType}</span>
                        </div>
                        {column.sensitive && (
                          <span className="sensitive-badge">Sensitive</span>
                        )}
                        {!column.exportable && (
                          <span className="restricted-badge">Restricted</span>
                        )}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sensitive Data Warning */}
              {sensitiveColumns.length > 0 && (
                <div className="data-table-card warning">
                  <div className="card-header-compact">
                    <h3>⚠️ Sensitive Data Alert</h3>
                  </div>
                  <div className="sensitive-warning">
                    <p>This dataset contains {sensitiveColumns.length} sensitive columns that cannot be exported:</p>
                    <ul className="sensitive-list">
                      {sensitiveColumns.map(column => (
                        <li key={column.name}>
                          <span className="sensitive-column">{column.name}</span>
                          <span className="sensitive-reason">Contains PII/confidential data</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="history-content">
            {/* Export History */}
            <div className="chart-card-powerbi">
              <div className="chart-header">
                <h3>Export History & Trends</h3>
              </div>
              <div className="chart-container-powerbi">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={exportTrends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Bar yAxisId="left" dataKey="exports" fill="#1890ff" name="Number of Exports" />
                    <Line yAxisId="right" type="monotone" dataKey="rows" stroke="#52c41a" strokeWidth={2} name="Rows Exported" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Export History Table */}
            <div className="data-table-card">
              <div className="card-header-compact">
                <h3>Recent Export History</h3>
              </div>
              <div className="table-container">
                <table className="powerbi-table">
                  <thead>
                    <tr>
                      <th>Date & Time</th>
                      <th>Format</th>
                      <th>Records</th>
                      <th>File Size</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {combinedHistory.map((exportItem) => (
                      <tr key={exportItem.id}>
                        <td>{exportItem.date}</td>
                        <td>
                          <span className={`format-badge format-${exportItem.format.toLowerCase()}`}>
                            {exportItem.format}
                          </span>
                        </td>
                        <td>{exportItem.rows.toLocaleString()}</td>
                        <td>{exportItem.size}</td>
                        <td>
                          <span className={`status-badge status-${exportItem.status}`}>
                            {exportItem.status}
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button 
                              className="action-btn download" 
                              title="Download"
                              onClick={() => handleDownload(exportItem)}
                              disabled={exportItem.status !== 'completed'}
                            >
                              📥
                            </button>
                            <button 
                              className="action-btn info" 
                              title="Details"
                              onClick={() => alert(`Export Details:\nDate: ${exportItem.date}\nFormat: ${exportItem.format}\nRows: ${exportItem.rows.toLocaleString()}\nSize: ${exportItem.size}\nStatus: ${exportItem.status}`)}
                            >
                              ℹ️
                            </button>
                            <button 
                              className="action-btn retry" 
                              title="Re-export"
                              onClick={() => handleRetry(exportItem)}
                            >
                              🔄
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Export Statistics */}
            <div className="chart-row">
              <div className="chart-card-small">
                <div className="chart-header">
                  <h3>Format Distribution</h3>
                </div>
                <div className="chart-container-enhanced">
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={formatDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="count"
                      >
                        {formatDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="chart-card-small">
                <div className="chart-header">
                  <h3>Export Performance</h3>
                </div>
                <div className="performance-stats">
                  <div className="performance-item">
                    <div className="performance-metric">
                      <div className="metric-value">{exportStats.successRate}%</div>
                      <div className="metric-label">Success Rate</div>
                    </div>
                  </div>
                  <div className="performance-item">
                    <div className="performance-metric">
                      <div className="metric-value">{exportStats.avgExportSize}MB</div>
                      <div className="metric-label">Average Size</div>
                    </div>
                  </div>
                  <div className="performance-item">
                    <div className="performance-metric">
                      <div className="metric-value">2.4s</div>
                      <div className="metric-label">Avg Export Time</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="settings-content">
            {/* Export Settings */}
            <div className="settings-grid">
              <div className="settings-card">
                <div className="settings-header">
                  <div className="settings-icon">⚙️</div>
                  <div className="settings-title">General Settings</div>
                </div>
                <div className="settings-content">
                  <div className="setting-item">
                    <label className="setting-label">Default Export Format</label>
                    <select 
                      className="setting-select" 
                      value={settings.defaultFormat}
                      onChange={(e) => handleSettingChange('defaultFormat', e.target.value)}
                    >
                      <option value="csv">CSV</option>
                      <option value="json">JSON</option>
                      <option value="excel">Excel</option>
                      <option value="xml">XML</option>
                    </select>
                  </div>
                  <div className="setting-item">
                    <label className="setting-label">Auto-compress Files</label>
                    <select 
                      className="setting-select" 
                      value={settings.autoCompress}
                      onChange={(e) => handleSettingChange('autoCompress', e.target.value)}
                    >
                      <option value="always">Always</option>
                      <option value="large">For files larger than 10MB</option>
                      <option value="never">Never</option>
                    </select>
                  </div>
                  <div className="setting-item">
                    <label className="setting-label">Include Metadata</label>
                    <select 
                      className="setting-select" 
                      value={settings.includeMetadata}
                      onChange={(e) => handleSettingChange('includeMetadata', e.target.value === 'true')}
                    >
                      <option value="true">Yes</option>
                      <option value="false">No</option>
                    </select>
                  </div>
                </div>
              </div>

                           <div className="settings-card">
                <div className="settings-header">
                  <div className="settings-icon">🔒</div>
                  <div className="settings-title">Security Settings</div>
                </div>
                <div className="settings-content">
                  <div className="setting-item">
                    <label className="setting-label">Data Encryption</label>
                    <select 
                      className="setting-select" 
                      value={settings.encryption}
                      onChange={(e) => handleSettingChange('encryption', e.target.value)}
                    >
                      <option value="enabled">Enabled</option>
                      <option value="disabled">Disabled</option>
                    </select>
                  </div>
                  <div className="setting-item">
                    <label className="setting-label">Export Approval</label>
                    <select 
                      className="setting-select" 
                      value={settings.exportApproval}
                      onChange={(e) => handleSettingChange('exportApproval', e.target.value)}
                    >
                      <option value="auto">Automatic</option>
                      <option value="manual">Manual Approval Required</option>
                    </select>
                  </div>
                  <div className="setting-item">
                    <label className="setting-label">Sensitive Data</label>
                    <select 
                      className="setting-select" 
                      value={settings.sensitiveData}
                      onChange={(e) => handleSettingChange('sensitiveData', e.target.value)}
                    >
                      <option value="mask">Mask Sensitive Fields</option>
                      <option value="exclude">Exclude Sensitive Fields</option>
                      <option value="require_approval">Require Additional Approval</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="settings-card">
                <div className="settings-header">
                  <div className="settings-icon">📧</div>
                  <div className="settings-title">Notification Settings</div>
                </div>
                <div className="settings-content">
                  <div className="setting-item">
                    <label className="setting-checkbox">
                      <input 
                        type="checkbox" 
                        checked={settings.emailConfirmation}
                        onChange={(e) => handleSettingChange('emailConfirmation', e.target.checked)}
                      />
                      <span className="checkmark"></span>
                      Send email confirmation on export completion
                    </label>
                  </div>
                  <div className="setting-item">
                    <label className="setting-checkbox">
                      <input 
                        type="checkbox" 
                        checked={settings.notifyFailures}
                        onChange={(e) => handleSettingChange('notifyFailures', e.target.checked)}
                      />
                      <span className="checkmark"></span>
                      Notify on export failures
                    </label>
                  </div>
                  <div className="setting-item">
                    <label className="setting-checkbox">
                      <input 
                        type="checkbox" 
                        checked={settings.weeklyReport}
                        onChange={(e) => handleSettingChange('weeklyReport', e.target.checked)}
                      />
                      <span className="checkmark"></span>
                      Send weekly export summary report
                    </label>
                  </div>
                </div>
              </div>

              <div className="settings-card">
                <div className="settings-header">
                  <div className="settings-icon">💾</div>
                  <div className="settings-title">Storage Settings</div>
                </div>
                <div className="settings-content">
                  <div className="setting-item">
                    <label className="setting-label">Retention Period (Days)</label>
                    <select 
                      className="setting-select" 
                      value={settings.retentionPeriod}
                      onChange={(e) => handleSettingChange('retentionPeriod', e.target.value)}
                    >
                      <option value="7">7 days</option>
                      <option value="30">30 days</option>
                      <option value="90">90 days</option>
                      <option value="365">1 year</option>
                    </select>
                  </div>
                  <div className="setting-item">
                    <label className="setting-label">Maximum Export Size</label>
                    <select 
                      className="setting-select" 
                      value={settings.maxExportSize}
                      onChange={(e) => handleSettingChange('maxExportSize', e.target.value)}
                    >
                      <option value="50">50 MB</option>
                      <option value="100">100 MB</option>
                      <option value="500">500 MB</option>
                      <option value="1000">1 GB</option>
                    </select>
                  </div>
                  <div className="setting-item">
                    <label className="setting-label">Backup Location</label>
                    <select 
                      className="setting-select" 
                      value={settings.backupLocation}
                      onChange={(e) => handleSettingChange('backupLocation', e.target.value)}
                    >
                      <option value="cloud">Cloud Storage</option>
                      <option value="local">Local Server</option>
                      <option value="both">Both Cloud and Local</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Settings Actions */}
            <div className="settings-actions">
              <button className="settings-btn save" onClick={handleSaveSettings}>
                💾 Save Settings
              </button>
              <button className="settings-btn reset" onClick={handleResetSettings}>
                🔄 Reset to Defaults
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DataExportScreen;