import React, { useState } from "react";
import "./ProductMapping.css";

const ProductMapping = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState("Attribute Extraction");
  const [activeUploadOption, setActiveUploadOption] = useState("Use Path");
  const [directoryPath, setDirectoryPath] = useState("");
  const [showDropZone, setShowDropZone] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [showUploadedMetadata, setShowUploadedMetadata] = useState(false);

  // Handle tab change
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  // Handle upload option change
  const handleUploadOptionChange = (option) => {
    setActiveUploadOption(option);
    setShowDropZone(option === "Browse from Local");
  };

  // Handle directory path input change
  const handleDirectoryPathChange = (e) => {
    setDirectoryPath(e.target.value);
  };

  // Handle import button click
  const handleImport = () => {
    if (directoryPath.trim() !== "") {
      console.log(`Importing from directory: ${directoryPath}`);
      // In a real app, you would process the directory path here
    } else {
      alert("Please enter a directory path first");
    }
  };

  // Handle file drop
  const handleDrop = (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    
    // Filter for accepted file types
    const validFiles = files.filter(file => {
      const fileExtension = file.name.split('.').pop().toLowerCase();
      return ['xlsx', 'xls', 'csv'].includes(fileExtension);
    });
    
    if (validFiles.length > 0) {
      setUploadedFiles(prev => [...prev, ...validFiles]);
    }
  };

  // Handle browse files button click
  const handleBrowseFiles = () => {
    document.getElementById('file-input').click();
  };

  // Handle file selection via browse button
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      setUploadedFiles(prev => [...prev, ...files]);
    }
  };

  // Prevent default behavior for drag over
  const handleDragOver = (e) => {
    e.preventDefault();
  };

  // Toggle display of uploaded metadata
  const toggleUploadedMetadata = () => {
    setShowUploadedMetadata(!showUploadedMetadata);
  };

  return (
    <div className="product-mapping-container">
      <div className="header">
        <h2>Product Mapping</h2>
        
      </div>

      <div className="tabs-container">
        <div 
          className={`tab ${activeTab === "Attribute Extraction" ? "active" : ""}`}
          onClick={() => handleTabChange("Attribute Extraction")}
        >
          Attribute Extraction
        </div>
        <div 
          className={`tab ${activeTab === "Product_Mapping" ? "active" : ""}`}
          onClick={() => handleTabChange("Product_Mapping")}
        >
          Product_Mapping
        </div>
        <div 
          className={`tab ${activeTab === "Final_product_sdm_creation" ? "active" : ""}`}
          onClick={() => handleTabChange("Final_product_sdm_creation")}
        >
          Final_product_sdm_creation
        </div>
      </div>

      {activeTab === "Attribute Extraction" && (
        <div className="tab-content">
          <div className="instruction-panel">
            <p>Choose option to upload metadata.</p>
          </div>

          <div className="upload-options-container">
            <div className="upload-tabs">
              <div 
                className={`upload-tab ${activeUploadOption === "Use Path" ? "active" : ""}`}
                onClick={() => handleUploadOptionChange("Use Path")}
              >
                Use Path
              </div>
              <div 
                className={`upload-tab ${activeUploadOption === "Browse from Local" ? "active" : ""}`}
                onClick={() => handleUploadOptionChange("Browse from Local")}
              >
                Browse from Local
              </div>
            </div>

            {activeUploadOption === "Use Path" && (
              <div className="path-input-container">
                <h3>Load files from a local directory</h3>
                <p>Enter the directory path:</p>
                <input 
                  type="text" 
                  className="directory-path-input"
                  value={directoryPath}
                  onChange={handleDirectoryPathChange}
                  placeholder="/path/to/directory"
                />
                <button 
                  className="import-button"
                  onClick={handleImport}
                >
                  Import
                </button>
              </div>
            )}

            {activeUploadOption === "Browse from Local" && (
              <div className="browse-files-container">
                <p>Please upload Category, Brand, segment, variant, manufacturer metadata files</p>
                <div 
                  className="drop-zone"
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                >
                  <div className="upload-icon">
                    <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" strokeWidth="1" fill="none">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                      <polyline points="17 8 12 3 7 8"></polyline>
                      <line x1="12" y1="3" x2="12" y2="15"></line>
                    </svg>
                  </div>
                  <div className="drop-text">
                    <p>Drag and drop files here</p>
                    <p className="file-limit">Limit 200MB per file • XLSX, XLS, CSV</p>
                  </div>
                  <button className="browse-button" onClick={handleBrowseFiles}>
                    Browse files
                  </button>
                  <input 
                    id="file-input" 
                    type="file" 
                    accept=".xlsx,.xls,.csv" 
                    multiple 
                    style={{ display: 'none' }}
                    onChange={handleFileSelect}
                  />
                </div>

                {uploadedFiles.length > 0 && (
                  <div className="uploaded-files-section">
                    <div className="toggle-metadata" onClick={toggleUploadedMetadata}>
                      <span>Show/hide the uploaded metadata</span>
                      <span className={`arrow ${showUploadedMetadata ? 'up' : 'down'}`}>
                        <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none">
                          <polyline points={showUploadedMetadata ? "18 15 12 9 6 15" : "6 9 12 15 18 9"}></polyline>
                        </svg>
                      </span>
                    </div>
                    
                    {showUploadedMetadata && (
                      <div className="files-list">
                        <h4>Uploaded Files:</h4>
                        <ul>
                          {uploadedFiles.map((file, index) => (
                            <li key={index}>
                              {file.name} ({(file.size / 1024).toFixed(1)} KB)
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "Product_Mapping" && (
        <div className="tab-content">
          <div className="placeholder-message">
            <p>Product Mapping functionality will be implemented in a future update.</p>
          </div>
        </div>
      )}

      {activeTab === "Final_product_sdm_creation" && (
        <div className="tab-content">
          <div className="placeholder-message">
            <p>Final product SDM creation functionality will be implemented in a future update.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductMapping;