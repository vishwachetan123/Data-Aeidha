import React from 'react';

const KPIDashboardBuilder = ({ jobRuns }) => {
  // Calculate some basic KPIs from jobRuns
  const totalRuns = jobRuns.length;
  const successRuns = jobRuns.filter(run => run.result_state === 'SUCCESS').length;
  const failedRuns = jobRuns.filter(run => run.result_state === 'FAILED').length;
  const successRate = totalRuns > 0 ? (successRuns / totalRuns * 100).toFixed(1) : 0;

  return (
    <div className="kpi-dashboard-builder">
      <h3>KPI Dashboard</h3>
      <div className="kpi-cards">
        <div className="kpi-card">
          <h4>Total Runs</h4>
          <div className="kpi-value">{totalRuns}</div>
        </div>
        <div className="kpi-card">
          <h4>Success Rate</h4>
          <div className="kpi-value">{successRate}%</div>
        </div>
        <div className="kpi-card">
          <h4>Failed Runs</h4>
          <div className="kpi-value">{failedRuns}</div>
        </div>
      </div>
      <div className="kpi-details">
        <p>Detailed KPI visualization will be implemented here.</p>
      </div>
    </div>
  );
};

export default KPIDashboardBuilder;
