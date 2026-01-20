import React from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import "./DataGovernanceReport.css";

const DataGovernanceReport = ({ onClose }) => {
  const [activeTab, setActiveTab] = React.useState("report");

  const issuesData = [
    { name: 'Level 1', value: 40 },
    { name: 'Level 2', value: 50 },
    { name: 'Level 3', value: 10 },
  ];

  const statusData = [
    { name: 'In Progress', value: 84.0, fill: '#9c59b6' },
    { name: 'Resolved', value: 16.0, fill: '#e94057' },
  ];

  const resolvingTimeData = [
    { name: 'Level 1', value: 13.3, fill: '#9c59b6' },
    { name: 'Level 2', value: 44.0, fill: '#e94057' },
    { name: 'Level 3', value: 42.7, fill: '#4ecdc4' },
  ];

  const COLORS = ['#9c59b6', '#e94057', '#4ecdc4'];

  return (
    <div className="data-governance-container">
      {/* Tab Navigation */}
      {/* <div className="tab-navigation">
        <button
          className={activeTab === "report" ? "active-tab" : ""}
          onClick={() => setActiveTab("report")}
        >
          Data Governance Report
        </button>
        <button
          className={activeTab === "html" ? "active-tab" : ""}
          onClick={() => setActiveTab("html")}
        >
          Additional Info
        </button>
        <button
          className={activeTab === "lineage" ? "active-tab" : ""}
          onClick={() => setActiveTab("lineage")}
        >
          Lineage
        </button>
      </div> */}

      <div className="tab-navigation">
        <button
          className={activeTab === "report" ? "active-tab" : ""}
          onClick={() => setActiveTab("report")}
        >
          Data Governance Report
        </button>

        <button
          className={activeTab === "lineage" ? "active-tab" : ""}
          onClick={() => setActiveTab("lineage")}
        >
          Lineage
        </button>
      </div>

      {/* Data Governance Report */}
      {activeTab === "report" && (
        <>
          <div className="data-governance-header">
            <h1>DATA GOVERNANCE</h1>
          </div>

          <div className="charts-container">
            <div className="chart-wrapper">
              <h2>Key Performance Indicators</h2>

              <div className="data-cards">
                <div className="data-card"><h3>Total Delivered Countries</h3><p className="data-value">2</p></div>
                <div className="data-card"><h3>Total Delivered Customers</h3><p className="data-value">188</p></div>
                <div className="data-card"><h3>Total Delivered Categories</h3><p className="data-value">188</p></div>
              </div>

              <div className="data-cards">
                <div className="data-card"><h3>Total Trans. Harmonized</h3><p className="data-value">188</p></div>
                <div className="data-card"><h3>Total Value Harmonized</h3><p className="data-value">$2B</p></div>
                <div className="data-card"><h3>Total Volume Harmonized</h3><p className="data-value">$190B</p></div>
              </div>
            </div>
          </div>

          <div className="data-quality-container">
            <div className="chart-wrapper data-quality-wrapper">
              <h2>Data Quality Health</h2>
              <div className="data-quality-health">
                <div className="growth-indicator">
                  <span>20%</span>
                  <span className="triangle up"></span>
                </div>
                <div className="kpi-note">50% Across 20 KPIs for Q1-Q2</div>
              </div>
            </div>

            <div className="chart-wrapper data-quality-wrapper">
              <h2>Data Quality Scorecard</h2>
              <div className="date-indicator">As of Nov 2023</div>

              <div className="scorecard-grid">
                <div className="scorecard-item"><div className="scorecard-label">Completeness</div><div className="scorecard-value">97.5%</div><div className="growth">↑ 0.5%</div></div>
                <div className="scorecard-item"><div className="scorecard-label">Uniqueness</div><div className="scorecard-value">99%</div><div className="growth">↑ 2.75%</div></div>
                <div className="scorecard-item"><div className="scorecard-label">Consistency</div><div className="scorecard-value">100%</div><div className="growth">↑ 0.73%</div></div>
                <div className="scorecard-item"><div className="scorecard-label">Accuracy</div><div className="scorecard-value">99.9%</div><div className="growth">↑ 0.89%</div></div>
              </div>
            </div>
          </div>

          <div className="bottom-charts-container">
            <div className="chart-wrapper bottom-chart-wrapper">
              <h2>Number of Issues by Ticket Level</h2>
              {/* <ResponsiveContainer width="100%" height={200}>
                <BarChart data={issuesData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(value) => [`${value}%`, 'Value']} />
                  <Bar dataKey="value">
                    {issuesData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer> */}
              <ResponsiveContainer width="100%" height={300}>  // Fixed height instead of 100%
    {renderHeader}
    <BarChart {...CommonProps}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E1DFDD" />
        {renderAxisLabels}
        <Tooltip content={<CustomTooltip />} cursor={{fill: '#F3F2F1'}} />
        {showLegend && <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />}
        {numericYColumns.map((col, i) => (
            <Bar key={col} dataKey={col} name={col} fill={numericYColumns.length > 1 ? COLORS[i % COLORS.length] : undefined} radius={[2, 2, 0, 0]}>
                {numericYColumns.length === 1 && processedData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
                {numericYColumns.length === 1 && <LabelList dataKey={col} position="top" fontSize={10} fill="#605E5C" />}
            </Bar>
        ))}
    </BarChart>
</ResponsiveContainer>
              <div className="kpi-note">600 Total Issues overall</div>
            </div>

            <div className="chart-wrapper bottom-chart-wrapper">
              <h2>Avg. Ticket Status Distribution</h2>
              {/* <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%" cy="50%"
                    innerRadius={35}
                    outerRadius={60}
                    paddingAngle={0}
                    dataKey="value"
                    labelLine={false}
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} stroke={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value}%`, 'Value']} />
                </PieChart>
              </ResponsiveContainer> */}
              <ResponsiveContainer width="100%" height={300}>  // Fixed height instead of 100%
    {renderHeader}
    <BarChart {...CommonProps}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E1DFDD" />
        {renderAxisLabels}
        <Tooltip content={<CustomTooltip />} cursor={{fill: '#F3F2F1'}} />
        {showLegend && <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />}
        {numericYColumns.map((col, i) => (
            <Bar key={col} dataKey={col} name={col} fill={numericYColumns.length > 1 ? COLORS[i % COLORS.length] : undefined} radius={[2, 2, 0, 0]}>
                {numericYColumns.length === 1 && processedData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
                {numericYColumns.length === 1 && <LabelList dataKey={col} position="top" fontSize={10} fill="#605E5C" />}
            </Bar>
        ))}
    </BarChart>
</ResponsiveContainer>
              <div className="pie-center-label">
                <div className="main-value">84.0%</div>
                <div className="sub-value">16.0%</div>
              </div>
            </div>

            <div className="chart-wrapper bottom-chart-wrapper">
              <h2>Avg. Resolving Time across levels</h2>
              {/* <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={resolvingTimeData}
                    cx="50%" cy="50%"
                    innerRadius={35}
                    outerRadius={60}
                    paddingAngle={0}
                    dataKey="value"
                    labelLine={false}
                  >
                    {resolvingTimeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} stroke={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value}%`, 'Value']} />
                </PieChart>
              </ResponsiveContainer> */}
              <ResponsiveContainer width="100%" height={300}>  // Fixed height instead of 100%
    {renderHeader}
    <BarChart {...CommonProps}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E1DFDD" />
        {renderAxisLabels}
        <Tooltip content={<CustomTooltip />} cursor={{fill: '#F3F2F1'}} />
        {showLegend && <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />}
        {numericYColumns.map((col, i) => (
            <Bar key={col} dataKey={col} name={col} fill={numericYColumns.length > 1 ? COLORS[i % COLORS.length] : undefined} radius={[2, 2, 0, 0]}>
                {numericYColumns.length === 1 && processedData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
                {numericYColumns.length === 1 && <LabelList dataKey={col} position="top" fontSize={10} fill="#605E5C" />}
            </Bar>
        ))}
    </BarChart>
</ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      {/* Lineage Tab */}
      {activeTab === "lineage" && (
        <div className="lineage-tab-container">
          <h2>Lineage View</h2>
          <iframe
            src="/lineage.html"
            title="Data Lineage"
            style={{ width: '100%', height: '600px', border: 'none' }}
          ></iframe>
        </div>
      )}
      
      {/* Additional Info Tab */}
      {activeTab === "html" && (
        <div className="additional-html-container">
          <h2>Additional HTML Section</h2>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Field</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Country</td><td>Represents the region of data delivery</td></tr>
              <tr><td>Customer</td><td>End client or recipient of the data</td></tr>
            </tbody>
          </table>
        </div>
      )}

      
    </div>
  );
};

export default DataGovernanceReport;
