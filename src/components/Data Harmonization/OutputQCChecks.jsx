import React, { useState } from "react";
import "./OutputQCChecks.css";

const OutputQCChecks = ({ onClose }) => {
  const [showFileContents, setShowFileContents] = useState(false);
  const [showDetailedResults, setShowDetailedResults] = useState(false);
  const [selectedFile, setSelectedFile] = useState("existing_store_sdm_masked.csv");

  // Mock data for the QC check cards
  const checkResults = [
    { id: 1, name: "Zero Length Check", status: "SUCCESS" },
    { id: 2, name: "Null Check", status: "FAILED" },
    { id: 3, name: "Total Sales Harmonized", status: "SUCCESS" },
    { id: 4, name: "One-to-One Check", status: "FAILED" },
    { id: 5, name: "DPK Uniqueness", status: "SUCCESS" },
    { id: 6, name: "Case Inconsistency Check", status: "FAILED" },
  ];

  // Mock data for the detailed results table
  const detailedResults = [
    {
      id: 0,
      type: "Zero Length Check",
      status: "SUCCESS",
      result: "sa_panda_prod_sdm_dummy.csv: The length is 10000 rows\nexisting_store_sdm_masked.csv: The length is 178 rows"
    },
    {
      id: 1,
      type: "One-to-One Check",
      status: "FAILED",
      result: "sa_panda_prod_sdm_dummy.csv: ONE-ONE RELATION is not maintained\nexisting_store_sdm_masked.csv: ONE-ONE RELATION is not maintained in product part"
    },
    {
      id: 2,
      type: "Null Check",
      status: "FAILED",
      result: "sa_panda_prod_sdm_dummy.csv: country_code, country_name, category_name, sku_code, sku_name, prod_key, prod_name, manufacturer, segment, brand, height, width, depth, stat_unit_factor, attr_key, attr_value have nulls\nexisting_store_sdm_masked.csv: address_details, latitude, longitude have nulls"
    },
    {
      id: 3,
      type: "DPK Uniqueness",
      status: "SUCCESS",
      result: "sa_panda_prod_sdm_dummy.csv: [Error] data_provider_key column not found\nexisting_store_sdm_masked.csv: All DPK values are the same"
    },
    {
      id: 4,
      type: "Total Sales Harmonized",
      status: "SUCCESS",
      result: "sa_panda_prod_sdm_dummy.csv: [Error] 6M_total_sales column not found\nexisting_store_sdm_masked.csv: Total sales: 2056888275"
    },
    {
      id: 5,
      type: "Case Inconsistency Check",
      status: "FAILED",
      result: "sa_panda_prod_sdm_dummy.csv: attr_value have inconsistency in case\nexisting_store_sdm_masked.csv: country_name, customer_name, store_code, store_name, banner_name, channel_name have inconsistency in case"
    }
  ];

  // Mock data for the table display
  const tableData = [
    { id: 1, data_provider_key: "10,000,100,296,221", country_code: "SA", country_name: "country_name_1", customer_name: "customer_name_1", site_key: "30,000,034,322,514", site_name: "HM NO 40016 AL NA" },
    { id: 2, data_provider_key: "10,000,100,296,221", country_code: "SA", country_name: "country_name_1", customer_name: "customer_name_1", site_key: "30,000,034,322,602", site_name: "SM NO 140 RIYADH AL" },
    { id: 3, data_provider_key: "10,000,100,296,221", country_code: "SA", country_name: "country_name_1", customer_name: "customer_name_1", site_key: "30,000,034,322,553", site_name: "SM NO 164 AL NAR." },
    { id: 4, data_provider_key: "10,000,100,296,221", country_code: "SA", country_name: "country_name_1", customer_name: "customer_name_1", site_key: "30,000,034,322,729", site_name: "SM NO 161 AL MONE" },
    { id: 5, data_provider_key: "10,000,100,296,221", country_code: "SA", country_name: "country_name_1", customer_name: "customer_name_1", site_key: "30,000,034,322,682", site_name: "SM NO 131 AL DAR" },
    { id: 6, data_provider_key: "10,000,100,296,221", country_code: "SA", country_name: "country_name_1", customer_name: "customer_name_1", site_key: "30,000,034,322,692", site_name: "HM NO 70004 MUH" },
    { id: 7, data_provider_key: "10,000,100,296,221", country_code: "SA", country_name: "country_name_1", customer_name: "customer_name_1", site_key: "30,000,034,322,551", site_name: "HM NO 10023 RIYAD" },
    { id: 8, data_provider_key: "10,000,100,296,221", country_code: "SA", country_name: "country_name_1", customer_name: "customer_name_1", site_key: "30,000,034,322,642", site_name: "SM NO 705 JIZAN AB" },
    { id: 9, data_provider_key: "10,000,100,296,221", country_code: "SA", country_name: "country_name_1", customer_name: "customer_name_1", site_key: "30,000,034,322,562", site_name: "SM NO 316 AL KHAI" },
    { id: 10, data_provider_key: "10,000,100,296,221", country_code: "SA", country_name: "country_name_1", customer_name: "customer_name_1", site_key: "30,000,456,356,049", site_name: "SM NO 422 TAYBA M" }
  ];

  const toggleFileContents = () => {
    setShowFileContents(!showFileContents);
  };

  const toggleDetailedResults = () => {
    setShowDetailedResults(!showDetailedResults);
  };

  const handleFileChange = (e) => {
    setSelectedFile(e.target.value);
  };

  return (
    <div className="output-qc-container">
      <div className="output-qc-header" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px',
        width: '100%',
        position: 'sticky',
        top: '60px',
        background: '#fff',
        zIndex: 10,
        padding: '15px 0',
        borderBottom: '1px solid #eee',
        marginTop: 0
      }}>
        <h2>Data Quality Checks</h2>
      </div>

      <p className="instruction-text">
        Select files from the dropdown to view the contents and run data quality checks.
      </p>

      <div className="collapsible-section">
        <div className="collapsible-header" onClick={toggleFileContents}>
          <h3>Show/Hide Uploaded File Contents</h3>
          <span className={`arrow ${showFileContents ? "up" : "down"}`}>
            ▼
          </span>
        </div>
        {showFileContents && (
          <div className="file-contents-area">
            <div className="file-selection">
              <p>Select a file:</p>
              <select 
                value={selectedFile} 
                onChange={handleFileChange}
                className="file-dropdown"
              >
                <option value="existing_store_sdm_masked.csv">existing_store_sdm_masked.csv</option>
                <option value="sa_panda_prod_sdm_dummy.csv">sa_panda_prod_sdm_dummy.csv</option>
              </select>
            </div>
            
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th></th>
                    <th>data_provider_key</th>
                    <th>country_code</th>
                    <th>country_name</th>
                    <th>customer_name</th>
                    <th>site_key</th>
                    <th>site_name</th>
                  </tr>
                </thead>
                <tbody>
                  {tableData.map(row => (
                    <tr key={row.id}>
                      <td>{row.id}</td>
                      <td>{row.data_provider_key}</td>
                      <td>{row.country_code}</td>
                      <td>{row.country_name}</td>
                      <td>{row.customer_name}</td>
                      <td>{row.site_key}</td>
                      <td>{row.site_name}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <div className="results-grid">
        {checkResults.map((check) => (
          <div
            key={check.id}
            className={`result-card ${
              check.status === "SUCCESS" ? "success" : "failed"
            }`}
          >
            <h4>{check.name}</h4>
            <div className="status">
              <p className={check.status === "SUCCESS" ? "success-text" : "failed-text"}>
                {check.status}
              </p>
              {check.status === "FAILED" && check.id === 6 && (
                <span className="link-icon">⚙</span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="collapsible-section detailed-results-section">
        <div className="collapsible-header" onClick={toggleDetailedResults}>
          <h3>Show/hide detailed results</h3>
          <span className={`arrow ${showDetailedResults ? "up" : "down"}`}>
            ▼
          </span>
        </div>
        {showDetailedResults && (
          <div className="detailed-results">
            <table className="detailed-table">
              <thead>
                <tr>
                  <th></th>
                  <th>Check Type</th>
                  <th>Status</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {detailedResults.map(item => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.type}</td>
                    <td className={item.status === "SUCCESS" ? "success-cell" : "failed-cell"}>
                      {item.status}
                    </td>
                    <td>
                      {item.result.split('\n').map((line, i) => (
                        <div key={i}>{line}</div>
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default OutputQCChecks;