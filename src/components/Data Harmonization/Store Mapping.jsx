import React, { useState } from "react";
import "./StoreMapping.css";

const StoreMapping = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState("MAPPING");
  const [activeMappingSubTab, setActiveMappingSubTab] = useState("KEY_BASED");
  const [columnType, setColumnType] = useState("Numerical");
  const [planoColumn, setPlanoColumn] = useState("Unnamed: 0");
  const [siteColumn, setSiteColumn] = useState("Unnamed: 0");
  const [textPlanoColumn, setTextPlanoColumn] = useState("prod_name");
  const [textSiteColumn, setTextSiteColumn] = useState("prod_name");
  const [mappingPerformed, setMappingPerformed] = useState({
    key: false,
    name: false
  });

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleMappingSubTabChange = (subTab) => {
    setActiveMappingSubTab(subTab);
  };

  const handleKeyBasedMapping = () => {
    console.log("Performing Key Based Mapping");
    setMappingPerformed(prev => ({...prev, key: true}));
    // Implement actual mapping logic here
  };

  const handleNameBasedMapping = () => {
    console.log("Performing Name Based Mapping");
    setMappingPerformed(prev => ({...prev, name: true}));
    // Implement actual mapping logic here
  };

  const checkMappingPercentage = () => {
    console.log("Checking mapping percentage");
    // Implement logic to check and display mapping percentage
  };

  // Render content based on active tab
  const renderContent = () => {
    if (activeTab === "MAPPING") {
      return (
        <>
          <div className="mapping-subtabs">
            <div 
              className={`subtab ${activeMappingSubTab === "KEY_BASED" ? "active" : ""}`} 
              onClick={() => handleMappingSubTabChange("KEY_BASED")}
            >
              KEY_BASED
            </div>
            <div 
              className={`subtab ${activeMappingSubTab === "NAME_BASED" ? "active" : ""}`} 
              onClick={() => handleMappingSubTabChange("NAME_BASED")}
            >
              NAME_BASED
            </div>
            <div 
              className={`subtab ${activeMappingSubTab === "SIMILARITY_BASED" ? "active" : ""}`} 
              onClick={() => handleMappingSubTabChange("SIMILARITY_BASED")}
            >
              SIMILARITY_BASED
            </div>
            <div 
              className={`subtab ${activeMappingSubTab === "MANUAL_MAPPING" ? "active" : ""}`} 
              onClick={() => handleMappingSubTabChange("MANUAL_MAPPING")}
            >
              MANUAL_MAPPING
            </div>
            <div 
              className={`subtab ${activeMappingSubTab === "OPEN_AI" ? "active" : ""}`} 
              onClick={() => handleMappingSubTabChange("OPEN_AI")}
            >
              OPEN_AI
            </div>
          </div>

          {renderMappingSubTabContent()}
        </>
      );
    } else if (activeTab === "FINAL_DATAFRAME") {
      return (
        <div className="final-dataframe-container">
          {/* Empty container for final dataframe */}
          <div style={{ padding: "20px", textAlign: "center", color: "#888" }}>
            Final dataframe will be displayed here after mapping is complete
          </div>
        </div>
      );
    }
  };

  // Render content for mapping subtabs
  const renderMappingSubTabContent = () => {
    switch (activeMappingSubTab) {
      case "KEY_BASED":
        return (
          <div className="mapping-section">
            <div className="column-type-selection">
              <p>Choose column type for Key Based Mapping</p>
              <select 
                value={columnType} 
                onChange={(e) => setColumnType(e.target.value)}
                className="dropdown-select"
              >
                <option value="Numerical">Numerical</option>
                <option value="Text">Text</option>
                <option value="Date">Date</option>
              </select>
            </div>

            <div className="column-selection-row">
              <div className="column-selection">
                <p>Choose a numerical column from plano df</p>
                <select 
                  value={planoColumn} 
                  onChange={(e) => setPlanoColumn(e.target.value)}
                  className="dropdown-select"
                >
                  <option value="Unnamed: 0">Unnamed: 0</option>
                  <option value="store_id">store_id</option>
                  <option value="location_id">location_id</option>
                </select>
              </div>

              <div className="column-selection">
                <p>Choose a numerical column from site df</p>
                <select 
                  value={siteColumn} 
                  onChange={(e) => setSiteColumn(e.target.value)}
                  className="dropdown-select"
                >
                  <option value="Unnamed: 0">Unnamed: 0</option>
                  <option value="store_id">store_id</option>
                  <option value="location_id">location_id</option>
                </select>
              </div>
            </div>

            <button 
              className="mapping-button" 
              onClick={handleKeyBasedMapping}
            >
              Perform Key_based_mapping
            </button>
          </div>
        );
      case "NAME_BASED":
        return (
          <div className="mapping-section">
            <div className="column-selection-row">
              <div className="column-selection">
                <p>Choose a text column from plano df</p>
                <select 
                  value={textPlanoColumn} 
                  onChange={(e) => setTextPlanoColumn(e.target.value)}
                  className="dropdown-select"
                >
                  <option value="prod_name">prod_name</option>
                  <option value="store_name">store_name</option>
                  <option value="location_name">location_name</option>
                </select>
              </div>

              <div className="column-selection">
                <p>Choose a text column from site df</p>
                <select 
                  value={textSiteColumn} 
                  onChange={(e) => setTextSiteColumn(e.target.value)}
                  className="dropdown-select"
                >
                  <option value="prod_name">prod_name</option>
                  <option value="store_name">store_name</option>
                  <option value="location_name">location_name</option>
                </select>
              </div>
            </div>

            <button 
              className="mapping-button" 
              onClick={handleNameBasedMapping}
            >
              Perform Name based mapping
            </button>

            <button 
              className="mapping-button check-mapping-button" 
              onClick={checkMappingPercentage}
            >
              Check for mapping % from key and name based mapping
            </button>
          </div>
        );
      case "SIMILARITY_BASED":
        return (
          <div className="mapping-section">
            <div className="warning-message">
              Please perform Key_based_mapping and name based mapping first before performing similarity based mapping
            </div>

            <button className="mapping-button check-mapping-button">
              check mapping %
            </button>
          </div>
        );
      case "MANUAL_MAPPING":
        return (
          <div className="mapping-section">
            <p>Manual mapping interface will appear here</p>
          </div>
        );
      case "OPEN_AI":
        return (
          <div className="mapping-section">
            <p>OpenAI-assisted mapping interface will appear here</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="store-mapping-container">
      <div className="store-mapping-header">
        <h2>Store Mapping</h2>
        
      </div>

      <div className="store-mapping-content">
        <div className="mapping-tabs">
          <div 
            className={`tab ${activeTab === "MAPPING" ? "active" : ""}`} 
            onClick={() => handleTabChange("MAPPING")}
          >
            MAPPING
          </div>
          <div 
            className={`tab ${activeTab === "FINAL_DATAFRAME" ? "active" : ""}`} 
            onClick={() => handleTabChange("FINAL_DATAFRAME")}
          >
            FINAL_DATAFRAME
          </div>
        </div>

        {renderContent()}
      </div>
    </div>
  );
};

export default StoreMapping;
