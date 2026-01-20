import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { motion, AnimatePresence } from 'framer-motion';
import { FiClock, FiCheckCircle, FiX, FiMenu, FiXCircle, FiRefreshCw } from 'react-icons/fi';
import { useAssessment } from '../../contexts/AssessmentContext';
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
  CartesianGrid as ReGrid,
  LineChart as ReLineChart,
  Line as ReLine,
  AreaChart as ReAreaChart,
  Area as ReArea,
  RadarChart as ReRadarChart,
  Radar as ReRadar,
  PolarGrid as RePolarGrid,
  PolarAngleAxis as RePolarAngleAxis,
  PolarRadiusAxis as RePolarRadiusAxis,
  ScatterChart as ReScatterChart,
  Scatter as ReScatter,
  ComposedChart as ReComposedChart
} from 'recharts';

import { Bar } from 'react-chartjs-2';
import { Gauge, gaugeClasses } from '@mui/x-charts/Gauge';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  RadialLinearScale,
  ArcElement,
  Filler,
} from 'chart.js';

import './overview.css';

// register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, LineElement, PointElement, RadialLinearScale, ArcElement, Filler);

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

const CircularGauge = ({ value, label }) => {
  return (
    <div className="gauge-item">
      <Gauge
        width={120}
        height={120}
        value={value}
        valueMin={0}
        valueMax={100}
        startAngle={-110}
        endAngle={110}
        text={({ value, valueMax }) => `${value}%`}
        sx={{
          [`& .${gaugeClasses.valueText}`]: {
            fontSize: '1.2rem',
            fontWeight: 'bold',
            fill: '#333',
          },
          [`& .${gaugeClasses.valueArc}`]: {
            fill: '#87CEEB',
          },
          [`& .${gaugeClasses.referenceArc}`]: {
            fill: '#e0e0e0',
          },
        }}
      />
      <div className="gauge-label">{label}</div>
    </div>
  );
};

