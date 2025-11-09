// Simple skeleton for KPI Dashboard builder
import React, { useState, useMemo } from 'react';
import './DynamicKPIBuild.css';

// Flat metric list (legacy)
const metrics = [
  { key: 'total_runs', label: 'Total Runs' },
  { key: 'success_rate', label: 'Success Rate (%)' },
  { key: 'avg_duration', label: 'Average Duration (s)' },
  { key: 'success_count', label: 'Success Runs' },
  { key: 'failure_count', label: 'Failed Runs' },
  { key: 'unique_jobs', label: 'Unique Jobs' },
  { key: 'most_frequent_job', label: 'Most Frequent Job' }
];

// Category -> Metrics mapping for dropdowns
const metricCategories = {
  execution: [
    { key: 'success_rate', label: 'Success Rate (%)' },
    { key: 'failure_rate', label: 'Failure Rate (%)' },
    { key: 'total_runs', label: 'Total Runs Count' },
    { key: 'failed_runs', label: 'Failed Runs Count' },
    { key: 'retry_count', label: 'Retry Count' },
    { key: 'job_completion_status', label: 'Job Completion Status' },
    { key: 'execution_frequency', label: 'Execution Frequency (runs/day)' },
    { key: 'on_time_execution', label: 'On-Time Execution (%)' }
  ],
  performance: [
    { key: 'avg_duration', label: 'Average Duration (s)' },
    { key: 'min_duration', label: 'Minimum Duration (s)' },
    { key: 'max_duration', label: 'Maximum Duration (s)' },
    { key: 'p95_duration', label: '95th Percentile Duration (s)' },
    { key: 'throughput_rate', label: 'Throughput Rate (records/min)' },
    { key: 'processing_speed', label: 'Processing Speed (GB/hr)' },
    { key: 'queue_wait_time', label: 'Queue Wait Time (s)' },
    { key: 'ttfb', label: 'Time to First Byte (s)' },
    { key: 'peak_processing_time', label: 'Peak Processing Time (s)' }
  ],
  quality: [
    { key: 'data_quality_score', label: 'Data Quality Score (%)' },
    { key: 'validation_rate', label: 'Record Validation Rate (%)' },
    { key: 'data_completeness', label: 'Data Completeness (%)' },
    { key: 'data_accuracy', label: 'Data Accuracy (%)' },
    { key: 'schema_compliance', label: 'Schema Compliance Rate (%)' },
    { key: 'duplicate_count', label: 'Duplicate Records Count' },
    { key: 'data_freshness', label: 'Data Freshness Score' },
    { key: 'error_rate', label: 'Error Rate / 1k Records' }
  ],
  resource: [
    { key: 'avg_cpu_usage', label: 'CPU Utilization (%)' },
    { key: 'avg_memory_usage', label: 'Memory Usage (GB)' },
    { key: 'storage_usage', label: 'Storage Usage (GB)' },
    { key: 'network_io', label: 'Network I/O (MB/s)' },
    { key: 'db_connections', label: 'Database Connections' },
    { key: 'cost_per_execution', label: 'Cost per Execution ($)' },
    { key: 'concurrent_jobs', label: 'Concurrent Jobs Count' },
    { key: 'resource_efficiency', label: 'Resource Efficiency Score' }
  ]
};


