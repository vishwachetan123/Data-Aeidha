import React, { useState, useEffect, useRef } from 'react';
import * as Plotly from 'plotly.js-dist-min';
import './DynamicChartBuild.css';

const CHART_TYPES = [
  { value: 'bar', label: 'Bar Chart' },
  { value: 'line', label: 'Line Chart' },
  { value: 'area', label: 'Area Chart' },
  { value: 'pie', label: 'Pie Chart' },
  { value: 'scatter', label: 'Scatter Plot' },
  { value: 'histogram', label: 'Histogram' }
];

// Color scheme matching predefined KPIs: success, failure, duration, warning
const COLORS = ['#2ecc71', '#e74c3c', '#3498db', '#f1c40f', '#9b59b6', '#1abc9c', '#e67e22'];

const DynamicChartBuilder = ({ jobRuns = [], onChartCreated }) => {
  const [chartType, setChartType] = useState('bar');
  const [xAxis, setXAxis] = useState('');
  const [yAxis, setYAxis] = useState('');
  const [data, setData] = useState([]);
  const [charts, setCharts] = useState([]);
  const chartRefs = useRef({});

  const addChart = () => {
    if (!xAxis || !yAxis || !data.length) return;
    
    const newChart = {
      id: Date.now(),
      chartType,
      xAxis,
      yAxis,
      title: `${chartType.charAt(0).toUpperCase() + chartType.slice(1)} Chart: ${xAxis} vs ${yAxis}`
    };
    setCharts(prev => [...prev, newChart]);
  };

  const removeChart = (chartId) => {
    setCharts(prev => prev.filter(chart => chart.id !== chartId));
    delete chartRefs.current[chartId];
  };

  const saveChart = (chart) => {
    if (onChartCreated) {
      onChartCreated({
        x_axis: chart.xAxis,
        y_axis: chart.yAxis,
        type: chart.chartType,
        title: chart.title,
        data
      });
    }
    console.log('Chart saved:', chart);
  };

  useEffect(() => {
    const sampleData = [
      { date: '2024-01-01', orders: 150, revenue: 4500, category: 'Electronics' },
      { date: '2024-01-02', orders: 180, revenue: 5400, category: 'Fashion' },
      { date: '2024-01-03', orders: 160, revenue: 4800, category: 'Home' },
      { date: '2024-01-04', orders: 200, revenue: 6000, category: 'Electronics' },
      { date: '2024-01-05', orders: 220, revenue: 7200, category: 'Books' },
      { date: '2024-01-06', orders: 190, revenue: 5700, category: 'Fashion' },
      { date: '2024-01-07', orders: 175, revenue: 5250, category: 'Home' },
      { date: '2024-01-08', orders: 210, revenue: 6300, category: 'Electronics' }
    ];
    setData(jobRuns.length > 0 ? jobRuns : sampleData);
  }, [jobRuns]);

  useEffect(() => {
    if (data.length > 0) {
      const columns = Object.keys(data[0]);
      setXAxis(columns[0]);
      setYAxis(columns[1]);
    }
  }, [data]);

  useEffect(() => {
    // Render all charts when charts array changes
    charts.forEach(chart => {
      const containerRef = chartRefs.current[chart.id];
      if (containerRef) {
        renderChart(containerRef, chart);
      }
    });
  }, [charts, data]);

  const renderChart = (containerRef, chartConfig) => {
    if (!containerRef || !data.length || !chartConfig) return;

    try {
      let trace = {
        name: chartConfig.title,
        marker: {
          color: chartConfig.chartType === 'pie' ? COLORS : COLORS[0],
          line: {
            color: '#fff',
            width: 1
          }
        }
      };

      if (chartConfig.chartType === 'pie') {
        // For pie charts, group by category and sum values
        const groupedData = data.reduce((acc, item) => {
          const category = item[chartConfig.xAxis];
          const value = Number(item[chartConfig.yAxis]) || 0;
          
          if (category) {
            acc[category] = (acc[category] || 0) + value;
          }
          return acc;
        }, {});

        trace = {
          type: 'pie',
          labels: Object.keys(groupedData),
          values: Object.values(groupedData),
          textinfo: 'label+percent',
          textposition: 'outside',
          marker: {
            colors: COLORS
          }
        };
      } else if (chartConfig.chartType === 'histogram') {
        trace = {
          type: 'histogram',
          x: data.map(d => Number(d[chartConfig.yAxis]) || 0),
          marker: {
            color: COLORS[0]
          }
        };
      } else {
        // For other chart types
        const xValues = data.map(d => d[chartConfig.xAxis]);
        const yValues = data.map(d => Number(d[chartConfig.yAxis]) || 0);

        switch (chartConfig.chartType) {
          case 'bar':
            trace = {
              type: 'bar',
              x: xValues,
              y: yValues,
              marker: {
                color: COLORS[0]
              }
            };
            break;

          case 'line':
            trace = {
              type: 'scatter',
              mode: 'lines+markers',
              x: xValues,
              y: yValues,
              line: {
                color: COLORS[0],
                width: 2
              },
              marker: {
                color: COLORS[0],
                size: 8,
                line: {
                  color: '#fff',
                  width: 1
                }
              }
            };
            break;

          case 'area':
            trace = {
              type: 'scatter',
              mode: 'lines',
              x: xValues,
              y: yValues,
              fill: 'tozeroy',
              line: {
                color: COLORS[0],
                width: 2
              },
              fillcolor: COLORS[0] + '40'
            };
            break;

          case 'scatter':
            trace = {
              type: 'scatter',
              mode: 'markers',
              x: xValues,
              y: yValues,
              marker: {
                color: COLORS[0],
                size: 10,
                line: {
                  color: '#fff',
                  width: 1
                }
              }
            };
            break;

          default:
            trace = {
              type: 'bar',
              x: xValues,
              y: yValues,
              marker: {
                color: COLORS[0]
              }
            };
        }
      }

      const layout = {
        width: 360,
        height: 300,
        title: {
          text: chartConfig.title,
          font: { size: 13, color: '#374151' },
          x: 0.5,
          xanchor: 'center'
        },
        margin: { t: 45, b: 35, l: 45, r: 30 },
        paper_bgcolor: '#FFFFFF',
        plot_bgcolor: '#FAFAFA',
        font: { family: 'Inter, sans-serif', size: 11 },
        showlegend: false
      };

      // Chart type specific layout adjustments
      if (chartConfig.chartType === 'pie') {
        layout.showlegend = false;
        layout.margin = { t: 30, b: 20, l: 20, r: 20 };
      } else if (chartConfig.chartType === 'histogram') {
        layout.xaxis = {
          title: { text: chartConfig.yAxis, font: { size: 10 } },
          gridcolor: '#E5E7EB'
        };
        layout.yaxis = {
          title: { text: 'Count', font: { size: 10 } },
          gridcolor: '#E5E7EB'
        };
      } else {
        layout.xaxis = {
          title: { text: chartConfig.xAxis, font: { size: 10 } },
          gridcolor: '#E5E7EB'
        };
        layout.yaxis = {
          title: { text: chartConfig.yAxis, font: { size: 10 } },
          gridcolor: '#E5E7EB'
        };
      }

      Plotly.newPlot(containerRef, [trace], layout, {
        displayModeBar: false,
        responsive: true
      });
    } catch (error) {
      console.error('Error rendering chart:', error);
    }
  };

  return (
    <div className="chart-panel">
      <div className="panel-header">
        <h2>Data Visualization</h2>
        <div className="controls">
          <select value={xAxis} onChange={(e) => setXAxis(e.target.value)} disabled={!data.length}>
            {data.length > 0 && Object.keys(data[0]).map((col) => (
              <option key={col} value={col}>{col}</option>
            ))}
          </select>
          <select value={yAxis} onChange={(e) => setYAxis(e.target.value)} disabled={!data.length}>
            {data.length > 0 && Object.keys(data[0])
              .filter(col => !['job_id', 'job_name'].includes(col))
              .map((col) => (
                <option key={col} value={col}>{col}</option>
              ))}
          </select>
          <select value={chartType} onChange={(e) => setChartType(e.target.value)}>
            {CHART_TYPES.map(type => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>
          <button className="btn-purple" onClick={addChart} disabled={!data.length}>
            {data.length > 0 ? 'Add Chart' : 'No Data Available'}
          </button>
        </div>
      </div>

      <div className="charts-grid">
        {charts.length > 0 ? (
          charts.map((chart) => (
            <div key={chart.id} className="chart-container">
              <div className="chart-header">
                <h3>{chart.title}</h3>
                <button 
                  className="btn-close"
                  onClick={() => removeChart(chart.id)}
                  title="Remove Chart"
                >
                  ×
                </button>
              </div>
              <div className="chart-space" ref={(ref) => chartRefs.current[chart.id] = ref} />
              <div className="chart-footer">
                <div className="chart-controls">
                  <select value={xAxis} onChange={(e) => setXAxis(e.target.value)} disabled={!data.length}>
                    {data.length > 0 && Object.keys(data[0]).map((col) => (
                      <option key={col} value={col}>{col}</option>
                    ))}
                  </select>
                  <select value={yAxis} onChange={(e) => setYAxis(e.target.value)} disabled={!data.length}>
                    {data.length > 0 && Object.keys(data[0])
                      .filter(col => !['job_id', 'job_name'].includes(col))
                      .map((col) => (
                        <option key={col} value={col}>{col}</option>
                      ))}
                    </select>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="chart-container empty-state">
            <div className="chart-header">
              <h3>No Charts Created</h3>
            </div>
            <div className="chart-space">
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                height: '100%',
                flexDirection: 'column',
                color: '#666'
              }}>
                <p>Select X-axis, Y-axis, and chart type above, then click "Add Chart" to create your first visualization.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DynamicChartBuilder;