// Advanced Histogram Chart Component
const AdvancedHistogram = ({ data, title, color }) => {
  const histogramData = useMemo(() => {
    if (!data || data.length === 0) return [];
    
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    const buckets = 12;
    const bucketSize = range / buckets;
    
    return Array.from({ length: buckets }, (_, i) => {
      const bucketMin = min + i * bucketSize;
      const bucketMax = bucketMin + bucketSize;
      const count = data.filter(v => v >= bucketMin && v < bucketMax).length;
      return {
        range: `${Math.round(bucketMin)}-${Math.round(bucketMax)}`,
        count,
        density: count / data.length
      };
    });
  }, [data]);

  return (
    <div className="advanced-histogram">
      <h4 className="chart-title">{title}</h4>
      <ReResponsive width="100%" height={300}>
        <ReAreaChart data={histogramData}>
          <defs>
            <linearGradient id={`gradient-${color}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.8}/>
              <stop offset="95%" stopColor={color} stopOpacity={0.1}/>
            </linearGradient>
          </defs>
          <ReGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <ReXAxis 
            dataKey="range" 
            tick={{ fontSize: 11 }}
            stroke="#64748b"
          />
          <ReYAxis 
            tick={{ fontSize: 11 }}
            stroke="#64748b"
          />
          <ReTooltip 
            contentStyle={{ 
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              fontSize: '12px'
            }}
          />
          <ReArea 
            type="monotone" 
            dataKey="density" 
            stroke={color}
            strokeWidth={2}
            fill={`url(#gradient-${color})`}
          />
        </ReAreaChart>
      </ReResponsive>
    </div>
  );
};

// Advanced Line Chart for Trends
const TrendLineChart = ({ data, title }) => {
  return (
    <div className="trend-line-chart">
      <h4 className="chart-title">{title}</h4>
      <ReResponsive width="100%" height={280}>
        <ReLineChart data={data}>
          <defs>
            <linearGradient id="line-gradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.8}/>
              <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.8}/>
            </linearGradient>
          </defs>
          <ReGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <ReXAxis 
            dataKey="time" 
            tick={{ fontSize: 11 }}
            stroke="#64748b"
          />
          <ReYAxis 
            tick={{ fontSize: 11 }}
            stroke="#64748b"
          />
          <ReTooltip 
            contentStyle={{ 
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              fontSize: '12px'
            }}
          />
          <ReLine 
            type="monotone" 
            dataKey="quality" 
            stroke="url(#line-gradient)"
            strokeWidth={3}
            dot={{ fill: '#3b82f6', r: 4 }}
            activeDot={{ r: 6 }}
          />
        </ReLineChart>
      </ReResponsive>
    </div>
  );
};

// Radar Chart for Comprehensive Metrics
const RadarChartComponent = ({ data, title }) => {
  return (
    <div className="radar-chart">
      <h4 className="chart-title">{title}</h4>
      <ReResponsive width="100%" height={300}>
        <ReRadarChart data={data}>
          <RePolarGrid 
            stroke="#e5e7eb"
            radialLines={true}
          />
          <RePolarAngleAxis 
            dataKey="metric" 
            tick={{ fontSize: 11 }}
            stroke="#64748b"
          />
          <RePolarRadiusAxis 
            angle={90} 
            domain={[0, 100]}
            tick={{ fontSize: 10 }}
            stroke="#64748b"
          />
          <ReRadar 
            name="Quality Score" 
            dataKey="score" 
            stroke="#8b5cf6" 
            fill="#8b5cf6" 
            fillOpacity={0.3}
            strokeWidth={2}
          />
          <ReTooltip 
            contentStyle={{ 
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              fontSize: '12px'
            }}
          />
        </ReRadarChart>
      </ReResponsive>
    </div>
  );
};

// Scatter Plot for Data Relationships
const ScatterPlotComponent = ({ data, title }) => {
  return (
    <div className="scatter-plot">
      <h4 className="chart-title">{title}</h4>
      <ReResponsive width="100%" height={300}>
        <ReScatterChart data={data}>
          <ReGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <ReXAxis 
            dataKey="x" 
            name="Completeness"
            tick={{ fontSize: 11 }}
            stroke="#64748b"
          />
          <ReYAxis 
            dataKey="y" 
            name="Uniqueness"
            tick={{ fontSize: 11 }}
            stroke="#64748b"
          />
          <ReTooltip 
            cursor={{ strokeDasharray: '3 3' }}
            contentStyle={{ 
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              fontSize: '12px'
            }}
          />
          <ReScatter 
            name="Columns" 
            data={data} 
            fill="#3b82f6"
            fillOpacity={0.6}
          />
        </ReScatterChart>
      </ReResponsive>
    </div>
  );
};

// Donut Chart for Percentage Breakdowns
const DonutChart = ({ data, title }) => {
  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];
  
  return (
    <div className="donut-chart">
      <h4 className="chart-title">{title}</h4>
      <ReResponsive width="100%" height={300}>
        <RePieChart>
          <RePie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={40}
            outerRadius={80}
            paddingAngle={2}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <ReCell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </RePie>
          <ReTooltip 
            contentStyle={{ 
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              fontSize: '12px'
            }}
          />
          <ReLegend 
            wrapperStyle={{ fontSize: '11px' }}
            iconType="circle"
          />
        </RePieChart>
      </ReResponsive>
    </div>
  );
};