// Helper to compute metric value from jobRuns
const computeMetric = (metricKey, runs) => {
  // Normalize runs to handle varying backend field names
  const normalized = runs.map(r => ({
    status: r.result_state || r.status || '',
    duration: r.duration || ((r.end_time && r.start_time) ? (new Date(r.end_time) - new Date(r.start_time)) / 1000 : null), // seconds
    job_name: r.job_name || r.name || '',
    ...r
  }));

  const total = normalized.length;
  const successRuns = normalized.filter(r => r.status === 'SUCCESS');
  const failedRuns = normalized.filter(r => r.status === 'FAILED');
  switch (metricKey) {
    case 'total_runs':
      return total;
    case 'success_rate':
      return total > 0 ? ((successRuns.length / total) * 100).toFixed(1) : 0;
    case 'avg_duration': {
      const completed = runs.filter(r => r.duration);
      if (completed.length === 0) return 0;
      const avg = completed.reduce((sum, r) => sum + r.duration, 0) / completed.length;
      return avg.toFixed(1);
    }
    case 'success_count':
      return successRuns.length;
    case 'failure_count':
      return failedRuns.length;
    case 'failure_rate':
      return total > 0 ? ((failedRuns.length / total) * 100).toFixed(1) : 0;
    case 'failed_runs':
      return failedRuns.length;
    case 'min_duration': {
      const completed = runs.filter(r => r.duration);
      if (completed.length === 0) return 0;
      const min = Math.min(...completed.map(r => r.duration));
      return min;
    }
    case 'max_duration': {
      const completed = normalized.filter(r => r.duration);
      if (completed.length === 0) return 0;
      const max = Math.max(...completed.map(r => r.duration));
      return max;
    }
    case 'p95_duration': {
      const completed = normalized.filter(r => r.duration).map(r => r.duration).sort((a,b)=>a-b);
      if (completed.length === 0) return 0;
      const idx = Math.floor(0.95 * (completed.length - 1));
      return completed[idx];
    }
    case 'throughput_rate': {
      const rec = normalized.reduce((sum, r) => sum + (r.records_processed || 0), 0);
      const dur = normalized.reduce((sum, r) => sum + (r.duration || 0), 0) / 60; // minutes
      return dur > 0 ? (rec / dur).toFixed(1) : 0;
    }
    case 'processing_speed': {
      const vol = normalized.reduce((sum, r) => sum + (r.data_volume_gb || 0), 0);
      const hours = normalized.reduce((sum, r) => sum + (r.duration || 0), 0) / 3600;
      return hours > 0 ? (vol / hours).toFixed(2) : 0;
    }
    case 'retry_count': {
      return normalized.reduce((sum, r) => sum + (r.retry_count || 0), 0);
    }
    case 'execution_frequency': {
      if (normalized.length === 0) return 0;
      const days = (Math.max(...normalized.map(r=> new Date(r.start_time))) - Math.min(...normalized.map(r=> new Date(r.start_time)))) / (1000*60*60*24) || 1;
      return (normalized.length / days).toFixed(2);
    }
    case 'avg_cpu_usage': {
      const cpu = normalized.filter(r=> r.cpu_usage_percent !== undefined);
      if (cpu.length===0) return 'N/A';
      const avg = cpu.reduce((s,r)=> s + r.cpu_usage_percent,0)/cpu.length;
      return avg.toFixed(1);
    }
    case 'avg_memory_usage': {
      const mem = normalized.filter(r=> r.memory_usage_gb !== undefined);
      if (mem.length===0) return 'N/A';
      const avg = mem.reduce((s,r)=> s + r.memory_usage_gb,0)/mem.length;
      return avg.toFixed(2);
    }
    case 'storage_usage': {
      const total = normalized.reduce((s,r)=> s + (r.storage_usage_gb||0),0);
      return total.toFixed(2);
    }
    case 'cost_per_execution': {
      const costRuns = normalized.filter(r=> r.execution_cost !== undefined);
      if (costRuns.length===0) return 'N/A';
      const avg = costRuns.reduce((s,r)=> s + r.execution_cost,0)/costRuns.length;
      return avg.toFixed(2);
    }
    case 'concurrent_jobs': {
      return normalized.length; // placeholder, current sample size
    }
    case 'duplicate_count': {
      return normalized.reduce((s,r)=> s + (r.duplicate_count||0),0);
    }
    case 'unique_jobs': {
      const set = new Set(normalized.map(r => r.job_name));
      return set.size;
    }
    case 'most_frequent_job': {
      const freq = {};
      normalized.forEach(r => {
        freq[r.job_name] = (freq[r.job_name] || 0) + 1;
      });
      const top = Object.entries(freq).sort((a, b) => b[1] - a[1])[0];
      return top ? top[0] : 'N/A';
    }
    default:
      return 'N/A';
  }
};

