import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import Plotly from 'plotly.js-dist-min';
import DynamicChartBuilder from './components/DynamicChartBuilder';
import KPIDashboardBuilder from './components/KPIDashboardBuilder';
import "./DataFlow.css";
import "plotly.js-dist-min";

const Dataflow = () => {
  // Existing job management state
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [jobRuns, setJobRuns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalRuns: 0,
    success: 0,
    failed: 0
  });
  const [clusterStatus, setClusterStatus] = useState(null);

  // KPI state
  const [kpis, setKpis] = useState([]);
  const [activeTab, setActiveTab] = useState("jobs");
  const [allJobRuns, setAllJobRuns] = useState([]);
  const [kpiDateRange, setKpiDateRange] = useState("7d");
  const [selectedJobForKpi, setSelectedJobForKpi] = useState("all");
  const [activeKpiTab, setActiveKpiTab] = useState("predefined");
  const [customCharts, setCustomCharts] = useState([]); // State kept for save functionality
  const [insightsMode, setInsightsMode] = useState('dashboard'); // 'dashboard' | 'visualization'
  const [xAxis, setXAxis] = useState('');
  const [yAxis, setYAxis] = useState('');

  // Refs for chart containers
  const successFailureRef = useRef(null);
  const jobPerformanceRef = useRef(null);
  const timelineRef = useRef(null);
  const successRateRef = useRef(null);
  const durationDistributionRef = useRef(null);
  const avgDurationRef = useRef(null);

  useEffect(() => {
    fetchJobs();
    fetchClusterStatus();
    if (activeTab === "kpis") {
      fetchAllJobRuns();
    }
  }, [activeTab]);

  // Render predefined charts when kpis data changes
  useEffect(() => {
    if (!kpis.overview) return;

    // Success vs Failure Pie Chart
    if (successFailureRef.current) {
      const data = [
        { name: 'Success', value: kpis.overview.success },
        { name: 'Failure', value: kpis.overview.failedRuns }
      ];
      const layout = {
        title: 'Success vs Failure Distribution',
        height: 300,
        margin: { t: 40, b: 60, l: 60, r: 20 }
      };
      Plotly.newPlot(successFailureRef.current, [{
        values: data.map(d => d.value),
        labels: data.map(d => d.name),
        type: 'pie',
        marker: { colors: ['#2ecc71', '#e74c3c'] }
      }], layout);
    }

    // Job Performance Comparison
    if (jobPerformanceRef.current && kpis.jobStats) {
      const data = kpis.jobStats.map(job => ({
        name: job.name,
        total: job.total_runs,
        success: job.success,
        failures: job.failures
      }));
      const layout = {
        title: 'Job Performance Comparison',
        barmode: 'group',
        height: 300,
        margin: { t: 40, b: 60, l: 60, r: 20 }
      };
      Plotly.newPlot(jobPerformanceRef.current, [
        {
          x: data.map(d => d.name),
          y: data.map(d => d.success),
          name: 'Success',
          type: 'bar',
          marker: { color: '#2ecc71' }
        },
        {
          x: data.map(d => d.name),
          y: data.map(d => d.failures),
          name: 'Failures',
          type: 'bar',
          marker: { color: '#e74c3c' }
        }
      ], layout);
    }

    // Timeline Trend
    if (timelineRef.current && kpis.timeline) {
      const data = kpis.timeline
        .filter(run => run.start_time)
        .map(run => {
          const date = new Date(run.start_time);
          return {
            date: date.isValid() ? date.toISOString().split('T')[0] : '',
            duration: run.duration || 0
          };
        })
        .filter(item => item.date); // Remove items with invalid dates

      if (data.length > 0) {
        const layout = {
          title: 'Job Execution Timeline',
          height: 300,
          margin: { t: 40, b: 60, l: 60, r: 20 }
        };
        Plotly.newPlot(timelineRef.current, [{
          x: data.map(d => d.date),
          y: data.map(d => d.duration),
          type: 'scatter',
          mode: 'lines+markers',
          marker: { color: '#3498db' }
        }], layout);
      }
    }

    // Success Rate by Job
    if (successRateRef.current && kpis.jobStats) {
      const data = kpis.jobStats.map(job => ({
        name: job.name,
        rate: job.success / job.total_runs * 100
      }));
      const layout = {
        title: 'Success Rate by Job',
        height: 300,
        margin: { t: 40, b: 60, l: 60, r: 20 }
      };
      Plotly.newPlot(successRateRef.current, [{
        x: data.map(d => d.name),
        y: data.map(d => d.rate),
        type: 'bar',
        marker: { color: '#2ecc71' }
      }], layout);
    }

    // Duration Distribution
    if (durationDistributionRef.current && kpis.durationStats) {
      const data = kpis.durationStats;
      const layout = {
        title: 'Duration Distribution',
        height: 300,
        margin: { t: 40, b: 60, l: 60, r: 20 }
      };
      Plotly.newPlot(durationDistributionRef.current, [{
        x: data,
        type: 'histogram',
        marker: { color: '#3498db' }
      }], layout);
    }

    // Average Duration by Job
    if (avgDurationRef.current && kpis.jobStats) {
      const data = kpis.jobStats.map(job => ({
        name: job.name,
        duration: job.avg_duration
      }));
      const layout = {
        title: 'Average Duration by Job',
        height: 300,
        margin: { t: 40, b: 60, l: 60, r: 20 }
      };
      Plotly.newPlot(avgDurationRef.current, [{
        x: data.map(d => d.name),
        y: data.map(d => d.duration),
        type: 'bar',
        marker: { color: '#f1c40f' }
      }], layout);
    }
  }, [kpis]);

  // Effect for rendering charts when kpis data changes
  useEffect(() => {
    if (!kpis.overview) return;

    // Success vs Failure Pie Chart
    if (successFailureRef.current) {
      Plotly.newPlot(successFailureRef.current, [
        {
          values: [kpis.overview.successRuns, kpis.overview.failedRuns],
          labels: ['Success', 'Failed'],
          type: 'pie',
          marker: {
            colors: ['#4CAF50', '#f44336']
          }
        }
      ], {
        title: {
          text: 'Success vs Failure Distribution',
          font: { size: 16 }
        },
        margin: { t: 40, b: 20 },
        showlegend: true,
        legend: {
          orientation: 'h',
          y: -0.2
        }
      });
    }

    // Job Performance Comparison
    if (jobPerformanceRef.current && kpis.jobStats) {
      Plotly.newPlot(jobPerformanceRef.current, [
        {
          x: kpis.jobStats.map(stat => stat.name),
          y: kpis.jobStats.map(stat => stat.success),
          name: 'Success',
          type: 'bar',
          marker: { color: '#4CAF50' }
        },
        {
          x: kpis.jobStats.map(stat => stat.name),
          y: kpis.jobStats.map(stat => stat.failed),
          name: 'Failed',
          type: 'bar',
          marker: { color: '#f44336' }
        }
      ], {
        title: {
          text: 'Job Performance Comparison',
          font: { size: 16 }
        },
        barmode: 'group',
        margin: { t: 40, b: 60 },
        xaxis: { title: 'Jobs' },
        yaxis: { title: 'Count' },
        showlegend: true
      });
    }

    // Timeline Trend
    if (timelineRef.current && kpis.timeline) {
      Plotly.newPlot(timelineRef.current, [
        {
          x: kpis.timeline.map(stat => stat.date),
          y: kpis.timeline.map(stat => stat.success),
          name: 'Success',
          type: 'scatter',
          mode: 'lines',
          line: { shape: 'spline', color: '#4CAF50' },
          fill: 'tozeroy',
          fillcolor: 'rgba(76, 175, 80, 0.3)'
        },
        {
          x: kpis.timeline.map(stat => stat.date),
          y: kpis.timeline.map(stat => stat.failed),
          name: 'Failed',
          type: 'scatter',
          mode: 'lines',
          line: { shape: 'spline', color: '#f44336' },
          fill: 'tozeroy',
          fillcolor: 'rgba(244, 67, 54, 0.3)'
        }
      ], {
        title: {
          text: 'Job Execution Timeline',
          font: { size: 16 }
        },
        margin: { t: 40, b: 60 },
        xaxis: { title: 'Date' },
        yaxis: { title: 'Count' },
        showlegend: true
      });
    }

    // Success Rate by Job
    if (successRateRef.current && kpis.jobStats) {
      Plotly.newPlot(successRateRef.current, [
        {
          x: kpis.jobStats.map(stat => stat.name),
          y: kpis.jobStats.map(stat => stat.successRate),
          name: 'Success Rate',
          type: 'bar',
          marker: { color: '#2196F3' },
          text: kpis.jobStats.map(stat => `${stat.successRate.toFixed(1)}%`),
          textposition: 'auto'
        }
      ], {
        title: {
          text: 'Success Rate by Job',
          font: { size: 16 }
        },
        margin: { t: 40, b: 60 },
        xaxis: { title: 'Jobs' },
        yaxis: { 
          title: 'Success Rate (%)',
          tickformat: '.1f'
        },
        showlegend: true
      });
    }

    // Duration Distribution
    if (durationDistributionRef.current && kpis.durationDistribution) {
      Plotly.newPlot(durationDistributionRef.current, [
        {
          x: kpis.durationDistribution.map(stat => stat.range),
          y: kpis.durationDistribution.map(stat => stat.count),
          name: 'Number of Runs',
          type: 'bar',
          marker: { color: '#9C27B0' }
        }
      ], {
        title: {
          text: 'Duration Distribution',
          font: { size: 16 }
        },
        margin: { t: 40, b: 60 },
        xaxis: { title: 'Duration Range' },
        yaxis: { title: 'Number of Runs' },
        showlegend: true
      });
    }

    // Average Duration by Job
    if (avgDurationRef.current && kpis.jobStats) {
      Plotly.newPlot(avgDurationRef.current, [
        {
          x: kpis.jobStats.map(stat => stat.name),
          y: kpis.jobStats.map(stat => stat.avgDuration),
          name: 'Average Duration',
          type: 'bar',
          marker: { color: '#FF9800' },
          text: kpis.jobStats.map(stat => formatDuration(stat.avgDuration)),
          textposition: 'auto'
        }
      ], {
        title: {
          text: 'Average Duration by Job',
          font: { size: 16 }
        },
        margin: { t: 40, b: 60 },
        xaxis: { title: 'Jobs' },
        yaxis: { title: 'Duration' },
        showlegend: true
      });
    }
  }, [kpis]);

  // Existing functions
  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:8000/api/jobs");
      if (response.status === 200) {
        setJobs(response.data.jobs);
      } else {
        throw new Error(`Server responded with status ${response.status}`);
      }
    } catch (error) {
      console.error("Error fetching jobs:", error);
      alert("Failed to fetch jobs: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchClusterStatus = async () => {
    try {
      const response = await axios.get("http://localhost:8000/api/cluster/status");
      setClusterStatus(response.data);
    } catch (error) {
      console.error("Error fetching cluster status:", error);
      alert("Failed to fetch cluster status: " + error.message);
    }
  };

  const fetchRuns = async (jobId) => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:8000/api/jobs/${jobId}/runs`);
      if (response.status === 200) {
        const runs = response.data.runs;
        setJobRuns(runs);
        setSelectedJob(jobId);
        
        // Calculate stats
        const stats = runs.reduce((acc, run) => {
          acc.totalRuns++;
          if (run.result_state === "SUCCESS") acc.success++;
          else if (run.result_state === "FAILED") acc.failed++;
          return acc;
        }, { totalRuns: 0, success: 0, failed: 0 });
        setStats(stats);
      } else {
        throw new Error(`Server responded with status ${response.status}`);
      }
    } catch (error) {
      console.error("Error fetching job runs:", error);
      alert("Failed to fetch job runs: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  // New function to fetch all job runs for KPI dashboard
  const fetchAllJobRuns = async () => {
    try {
      setLoading(true);
      const allRuns = [];
      
      // Fetch runs for all jobs
      for (const job of jobs) {
        try {
          const response = await axios.get(`http://localhost:8000/api/jobs/${job.job_id}/runs`);
          if (response.status === 200) {
            const runs = response.data.runs.map(run => ({
              ...run,
              job_name: job.name,
              job_id: job.job_id
            }));
            allRuns.push(...runs);
          }
        } catch (error) {
          console.error(`Error fetching runs for job ${job.job_id}:`, error);
        }
      }
      
      setAllJobRuns(allRuns);
      generateKPIs(allRuns);
    } catch (error) {
      console.error("Error fetching all job runs:", error);
      alert("Failed to fetch job runs for KPI dashboard: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Generate KPIs from job runs data
  const generateKPIs = (runs) => {
    // Filter runs based on date range
    const now = new Date();
    const cutoffDate = new Date();
    
    switch (kpiDateRange) {
      case "1d":
        cutoffDate.setDate(now.getDate() - 1);
        break;
      case "7d":
        cutoffDate.setDate(now.getDate() - 7);
        break;
      case "30d":
        cutoffDate.setDate(now.getDate() - 30);
        break;
      default:
        cutoffDate.setDate(now.getDate() - 7);
    }

    const filteredRuns = runs.filter(run => {
      const runDate = new Date(run.start_time);
      return runDate >= cutoffDate;
    });

    // Filter by selected job if not "all"
    const finalRuns = selectedJobForKpi === "all" 
      ? filteredRuns 
      : filteredRuns.filter(run => run.job_id === selectedJobForKpi);

    // Generate KPI data
    const kpiData = generateKPIData(finalRuns);
    setKpis(kpiData);
  };

  const generateKPIData = (runs) => {
    if (runs.length === 0) return {};

    // Overall statistics
    const totalRuns = runs.length;
    const successRuns = runs.filter(run => run.result_state === "SUCCESS").length;
    const failedRuns = runs.filter(run => run.result_state === "FAILED").length;
    const successRate = totalRuns > 0 ? (successRuns / totalRuns) * 100 : 0;

    // Duration statistics
    const completedRuns = runs.filter(run => run.duration);
    const avgDuration = completedRuns.length > 0 
      ? completedRuns.reduce((sum, run) => sum + run.duration, 0) / completedRuns.length 
      : 0;
    const maxDuration = completedRuns.length > 0 
      ? Math.max(...completedRuns.map(run => run.duration)) 
      : 0;
    const minDuration = completedRuns.length > 0 
      ? Math.min(...completedRuns.map(run => run.duration)) 
      : 0;

    // Job-wise statistics
    const jobStats = {};
    runs.forEach(run => {
      if (!jobStats[run.job_name]) {
        jobStats[run.job_name] = {
          name: run.job_name,
          total: 0,
          success: 0,
          failed: 0,
          totalDuration: 0,
          runCount: 0
        };
      }
      jobStats[run.job_name].total++;
      if (run.result_state === "SUCCESS") jobStats[run.job_name].success++;
      if (run.result_state === "FAILED") jobStats[run.job_name].failed++;
      if (run.duration) {
        jobStats[run.job_name].totalDuration += run.duration;
        jobStats[run.job_name].runCount++;
      }
    });

    const jobStatsArray = Object.values(jobStats).map(stat => ({
      ...stat,
      successRate: stat.total > 0 ? (stat.success / stat.total) * 100 : 0,
      avgDuration: stat.runCount > 0 ? stat.totalDuration / stat.runCount : 0
    }));

    // Timeline data for trends
    const timelineData = generateTimelineData(runs);

    // Duration distribution
    const durationRanges = [
      { range: "0-30s", min: 0, max: 30 },
      { range: "30s-1m", min: 30, max: 60 },
      { range: "1m-5m", min: 60, max: 300 },
      { range: "5m-15m", min: 300, max: 900 },
      { range: "15m+", min: 900, max: Infinity }
    ];

    const durationDistribution = durationRanges.map(range => ({
      range: range.range,
      count: completedRuns.filter(run => 
        run.duration >= range.min && run.duration < range.max
      ).length
    }));

    return {
      overview: {
        totalRuns,
        successRuns,
        failedRuns,
        successRate,
        avgDuration,
        maxDuration,
        minDuration
      },
      jobStats: jobStatsArray,
      timeline: timelineData,
      durationDistribution
    };
  };

  const generateTimelineData = (runs) => {
    const timelineMap = {};
    
    runs.forEach(run => {
      const date = new Date(run.start_time).toDateString();
      if (!timelineMap[date]) {
        timelineMap[date] = {
          date,
          total: 0,
          success: 0,
          failed: 0
        };
      }
      timelineMap[date].total++;
      if (run.result_state === "SUCCESS") timelineMap[date].success++;
      if (run.result_state === "FAILED") timelineMap[date].failed++;
    });

    return Object.values(timelineMap).sort((a, b) => new Date(a.date) - new Date(b.date));
  };

  const runJob = async (jobId) => {
    try {
      setLoading(true);
      const response = await axios.post(`http://localhost:8000/api/jobs/${jobId}/run`);
      
      if (response.status === 200) {
        const runData = response.data;
        const runId = runData.run_id;
        
        alert(`New job run created! Run ID: ${runId}\nStatus: ${runData.status}\n${runData.message}`);
        
        const pollStatus = async () => {
          try {
            const status = await axios.get(`http://localhost:8000/api/jobs/runs/${runId}/status`);
            const runStatus = status.data;
            
            alert(`Job Run Status:\nRun ID: ${runId}\nState: ${runStatus.state}\nResult: ${runStatus.result_state}`);
            
            if (runStatus.state === "TERMINATED") {
              alert(`Job Finished!\nFinal Status: ${runStatus.result_state}`);
              fetchRuns(jobId);
              if (activeTab === "kpis") {
                fetchAllJobRuns();
              }
              return;
            }
            
            setTimeout(pollStatus, 5000);
          } catch (error) {
            console.error("Error polling status:", error);
            alert(`Error checking job status: ${error.message}`);
          }
        };
        
        pollStatus();
      } else {
        throw new Error(`Failed to create job run: ${response.statusText}`);
      }
    } catch (error) {
      console.error("Error running job:", error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to start job';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleClusterAction = async (action) => {
    try {
      setLoading(true);
      const response = await axios.post(`http://localhost:8000/api/cluster/${action}`);
      
      if (response.status === 200) {
        const data = response.data;
        await fetchClusterStatus();
        
        alert(`Cluster ${action} successfully!\n${data.message}`);
        
        if (action === 'start') {
          const pollStatus = async () => {
            try {
              const status = await axios.get('http://localhost:8000/api/cluster/status');
              const clusterStatus = status.data;
              
              alert(`Cluster Status:\nState: ${clusterStatus.state}\n${clusterStatus.start_time ? `Uptime: ${Math.round((Date.now() - clusterStatus.start_time) / 60000)} min` : ''}`);
              
              if (clusterStatus.state === 'RUNNING') {
                return;
              }
              
              setTimeout(pollStatus, 5000);
            } catch (error) {
              console.error("Error polling cluster status:", error);
              alert(`Error checking cluster status: ${error.message}`);
            }
          };
          pollStatus();
        }
      } else {
        throw new Error(`Server responded with status ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      console.error(`Error ${action} cluster:`, error);
      const errorMessage = error.response?.data?.message || error.message || 'An unknown error occurred';
      alert(`Failed to ${action} cluster: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const getStatusClassName = (status) => {
    switch (status) {
      case "SUCCESS":
        return "status-success";
      case "FAILED":
        return "status-failed";
      case "RUNNING":
        return "status-running";
      default:
        return "";
    }
  };

  const formatDuration = (duration) => {
    if (!duration) return "N/A";
    if (duration < 60) return `${Math.round(duration)}s`;
    if (duration < 3600) return `${Math.round(duration / 60)}m`;
    return `${Math.round(duration / 3600)}h`;
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "N/A";
    return new Date(timestamp).toLocaleString();
  };

  // Colors for charts
  const COLORS = ['#4CAF50', '#f44336', '#FF9800', '#2196F3', '#9C27B0'];

  return (
    <div className="dataflow-container">
      <div className="dataflow-header">
        <div className="header-content">
          <h2>Dataflow Management</h2>
          
          {/* Tab Navigation */}
          <div className="tab-navigation">
            <button 
              className={activeTab === "jobs" ? "tab-active" : "tab-inactive"}
              onClick={() => setActiveTab("jobs")}
            >
              Job Management
            </button>
            <button 
              className={activeTab === "kpis" ? "tab-active" : "tab-inactive"}
              onClick={() => setActiveTab("kpis")}
            >
              Pipeline KPIs
            </button>
          </div>

          {/* Cluster controls - only show on job management tab */}
          {activeTab === "jobs" && (
            <div className="cluster-controls">
              <button 
                onClick={() => handleClusterAction("start")}
                disabled={loading || clusterStatus?.state === "RUNNING"}
              >
                {loading ? "Starting..." : "Start Cluster"}
              </button>
              <button 
                onClick={() => handleClusterAction("stop")}
                disabled={loading || clusterStatus?.state !== "RUNNING"}
              >
                {loading ? "Stopping..." : "Stop Cluster"}
              </button>
              {clusterStatus && (
                <div className="cluster-status">
                  <span>Status: {clusterStatus.state}</span>
                  {clusterStatus.state === "RUNNING" && clusterStatus.start_time && (
                    <span>
                      Uptime: {Math.round((Date.now() - clusterStatus.start_time) / 60000)} min
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="dataflow-content">
        {/* Job Management Tab */}
        {activeTab === "jobs" && (
          <>
            <div className="dropdown">
              <label>Select Job:</label>
              <select 
                onChange={(e) => fetchRuns(e.target.value)} 
                defaultValue=""
                disabled={loading}
              >
                <option value="" disabled>
                  {loading ? "Loading jobs..." : "Select a job"}
                </option>
                {jobs.map((job) => (
                  <option key={job.job_id} value={job.job_id}>
                    {job.name} (ID: {job.job_id})
                  </option>
                ))}
              </select>
              {selectedJob && (
                <button 
                  onClick={() => runJob(selectedJob)}
                  disabled={loading || clusterStatus?.state !== "RUNNING"}
                >
                  {loading ? "Running..." : "Run Selected Job"}
                </button>
              )}
            </div>

            {selectedJob && (
              <div className="job-stats">
                <h3>Job Statistics</h3>
                <p><strong>Total Runs:</strong> {stats.totalRuns}</p>
                <p><strong>Successful Runs:</strong> {stats.success}</p>
                <p><strong>Failed Runs:</strong> {stats.failed}</p>
                <p><strong>Success Rate:</strong> {stats.totalRuns > 0 ? Math.round((stats.success / stats.totalRuns) * 100) : 0}%</p>
              </div>
            )}

            {loading && jobRuns.length === 0 && (
              <div className="loading">
                <p>Loading job runs...</p>
              </div>
            )}

            {!loading && jobRuns.length === 0 && selectedJob && (
              <div className="loading">
                <p>No runs found for this job.</p>
              </div>
            )}

            {jobRuns.length > 0 && (
              <div className="table-container">
                <table className="job-table">
                  <thead>
                    <tr>
                      <th>Run ID</th>
                      <th>Status</th>
                      <th>Start Time</th>
                      <th>End Time</th>
                      <th>Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {jobRuns.map((run) => (
                      <tr key={run.run_id}>
                        <td>{run.run_id}</td>
                        <td className={getStatusClassName(run.result_state)}>
                          {run.result_state}
                        </td>
                        <td>{formatTimestamp(run.start_time)}</td>
                        <td>{formatTimestamp(run.end_time)}</td>
                        <td>{formatDuration(run.duration)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {/* KPI Dashboard Tab */}
        {activeTab === "kpis" && (
          <div className="kpi-dashboard">
            {/* KPI Tabs */}
            <div className="kpi-tabs-wrapper">
              <div className="kpi-tabs">
                <button 
                  className={`tab ${activeKpiTab === 'predefined' ? 'active' : ''}`}
                  onClick={() => setActiveKpiTab('predefined')}
                >
                  Predefined KPIs
                </button>
                <button 
                  className={`tab ${activeKpiTab === 'custom' ? 'active' : ''}`}
                  onClick={() => setActiveKpiTab('custom')}
                >
                  Custom Charts
                </button>
              </div>
            </div>

            {/* KPI Controls (shown only for Predefined KPIs) */}
            {activeKpiTab === 'predefined' && (
            <div className="kpi-controls">
              <div className="control-group">
                <label>Time Range:</label>
                <select 
                  value={kpiDateRange} 
                  onChange={(e) => {
                    setKpiDateRange(e.target.value);
                    generateKPIs(allJobRuns);
                  }}
                >
                  <option value="1d">Last 24 Hours</option>
                  <option value="7d">Last 7 Days</option>
                  <option value="30d">Last 30 Days</option>
                </select>
              </div>
              
              <div className="control-group">
                <label>Job Filter:</label>
                <select 
                  value={selectedJobForKpi} 
                  onChange={(e) => {
                    setSelectedJobForKpi(e.target.value);
                    generateKPIs(allJobRuns);
                  }}
                >
                  <option value="all">All Jobs</option>
                  {jobs.map((job) => (
                    <option key={job.job_id} value={job.job_id}>
                      {job.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <button 
                onClick={() => fetchAllJobRuns()}
                disabled={loading}
                className="refresh-btn"
              >
                {loading ? "Refreshing..." : "Refresh Data"}
              </button>
            </div>
            )}

            {loading ? (
              <div className="loading">
                <p>Loading KPI data...</p>
              </div>
            ) : kpis.overview ? (
              <div className="kpi-content">


                {/* Predefined KPIs Content */}
                {activeKpiTab === 'predefined' && (
                  <div className="charts-section">
                    {/* Overview Cards */}
                    <div className="kpi-overview">
                      <div className="kpi-card">
                        <h3>Total Runs</h3>
                        <div className="kpi-value">{kpis.overview.totalRuns}</div>
                      </div>
                      <div className="kpi-card success">
                        <h3>Success Rate</h3>
                        <div className="kpi-value">{kpis.overview.successRate.toFixed(1)}%</div>
                      </div>
                      <div className="kpi-card duration">
                        <h3>Avg Duration</h3>
                        <div className="kpi-value">{formatDuration(kpis.overview.avgDuration)}</div>
                      </div>
                      <div className="kpi-card failed">
                        <h3>Failed Runs</h3>
                        <div className="kpi-value">{kpis.overview.failedRuns}</div>
                      </div>
                    </div>

                    <div className="charts-grid">
                      {/* Success vs Failure Pie Chart */}
                      <div className="chart-container">
                        <h3>Success vs Failure Distribution</h3>
                        <div ref={successFailureRef} style={{ width: '100%', height: '300px' }}>
                        </div>
                      </div>

                      {/* Job Performance Comparison */}
                      <div className="chart-container">
                        <h3>Job Performance Comparison</h3>
                        <div ref={jobPerformanceRef} style={{ width: '100%', height: '300px' }}>
                        </div>
                      </div>

                      {/* Timeline Trend */}
                      <div className="chart-container">
                        <h3>Job Execution Timeline</h3>
                        <div ref={timelineRef} style={{ width: '100%', height: '300px' }}>
                        </div>
                      </div>

                      {/* Success Rate by Job */}
                      <div className="chart-container">
                        <h3>Success Rate by Job</h3>
                        <div ref={successRateRef} style={{ width: '100%', height: '300px' }}>
                        </div>
                      </div>

                      {/* Duration Distribution */}
                      <div className="chart-container">
                        <h3>Duration Distribution</h3>
                        <div ref={durationDistributionRef} style={{ width: '100%', height: '300px' }}>
                        </div>
                      </div>

                      {/* Average Duration by Job */}
                      <div className="chart-container">
                        <h3>Average Duration by Job</h3>
                        <div ref={avgDurationRef} style={{ width: '100%', height: '300px' }}>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Insights Sub-Nav */}
                {activeKpiTab === 'custom' && (
                  <div className="insights-subnav">
                    <button
                      className={insightsMode === 'dashboard' ? 'subnav-btn active' : 'subnav-btn'}
                      onClick={() => setInsightsMode('dashboard')}
                    >
                      KPI Dashboard
                    </button>
                    <button
                      className={insightsMode === 'visualization' ? 'subnav-btn active' : 'subnav-btn'}
                      onClick={() => setInsightsMode('visualization')}
                    >
                      Data Visualization
                    </button>
                  </div>
                )}

                {/* Insights Content */}
                {activeKpiTab === 'custom' && (
                  <div className="charts-section insights-container">
                    {insightsMode === 'dashboard' ? (
                      <KPIDashboardBuilder jobRuns={allJobRuns} />
                    ) : (
                      <DynamicChartBuilder 
                        jobRuns={allJobRuns}
                        onChartCreated={(chartConfig) => {
                          setCustomCharts([...customCharts, chartConfig]);
                        }}
                      />
                    )}
                  </div>
                )}  
              </div>
            ) : (
              <div className="no-data">
                <div className="no-data-content">
                  <h3>No Data Available</h3>
                  <p>Please select different filters or wait for data to be loaded.</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dataflow;