// Heatmap Component
const HeatmapChart = ({ data, title }) => {
  const maxValue = Math.max(...data.flatMap(row => row.map(cell => cell.value)));
  
  return (
    <div className="heatmap-chart">
      <h4 className="chart-title">{title}</h4>
      <div className="heatmap-grid">
        {data.map((row, rowIndex) => (
          <div key={rowIndex} className="heatmap-row">
            {row.map((cell, colIndex) => (
              <div
                key={colIndex}
                className="heatmap-cell"
                style={{
                  backgroundColor: `rgba(59, 130, 246, ${cell.value / maxValue})`,
                  opacity: 0.8 + (cell.value / maxValue) * 0.2
                }}
                title={`${cell.label}: ${cell.value}`}
              >
                <span className="heatmap-value">{cell.value}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

// Waterfall Chart for Data Flow Analysis
const WaterfallChart = ({ data, title }) => {
  return (
    <div className="waterfall-chart">
      <h4 className="chart-title">{title}</h4>
      <ReResponsive width="100%" height={300}>
        <ReComposedChart data={data} layout="horizontal">
          <ReXAxis type="number" domain={[0, 'dataMax']} />
          <ReYAxis dataKey="name" type="category" />
          <ReTooltip />
          <ReBar dataKey="positive" stackId="a" fill="#10b981" />
          <ReBar dataKey="negative" stackId="a" fill="#ef4444" />
          <ReLine type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6' }} />
        </ReComposedChart>
      </ReResponsive>
    </div>
  );
};

// Bubble Chart for Multi-dimensional Analysis
const BubbleChart = ({ data, title }) => {
  return (
    <div className="bubble-chart">
      <h4 className="chart-title">{title}</h4>
      <ReResponsive width="100%" height={300}>
        <ReScatterChart data={data}>
          <ReGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <ReXAxis 
            dataKey="x" 
            name="Completeness"
            tick={{ fontSize: 11 }}
            stroke="#64748b"
          />
          <ReYAxis 
            dataKey="y" 
            name="Uniqueness"
            tick={{ fontSize: 11 }}
            stroke="#64748b"
          />
          <ReTooltip 
            cursor={{ strokeDasharray: '3 3' }}
            contentStyle={{ 
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              fontSize: '12px'
            }}
          />
          <ReScatter 
            name="Columns" 
            data={data} 
            fill="#8b5cf6"
            fillOpacity={0.6}
          />
        </ReScatterChart>
      </ReResponsive>
    </div>
  );
};

// Candlestick Chart for Data Quality Trends
const CandlestickChart = ({ data, title }) => {
  return (
    <div className="candlestick-chart">
      <h4 className="chart-title">{title}</h4>
      <ReResponsive width="100%" height={300}>
        <ReComposedChart data={data}>
          <ReGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <ReXAxis 
            dataKey="time" 
            tick={{ fontSize: 11 }}
            stroke="#64748b"
          />
          <ReYAxis 
            tick={{ fontSize: 11 }}
            stroke="#64748b"
          />
          <ReTooltip />
          <ReBar dataKey="low" fill="#ef4444" />
          <ReBar dataKey="high" fill="#10b981" />
          <ReLine type="monotone" dataKey="open" stroke="#f59e0b" strokeWidth={1} />
          <ReLine type="monotone" dataKey="close" stroke="#3b82f6" strokeWidth={2} />
        </ReComposedChart>
      </ReResponsive>
    </div>
  );
};

// Funnel Chart for Data Pipeline Analysis
const FunnelChart = ({ data, title }) => {
  return (
    <div className="funnel-chart">
      <h4 className="chart-title">{title}</h4>
      <ReResponsive width="100%" height={300}>
        <ReAreaChart data={data} layout="horizontal">
          <defs>
            <linearGradient id="funnel-gradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.8}/>
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.8}/>
            </linearGradient>
          </defs>
          <ReGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <ReXAxis type="number" />
          <ReYAxis dataKey="stage" type="category" />
          <ReTooltip />
          <ReArea 
            type="monotone" 
            dataKey="value" 
            stroke="url(#funnel-gradient)"
            strokeWidth={2}
            fill="url(#funnel-gradient)"
            fillOpacity={0.6}
          />
        </ReAreaChart>
      </ReResponsive>
    </div>
  );
};

export default function PowerBIDataQualityDashboard() {
  // Use global assessment context
  const { 
    state: assessmentState, 
    startAssessment, 
    updateAssessment, 
    completeAssessment, 
    cancelAssessment, 
    setIntervalForAssessment,
    toggleSidebar,
    setSidebarVisibility
  } = useAssessment();
  
  // UI state
  const [selectedDataset, setSelectedDataset] = useState('sales_data');
  const [timeRange, setTimeRange] = useState('30d');
  const [refreshKey, setRefreshKey] = useState(0); // used to re-generate simulated data
  
  // Use global assessment UI state
  const isAssessing = assessmentState.currentAssessment.isAssessing;
  const assessmentProgress = assessmentState.currentAssessment.progress;
  const assessmentType = assessmentState.currentAssessment.type;
  
  // Base metrics state with dataset and time range awareness
  const getInitialMetrics = (dataset = 'sales_data', timeRange = '30d') => {
    // Different base values for different datasets
    const datasetFactors = {
      sales_data: {
        completeness: 98.3,
        uniqueness: 6.5,
        correctness: 93.8,
        integrity: 98.3,
        consistency: 93.5,
        timeliness: 94.6
      },
      customer_data: {
        completeness: 95.7,
        uniqueness: 85.2,
        correctness: 97.3,
        integrity: 96.8,
        consistency: 95.4,
        timeliness: 98.2
      },
      product_data: {
        completeness: 99.1,
        uniqueness: 92.8,
        correctness: 98.5,
        integrity: 99.0,
        consistency: 97.8,
        timeliness: 95.3
      }
    };

    // Time range adjustments
    const timeFactors = {
      '7d': { min: 0.98, max: 1.02 },  // Less variation for shorter timeframes
      '30d': { min: 0.95, max: 1.05 }, // Standard variation
      '90d': { min: 0.90, max: 1.10 }  // More variation for longer timeframes
    };

    const factor = timeFactors[timeRange] || timeFactors['30d'];
    const randomFactor = () => factor.min + Math.random() * (factor.max - factor.min);

    const baseValues = datasetFactors[dataset] || datasetFactors.sales_data;
    
    const newMetrics = {
      completeness: Math.min(100, Math.round(baseValues.completeness * randomFactor() * 10) / 10),
      uniqueness: Math.min(100, Math.round(baseValues.uniqueness * randomFactor() * 10) / 10),
      correctness: Math.min(100, Math.round(baseValues.correctness * randomFactor() * 10) / 10),
      integrity: Math.min(100, Math.round(baseValues.integrity * randomFactor() * 10) / 10),
      consistency: Math.min(100, Math.round(baseValues.consistency * randomFactor() * 10) / 10),
      timeliness: Math.min(100, Math.round(baseValues.timeliness * randomFactor() * 10) / 10),
    };

    // Calculate overall as average of all metrics
    const metrics = Object.values(newMetrics);
    const overall = metrics.reduce((sum, val) => sum + val, 0) / metrics.length;

    return {
      ...newMetrics,
      overall: Math.round(overall * 10) / 10
    };
  };

  const [baseMetrics, setBaseMetrics] = useState(getInitialMetrics(selectedDataset, timeRange));
  const [dqMetrics, setDqMetrics] = useState({...getInitialMetrics(selectedDataset, timeRange)});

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

  // compute derived metrics from activeDataset and update DQ metrics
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
    
    // Update metrics when not in assessment mode
    if (!isAssessing) {
      const newMetrics = getInitialMetrics(selectedDataset, timeRange);
      setBaseMetrics(newMetrics);
      setDqMetrics(newMetrics);
    }
    
    return cols;
  }, [activeDataset, timeRange, isAssessing]);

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

  // Advanced Chart Data Generation
  const trendData = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => ({
      time: `Week ${i + 1}`,
      quality: Math.round((85 + Math.random() * 15) * 10) / 10
    }));
  }, [selectedDataset, refreshKey]);

  const radarData = useMemo(() => {
    return [
      { metric: 'Completeness', score: dqMetrics.completeness },
      { metric: 'Uniqueness', score: dqMetrics.uniqueness },
      { metric: 'Correctness', score: dqMetrics.correctness },
      { metric: 'Integrity', score: dqMetrics.integrity },
      { metric: 'Consistency', score: dqMetrics.consistency },
      { metric: 'Timeliness', score: dqMetrics.timeliness }
    ];
  }, [dqMetrics]);

  const scatterData = useMemo(() => {
    return computedColumns.map(col => ({
      x: col.completeness,
      y: col.uniqueness,
      name: col.name
    }));
  }, [computedColumns]);

  const donutData = useMemo(() => {
    const excellent = computedColumns.filter(c => c.completeness >= 98 && c.uniqueness >= 80).length;
    const good = computedColumns.filter(c => c.completeness >= 90 && c.completeness < 98).length;
    const fair = computedColumns.filter(c => c.completeness >= 80 && c.completeness < 90).length;
    const poor = computedColumns.filter(c => c.completeness < 80).length;
    
    return [
      { name: 'Excellent', value: excellent },
      { name: 'Good', value: good },
      { name: 'Fair', value: fair },
      { name: 'Poor', value: poor }
    ];
  }, [computedColumns]);

  const heatmapData = useMemo(() => {
    const metrics = ['Completeness', 'Uniqueness', 'Correctness', 'Integrity', 'Consistency'];
    const columns = computedColumns.slice(0, 5);
    
    return metrics.map((metric, rowIndex) => 
      columns.map((col, colIndex) => ({
        label: `${metric} - ${col.name}`,
        value: Math.round(Math.random() * 100)
      }))
    );
  }, [computedColumns, refreshKey]);

  // Waterfall Chart Data
  const waterfallData = useMemo(() => {
    return [
      { name: 'Initial Data', positive: 10000, negative: 0, total: 10000 },
      { name: 'Duplicates', positive: 0, negative: 1500, total: 8500 },
      { name: 'Missing Values', positive: 0, negative: 800, total: 7700 },
      { name: 'Corrections', positive: 0, negative: 300, total: 7400 },
      { name: 'Validations', positive: 0, negative: 200, total: 7200 },
      { name: 'Final Clean', positive: 7200, negative: 0, total: 7200 }
    ];
  }, [refreshKey]);

  // Bubble Chart Data
  const bubbleData = useMemo(() => {
    return computedColumns.map(col => ({
      x: col.completeness,
      y: col.uniqueness,
      z: col.outliers || Math.random() * 10,
      name: col.name
    }));
  }, [computedColumns]);

  // Candlestick Chart Data
  const candlestickData = useMemo(() => {
    return Array.from({ length: 30 }, (_, i) => ({
      time: `Day ${i + 1}`,
      high: Math.round((90 + Math.random() * 10) * 10) / 10,
      low: Math.round((80 + Math.random() * 10) * 10) / 10,
      open: Math.round((85 + Math.random() * 5) * 10) / 10,
      close: Math.round((85 + Math.random() * 5) * 10) / 10
    }));
  }, [refreshKey]);

  // Funnel Chart Data
  const funnelData = useMemo(() => {
    return [
      { stage: 'Raw Data', value: 10000 },
      { stage: 'Cleaned', value: 8500 },
      { stage: 'Validated', value: 7200 },
      { stage: 'Processed', value: 6800 },
      { stage: 'Final', value: 6500 }
    ];
  }, [refreshKey]);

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

  // Assessment functionality
  const runAssessment = useCallback((type) => {
    // Add to pipeline first (this will set global assessment state)
    const pipelineId = addNewPipeline(
      `Data Quality Assessment - ${getAssessmentName(type)}`,
      "Data Profiling",
      type
    );
    
    // Define quality factors based on assessment type
    const qualityFactors = {
      complete: { 
        completeness: 1.0, 
        uniqueness: 1.0, 
        correctness: 1.0,
        integrity: 1.0,
        consistency: 1.0,
        timeliness: 1.0,
        message: "Complete Data analysis shows optimal quality metrics"
      },
      mini: {
        completeness: 0.95,
        uniqueness: 0.9,
        correctness: 0.95,
        integrity: 0.95,
        consistency: 0.95,
        timeliness: 0.97,
        message: "Mini Data analysis shows slightly reduced metrics due to smaller sample size"
      },
      sample: {
        completeness: 0.85,
        uniqueness: 0.8,
        correctness: 0.88,
        integrity: 0.85,
        consistency: 0.88,
        timeliness: 0.92,
        message: "Sample Data analysis shows reduced metrics as expected with minimal data"
      }
    };

    const factors = qualityFactors[type];
    const assessmentTime = 1200000; // 20 minutes for all assessment types
    const interval = 100;
    const totalSteps = assessmentTime / interval;
    let currentStep = 0;
    
    const progressInterval = setInterval(() => {
      currentStep++;
      const progress = Math.min(100, Math.round((currentStep / totalSteps) * 100));
      
      // Update pipeline progress with metrics (global context handles progress state)
      updateAssessment(pipelineId, {
        progress, 
        timeRemaining: `${Math.ceil((100 - progress) * 12)}s`, // 20 minutes = 1200 seconds, so (100-progress)*12
        metrics: {
          completeness: { 
            status: progress > 15 ? 'processing' : progress > 0 ? 'started' : 'pending', 
            value: progress > 15 ? Math.round(progress * 0.98) : 0 
          },
          uniqueness: { 
            status: progress > 30 ? 'processing' : progress > 15 ? 'started' : 'pending', 
            value: progress > 30 ? Math.round(progress * 0.95) : 0 
          },
          correctness: { 
            status: progress > 45 ? 'processing' : progress > 30 ? 'started' : 'pending', 
            value: progress > 45 ? Math.round(progress * 0.97) : 0 
          },
          integrity: { 
            status: progress > 60 ? 'processing' : progress > 45 ? 'started' : 'pending', 
            value: progress > 60 ? Math.round(progress * 0.96) : 0 
          },
          consistency: { 
            status: progress > 75 ? 'processing' : progress > 60 ? 'started' : 'pending', 
            value: progress > 75 ? Math.round(progress * 0.94) : 0 
          },
          timeliness: { 
            status: progress > 90 ? 'processing' : progress > 75 ? 'started' : 'pending', 
            value: progress > 90 ? Math.round(progress * 0.99) : 0 
          }
        }
      });
      
      if (currentStep >= totalSteps) {
        clearInterval(progressInterval);
        
        // Update the metrics based on assessment type
        setDqMetrics(prevMetrics => {
          const newMetrics = { ...prevMetrics };
          Object.keys(baseMetrics).forEach(key => {
            if (key in factors) {
              // Apply the quality factor with some randomness
              const randomFactor = 0.98 + Math.random() * 0.04; // 0.98 to 1.02
              const baseValue = baseMetrics[key] || 0;
              // For uniqueness, we want to show the actual value for complete assessment
              const adjustedValue = key === 'uniqueness' && type === 'complete' 
                ? baseValue 
                : baseValue * factors[key] * randomFactor;
              newMetrics[key] = Math.min(100, Math.round(adjustedValue * 10) / 10);
            }
          });
          
          // Recalculate overall score (average of all metrics except overall)
          const { overall, ...rest } = newMetrics;
          const sum = Object.values(rest).reduce((a, b) => a + b, 0);
          newMetrics.overall = Math.round((sum / Object.keys(rest).length) * 10) / 10;
          
          return newMetrics;
        });
        
        setTimeout(() => {
          // Remove from pipeline after completion using global context
          completeAssessment(pipelineId);
          
          toast.success(
            <div className="assessment-complete">
              <FiCheckCircle size={18} />
              <div>
                <div>Assessment Complete!</div>
                <div style={{ fontSize: '11px', fontWeight: 'normal', opacity: 0.8 }}>
                  {getAssessmentName(type)} analysis completed successfully
                </div>
              </div>
            </div>,
            {
              position: "top-right",
              autoClose: 5000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
              progress: undefined,
            }
          );
        }, 500);
      }
    }, interval);
    
    // Store interval in global context for persistence
    setIntervalForAssessment(pipelineId, progressInterval);
    
    return () => clearInterval(progressInterval);
  }, [baseMetrics]);

  const getAssessmentName = (type) => {
    switch(type) {
      case 'complete': return 'Complete Data';
      case 'mini': return 'Mini Data';
      case 'sample': return 'Sample Data';
      default: return 'Assessment';
    }
  };

  // Pipeline sidebar helper functions
  const cancelPipeline = (id) => {
    cancelAssessment(id);
  };

  const addNewPipeline = (name, section, assessmentType) => {
    const pipelineId = startAssessment({
      name,
      section,
      assessmentType,
      origin: `Data Profiling > ${section} > PowerBIDataQualityDashboard`,
      progress: 0,
      timeRemaining: 'Calculating...',
      metrics: {
        completeness: { status: 'pending', value: 0 },
        uniqueness: { status: 'pending', value: 0 },
        correctness: { status: 'pending', value: 0 },
        integrity: { status: 'pending', value: 0 },
        consistency: { status: 'pending', value: 0 },
        timeliness: { status: 'pending', value: 0 }
      }
    });
    return pipelineId;
  };

  const onRefresh = useCallback(() => {
    const newMetrics = getInitialMetrics(selectedDataset, timeRange);
    setBaseMetrics(newMetrics);
    if (!isAssessing) {
      setDqMetrics(newMetrics);
    }
    setRefreshKey(prev => prev + 1);
  }, [selectedDataset, timeRange, isAssessing]);

  // When dataset or timeRange changes, update metrics
  useEffect(() => {
    const newMetrics = getInitialMetrics(selectedDataset, timeRange);
    setBaseMetrics(newMetrics);
    if (!isAssessing) {
      setDqMetrics(newMetrics);
    }
  }, [selectedDataset, timeRange, isAssessing]);

  // Render
  return (
    <div className="powerbi-dashboard">
      <ToastContainer 
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-content">
          <div className="header-text">
            <h1>Data Quality Dashboard</h1>
            <p className="header-subtitle">Comprehensive data quality analysis and monitoring</p>
          </div>
          
          <div className="header-actions">
            <div className="header-controls">
              <div className="select-wrapper">
                <select
                  value={selectedDataset}
                  onChange={(e) => setSelectedDataset(e.target.value)}
                  className="control-select"
                >
                  <option value="sales_data">Sales Data</option>
                  <option value="customer_data">Customer Data</option>
                  <option value="product_data">Product Data</option>
                </select>
                <span className="select-arrow"></span>
              </div>
              
              <div className="select-wrapper">
                <select
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value)}
                  className="control-select"
                  disabled={isAssessing}
                >
                  <option value="7d">Last 7 days</option>
                  <option value="30d">Last 30 days</option>
                  <option value="90d">Last 90 days</option>
                </select>
                <span className="select-arrow"></span>
              </div>
              
              <div className="select-wrapper assessment-dropdown">
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) {
                      runAssessment(e.target.value);
                      e.target.value = "";
                    }
                  }}
                  className="control-select"
                  disabled={false} /* Allow multiple assessments to run */
                >
                  <option value="">Run Assessment</option>
                  <option value="complete">1. Run Complete Data </option>
                  <option value="mini">2. Run Mini Data </option>
                  <option value="sample">3. Run Sample Data </option>
                </select>
                <span className="select-arrow"></span>
              </div>
            </div>
            
            <button 
              className={`refresh-btn ${isAssessing ? 'refreshing' : ''}`} 
              onClick={onRefresh}
              disabled={isAssessing}
              aria-label={isAssessing ? 'Assessment in progress' : 'Refresh data'}
            >
              <span className="refresh-btn-content">
                <FiRefreshCw className="refresh-icon" />
                <span className="refresh-text">
                  {isAssessing ? 'Assessing...' : 'Refresh'}
                </span>
              </span>
              {isAssessing && <span className="refresh-progress" />}
            </button>
          </div>
        </div>

        <div className="header-stats">
          <div className="stat-card primary">
            <div className="stat-value">{dqMetrics.overall}%</div>
            <div className="stat-label">Overall Quality</div>
            <div className="stat-trend up">↑ 2.3% from last week</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">98.2%</div>
            <div className="stat-label">Data Completeness</div>
            <div className="stat-trend up">↑ 1.1%</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">99.5%</div>
            <div className="stat-label">Data Accuracy</div>
            <div className="stat-trend up">↑ 0.8%</div>
          </div>
        </div>
      </div>

      {/* Main Dashboard Grid */}
      <div className="dashboard-grid">

        {/* Row 1: Key Metrics */}
        <div className="metric-strip">
          {Object.entries(dqMetrics).map(([metric, value]) => (
            <CircularGauge 
              key={metric}
              value={parseFloat(value)}
              label={metric}
            />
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

                  <div className="metric-bars">
                    <div className="metric-bar-compact">
                      <span className="bar-label">Completeness</span>
                      <div className="bar-container">
                        <div 
                          className="bar-fill" 
                          style={{ 
                            width: `${col.completeness}%`, 
                            backgroundColor: col.completeness >= 95 ? '#10b981' : col.completeness >= 80 ? '#f59e0b' : '#ef4444'
                          }}
                        ></div>
                        <span className="bar-value">{col.completeness}%</span>
                      </div>
                    </div>
                    <div className="metric-bar-compact">
                      <span className="bar-label">Uniqueness</span>
                      <div className="bar-container">
                        <div 
                          className="bar-fill" 
                          style={{ 
                            width: `${col.uniqueness}%`, 
                            backgroundColor: col.uniqueness >= 80 ? '#3b82f6' : col.uniqueness >= 50 ? '#8b5cf6' : '#ef4444'
                          }}
                        ></div>
                        <span className="bar-value">{col.uniqueness}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Advanced Distribution Analysis */}
          <div className="viz-card">
            <div className="card-header">
              <h3>Advanced Distribution Analysis</h3>
              <div className="card-actions">⋯</div>
            </div>
            <div className="charts-container">
              {Object.entries(distributions).map(([column, values]) => (
                <div key={column} className="chart-item">
                  <AdvancedHistogram 
                    data={values}
                    title={`${column} Distribution`}
                    color={column.includes('Age') ? '#8b5cf6' : column.includes('Amount') ? '#f59e0b' : '#3b82f6'}
                  />
                </div>
              ))}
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

        
        {/* Row 5: Quality Metrics & Relationships */}
        <div className="viz-row">
          {/* Quality Trend Analysis */}
          <div className="viz-card">
            <div className="card-header">
              <h3>Quality Trend Analysis</h3>
              <div className="card-actions">⋯</div>
            </div>
            <TrendLineChart data={trendData} title="Data Quality Over Time" />
          </div>

          {/* Comprehensive Metrics Radar */}
          <div className="viz-card">
            <div className="card-header">
              <h3>Comprehensive Quality Metrics</h3>
              <div className="card-actions">⋯</div>
            </div>
            <RadarChartComponent data={radarData} title="Overall Quality Score" />
          </div>
        </div>

        {/* Row 6: Data Relationships & Distribution */}
        <div className="viz-row">
          {/* Data Relationships Scatter */}
          <div className="viz-card">
            <div className="card-header">
              <h3>Data Relationships Analysis</h3>
              <div className="card-actions">⋯</div>
            </div>
            <ScatterPlotComponent data={scatterData} title="Completeness vs Uniqueness" />
          </div>

          {/* Quality Distribution Donut */}
          <div className="viz-card">
            <div className="card-header">
              <h3>Quality Distribution</h3>
              <div className="card-actions">⋯</div>
            </div>
            <DonutChart data={donutData} title="Column Quality Breakdown" />
          </div>
        </div>

        {/* Row 7: Advanced Analytics */}
        <div className="viz-row">
          {/* Data Flow Waterfall */}
          <div className="viz-card">
            <div className="card-header">
              <h3>Data Flow Analysis</h3>
              <div className="card-actions">⋯</div>
            </div>
            <WaterfallChart data={waterfallData} title="Data Processing Pipeline" />
          </div>

          {/* Multi-dimensional Bubble Analysis */}
          <div className="viz-card">
            <div className="card-header">
              <h3>Multi-dimensional Analysis</h3>
              <div className="card-actions">⋯</div>
            </div>
            <BubbleChart data={bubbleData} title="Column Quality Dimensions" />
          </div>
        </div>

        {/* Row 8: Quality Trends & Pipeline */}
        <div className="viz-row">
          {/* Quality Trends Candlestick */}
          <div className="viz-card">
            <div className="card-header">
              <h3>Quality Trends (30 Days)</h3>
              <div className="card-actions">⋯</div>
            </div>
            <CandlestickChart data={candlestickData} title="Daily Quality Variations" />
          </div>

          {/* Data Pipeline Funnel */}
          <div className="viz-card">
            <div className="card-header">
              <h3>Data Pipeline Funnel</h3>
              <div className="card-actions">⋯</div>
            </div>
            <FunnelChart data={funnelData} title="Data Processing Stages" />
          </div>
        </div>

        {/* Row 9: Quality Patterns Heatmap */}
        <div className="viz-row">
          <div className="viz-card full-width">
            <div className="card-header">
              <h3>Quality Patterns Heatmap</h3>
              <div className="card-actions">⋯</div>
            </div>
            <HeatmapChart data={heatmapData} title="Data Quality Patterns Across Metrics" />
          </div>
        </div>

        {/* Row 5: Comprehensive Metrics */}
        <div className="viz-row">
          {/* Radar Chart */}
          <div className="viz-card">
            <div className="card-header">
              <h3>Comprehensive Quality Metrics</h3>
              <div className="card-actions">⋯</div>
            </div>
            <RadarChartComponent data={radarData} title="Quality Radar" />
          </div>

          {/* Scatter Plot */}
          <div className="viz-card">
            <div className="card-header">
              <h3>Data Relationship Analysis</h3>
              <div className="card-actions">⋯</div>
            </div>
            <ScatterPlotComponent data={scatterData} title="Completeness vs Uniqueness" />
          </div>
        </div>

        {/* Row 6: Distribution Breakdown */}
        <div className="viz-row">
          {/* Donut Chart */}
          <div className="viz-card">
            <div className="card-header">
              <h3>Quality Distribution</h3>
              <div className="card-actions">⋯</div>
            </div>
            <DonutChart data={donutData} title="Quality Breakdown" />
          </div>

          {/* Heatmap */}
          <div className="viz-card">
            <div className="card-header">
              <h3>Quality Heatmap</h3>
              <div className="card-actions">⋯</div>
            </div>
            <HeatmapChart data={heatmapData} title="Metric Intensity Map" />
          </div>
        </div>
      </div> {/* end dashboard-grid */}
    </div>
    </div>
  );
}