const KPIDashboardBuilder = ({ jobRuns = [] }) => {
  const [selectedJob, setSelectedJob] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedMetric, setSelectedMetric] = useState('');
  const [previewKpi, setPreviewKpi] = useState(null);
  const [kpiCards, setKpiCards] = useState([]);

  // Re-compute preview value when selection changes
  const jobOptions = useMemo(() => {
    const map = new Map();
    jobRuns.forEach(r => {
      if (!map.has(r.job_id)) map.set(r.job_id, r.job_name);
    });
    return Array.from(map, ([id, name]) => ({ id, name }));
  }, [jobRuns]);

  const previewValue = useMemo(() => {
    if (!selectedMetric) return null;
    const runs = selectedJob === 'all' ? jobRuns : jobRuns.filter(r => String(r.job_id) === String(selectedJob));
    return computeMetric(selectedMetric, runs);
  }, [selectedMetric, selectedJob, jobRuns]);

  const handleGenerate = () => {
    if (!selectedMetric) return;
    const labelLookup = Object.values(metricCategories).flat().find(m => m.key === selectedMetric)?.label || selectedMetric;
    const formattedValue = typeof previewValue === 'number' ? Number(previewValue).toLocaleString() : previewValue;
    setPreviewKpi({ key: selectedMetric, label: labelLookup, value: formattedValue });
  };

  const addToDashboard = () => {
    if (!previewKpi) return;
    
    // Find the job name from jobRuns if a specific job is selected
    let jobName = 'All Jobs';
    if (selectedJob !== 'all') {
      const jobRun = jobRuns.find(r => String(r.job_id) === String(selectedJob));
      jobName = jobRun?.job_name || `Job ${selectedJob}`;
    }
    
    setKpiCards(prev => {
      // replace if same key + job already exists
      const exists = prev.find(c => c.key === previewKpi.key && c.jobId === selectedJob);
      if (exists) {
        return prev.map(c => c.id === exists.id ? { ...c, value: previewKpi.value } : c);
      }
      return [...prev, { 
        ...previewKpi, 
        jobId: selectedJob,
        jobName,
        id: Date.now() 
      }];
    });
    setPreviewKpi(null);
    setSelectedMetric('');
  };

  const removeCard = (id) => {
    setKpiCards(kpiCards.filter(c => c.id !== id));
  };

  return (
    <div className="kpi-dashboard-panel">
      <h2 className="kpi-dashboard-title">KPI Dashboard</h2>

      {/* Builder Row */}
      <div className="kpi-builder-row">
        {/* Job Dropdown */}
        <select value={selectedJob} onChange={e => setSelectedJob(e.target.value)}>
          <option value="all">All Jobs</option>
          {jobOptions.map(job => (
            <option key={job.id} value={job.id}>{job.name}</option>
          ))}
        </select>

        {/* Category Dropdown */}
        <select value={selectedCategory} onChange={e => { setSelectedCategory(e.target.value); setSelectedMetric(''); }}>
          <option value="">Select Metric Category</option>
          <option value="execution">Execution</option>
          <option value="performance">Performance</option>
          <option value="quality">Quality</option>
          <option value="resource">Resource</option>
        </select>

        {/* Metric Dropdown */}
        <select value={selectedMetric} onChange={e => setSelectedMetric(e.target.value)} disabled={!selectedCategory}>
          <option value="">Select Specific Metric</option>
          {selectedCategory && metricCategories[selectedCategory].map(m => (
            <option key={m.key} value={m.key}>{m.label}</option>
          ))}
        </select>

        <button className="btn-generate" disabled={!selectedMetric} onClick={handleGenerate}>Generate KPI Card</button>
      </div>


      {/* Preview Card */}
      {previewKpi && (
        <div className="kpi-card" style={{ marginBottom: 24 }}>
          <div className="kpi-card-header">
            <h3>{previewKpi.label}</h3>
          </div>
          <div className="kpi-value">{previewKpi.value}</div>
          <button className="btn-generate" style={{ marginTop: 12 }} onClick={addToDashboard}>Add to Dashboard</button>
        </div>
      )}

      {/* Saved KPI cards grid */}
      <div className="kpi-grid">
        {kpiCards.length === 0 && (
          <div className="empty-state">No KPI cards added yet.</div>
        )}
        {kpiCards.map(card => (
          <div key={card.id} className="kpi-card">
            <div className="kpi-card-header">
              <div>
                <h3>{card.label}</h3>
                {card.jobId !== 'all' && (
                  <div className="kpi-job-name">{card.jobName}</div>
                )}
              </div>
              <button className="btn-close" onClick={(e) => {
                e.stopPropagation();
                removeCard(card.id);
              }}>&times;</button>
            </div>
            <div className="kpi-value">{card.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default KPIDashboardBuilder;
