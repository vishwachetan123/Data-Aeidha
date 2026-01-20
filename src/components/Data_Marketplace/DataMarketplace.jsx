import React, { useState, useEffect } from "react";
import "./DataMarketplace.css";

import axios from "axios";

const generateSvgDataUri = (text) => {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 400 200">
      <rect width="100%" height="100%" fill="#2d3e50" />
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="36px" font-weight="bold" fill="#ffffff">
        ${text}
      </text>
    </svg>
  `;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
};

const SearchIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="11" cy="11" r="8"></circle>
    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </svg>
);

const FilterIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
  </svg>
);

const RefreshIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M23 4v6h-6"></path>
    <path d="M1 20v-6h6"></path>
    <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"></path>
  </svg>
);

const DatabaseIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
    <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path>
    <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path>
  </svg>
);

const DataMarketplace = () => {
  const [marketplaceItems, setMarketplaceItems] = useState([]);
  const [categories, setCategories] = useState(["All"]);
  const [uniqueProviders, setUniqueProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedProviders, setSelectedProviders] = useState([]);
  const [minRating, setMinRating] = useState(0);
  const [selectedDateFilter, setSelectedDateFilter] = useState("All");
  const [selectedItem, setSelectedItem] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isFetchingFromDB, setIsFetchingFromDB] = useState(false);
  const [isSampleModalOpen, setIsSampleModalOpen] = useState(false);
  const [sampleData, setSampleData] = useState(null);
  const [loadingSample, setLoadingSample] = useState(false);
  const [loadingSampleId, setLoadingSampleId] = useState(null);

  const fetchData = async () => {
    try {
      const response = await axios.get("http://localhost:8000/datamarketplace");
      const processedData = response.data.map((item, index) => ({
        ...item,
        type: index < 4 ? "Dataset" : "Solution", // simple tag just for display
        imageUrl: `https://placehold.co/60x60/e2e8f0/475569?text=${item.provider?.charAt(
          0
        ) || 'D'}`,
      }));
      setMarketplaceItems(processedData);
      setCategories(["All", ...new Set(response.data.map((item) => item.category).filter(Boolean))]);
      setUniqueProviders([...new Set(response.data.map((item) => item.provider).filter(Boolean))]);
    } catch (err) {
      setError("Failed to fetch data. Please ensure the backend server is running.");
      console.error(err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
      setIsFetchingFromDB(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchData();
  };

  const handleFetchFromDB = async () => {
    setIsFetchingFromDB(true);
    await fetchData();
  };

  const handleViewSample = async (item, event) => {
    event.stopPropagation(); // Prevent card click
    setLoadingSampleId(item.id);
    try {
      const response = await axios.get(`http://localhost:8000/datamarketplace/${item.id}/sample`);
      setSampleData(response.data);
      setIsSampleModalOpen(true);
    } catch (err) {
      console.error("Failed to fetch sample data:", err);
      alert("Failed to fetch sample data");
    } finally {
      setLoadingSampleId(null);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const resetFilters = () => {
    setSelectedProviders([]);
    setMinRating(0);
    setSelectedDateFilter("All");
    setIsFilterOpen(false);
  };

  const handleProviderToggle = (provider) => {
    setSelectedProviders((prev) =>
      prev.includes(provider) ? prev.filter((p) => p !== provider) : [...prev, provider]
    );
  };

  const filteredItems = marketplaceItems.filter((item) => {
    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;
    const matchesSearch =
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.provider.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProvider =
      selectedProviders.length === 0 || selectedProviders.includes(item.provider);
    const matchesRating = item.rating >= minRating;

    // Date filtering logic
    const matchesDate = () => {
      if (selectedDateFilter === "All") return true;

      const itemDate = new Date(item.createdAt || item.created_at);
      const now = new Date();

      switch (selectedDateFilter) {
        case "Latest":
          // Items created in the last 7 days
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          return itemDate >= weekAgo;
        case "This Month":
          // Items created this month
          return itemDate.getMonth() === now.getMonth() && itemDate.getFullYear() === now.getFullYear();
        case "This Year":
          // Items created this year
          return itemDate.getFullYear() === now.getFullYear();
        case "Older":
          // Items created more than 30 days ago
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          return itemDate < monthAgo;
        default:
          return true;
      }
    };

    return matchesCategory && matchesSearch && matchesProvider && matchesRating && matchesDate();
  });

  const handleCardClick = (item) => {
    setSelectedItem(item);
    setIsDetailModalOpen(true);
  };

  const closeDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedItem(null);
  };

  const closeSampleModal = () => {
    setIsSampleModalOpen(false);
    setSampleData(null);
  };

  if (loading) {
    return <div className="marketplace-container"><h1>Loading...</h1></div>;
  }

  if (error) {
    return <div className="marketplace-container"><h1>{error}</h1></div>;
  }

  return (
    <div className="marketplace-container">
      <header className="marketplace-header">
        <h1>CG&amp;S Data Marketplace</h1>
        <p>
          Discover curated master data, syndicated feeds, POS and supply chain data
          products to power CG&amp;S analytics, RGM and AI use cases.
        </p>
      </header>

      <div className="marketplace-controls-container">
        <div className="search-wrapper">
          <SearchIcon />
          <input
            type="text"
            placeholder="Search data products, providers, or domains..."
            className="marketplace-search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button
          className="btn btn-secondary btn-filters"
          onClick={() => setIsFilterOpen(true)}
        >
          <FilterIcon />
          <span>Filters</span>
        </button>
        <button
          className={`btn btn-refresh ${isRefreshing ? 'spinning' : ''}`}
          onClick={handleRefresh}
          disabled={isRefreshing}
          title="Refresh data products"
        >
          <RefreshIcon />
          <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
        </button>
        <button
          className={`btn btn-fetch-db ${isFetchingFromDB ? 'spinning' : ''}`}
          onClick={handleFetchFromDB}
          disabled={isFetchingFromDB}
          title="Fetch data products from database"
        >
          <DatabaseIcon />
          <span>{isFetchingFromDB ? 'Fetching...' : 'Fetch from DB'}</span>
        </button>
      </div>

      <div className="marketplace-categories">
        {categories.map((category) => (
          <button
            key={category}
            className={`category-tab ${selectedCategory === category ? "active" : ""}`}
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      <main className="marketplace-grid">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="marketplace-card"
            onClick={() => handleCardClick(item)}
          >
            <div className="card-header">
              <img
                src={item.imageUrl}
                alt={`${item.provider} logo`}
                className="provider-logo"
              />
              <span className="card-type-tag">{item.type}</span>
            </div>
            <div className="card-body">
              <h3 className="card-title">{item.title}</h3>
              <p className="card-provider">By {item.provider}</p>
              <p className="card-description">{item.description}</p>
            </div>
            <div className="card-footer">
              <div className="card-rating">
                <span>⭐ {item.rating}</span>
                <span className="reviews">({item.reviews} reviews)</span>
              </div>
            </div>
          </div>
        ))}
      </main>

      {isFilterOpen && (
        <div
          className="filter-modal-overlay"
          onClick={() => setIsFilterOpen(false)}
        >
          <div className="filter-modal" onClick={(e) => e.stopPropagation()}>
            <div className="filter-modal-header">
              <h2>Filter Options</h2>
              <button
                onClick={() => setIsFilterOpen(false)}
                className="close-btn"
              >
                &times;
              </button>
            </div>
            <div className="filter-modal-body">
              <div className="filter-section">
                <h4>By Provider</h4>
                <div className="filter-options-grid">
                  {uniqueProviders.map((provider) => (
                    <label key={provider} className="filter-checkbox">
                      <input
                        type="checkbox"
                        checked={selectedProviders.includes(provider)}
                        onChange={() => handleProviderToggle(provider)}
                      />
                      {provider}
                    </label>
                  ))}
                </div>
              </div>
              <div className="filter-section">
                <h4>By Rating</h4>
                <div className="filter-options-rating">
                  {[4, 3, 2, 1].map((rating) => (
                    <label key={rating} className="filter-radio">
                      <input
                        type="radio"
                        name="rating"
                        checked={minRating === rating}
                        onChange={() => setMinRating(rating)}
                      />
                      {rating}+ Stars
                    </label>
                  ))}
                </div>
              </div>
              <div className="filter-section">
                <h4>By Date Created</h4>
                <div className="filter-options-rating">
                  {["All", "Latest", "This Month", "This Year", "Older"].map((dateFilter) => (
                    <label key={dateFilter} className="filter-radio">
                      <input
                        type="radio"
                        name="dateFilter"
                        checked={selectedDateFilter === dateFilter}
                        onChange={() => setSelectedDateFilter(dateFilter)}
                      />
                      {dateFilter}
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="filter-modal-footer">
              <button className="btn btn-secondary" onClick={resetFilters}>
                Clear All
              </button>
              <button
                className="btn btn-primary"
                onClick={() => setIsFilterOpen(false)}
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {isDetailModalOpen && selectedItem && (
        <div className="detail-modal-overlay" onClick={closeDetailModal}>
          <div className="detail-modal" onClick={(e) => e.stopPropagation()}>
            <div className="detail-modal-header">
              <h2>{selectedItem.title}</h2>
              <button onClick={closeDetailModal} className="close-btn">
                &times;
              </button>
            </div>
            <div className="detail-modal-body">
              <div className="detail-section">
                <h4 className="detail-title">Data Quality</h4>
                <p className="detail-value">{selectedItem.dataQualityScore}</p>
              </div>
              <div className="detail-section">
                <h4 className="detail-title">Data Source</h4>
                <p className="detail-value">{selectedItem.dataSource}</p>
              </div>
              <div className="detail-section">
                <h4 className="detail-title">Last Refreshed</h4>
                <p className="detail-value">
                  {new Date(selectedItem.lastRefreshed).toLocaleDateString()}
                </p>
              </div>
              <div className="detail-section">
                <h4 className="detail-title">Created At</h4>
                <p className="detail-value">
                  {new Date(selectedItem.createdAt || selectedItem.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="detail-section">
                <h4 className="detail-title">Refresh Frequency</h4>
                <p className="detail-value">{selectedItem.refreshFrequency}</p>
              </div>
              <div className="detail-section">
                <h4 className="detail-title">Data Product Owner</h4>
                <p className="detail-value">{selectedItem.owner}</p>
              </div>
              <div className="detail-section schema-section">
                <h4 className="detail-title">Data Schema</h4>
                {selectedItem.schema ? (
                  <div className="schema-container">
                    <pre className="schema-content">
                      {typeof selectedItem.schema === 'string' 
                        ? JSON.stringify(JSON.parse(selectedItem.schema), null, 2)
                        : JSON.stringify(selectedItem.schema, null, 2)
                      }
                    </pre>
                  </div>
                ) : (
                  <p className="detail-value">No schema available</p>
                )}
              </div>
            </div>
            <div className="detail-modal-footer">
              <button className="btn btn-primary">Request Access</button>
              <button 
                className="btn btn-secondary"
                onClick={() => {
                  setLoadingSampleId(selectedItem.id);
                  axios.get(`http://localhost:8000/datamarketplace/${selectedItem.id}/sample`)
                    .then(response => {
                      setSampleData(response.data);
                      setIsSampleModalOpen(true);
                    })
                    .catch(err => {
                      console.error("Failed to fetch sample data:", err);
                      alert("Failed to fetch sample data");
                    })
                    .finally(() => {
                      setLoadingSampleId(null);
                    });
                }}
                disabled={loadingSampleId === selectedItem.id}
              >
                {loadingSampleId === selectedItem.id ? 'Loading...' : 'View Sample'}
              </button>
            </div>
          </div>
        </div>
      )}

      {isSampleModalOpen && sampleData && (
        <div className="sample-modal-overlay" onClick={closeSampleModal}>
          <div className="sample-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sample-modal-header">
              <h2>Sample Data & Metadata</h2>
              <button onClick={closeSampleModal} className="close-btn">
                &times;
              </button>
            </div>
            <div className="sample-modal-body">
              <div className="sample-section">
                <h3>Sample Data</h3>
                <div className="sample-data-table">
                  <table>
                    <thead>
                      <tr>
                        {Object.keys(sampleData.sample_data[0] || {}).map((key) => (
                          <th key={key}>{key}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sampleData.sample_data.map((row, index) => (
                        <tr key={index}>
                          {Object.values(row).map((value, cellIndex) => (
                            <td key={cellIndex}>{value}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="sample-section">
                <h3>Metadata</h3>
                <div className="metadata-grid">
                  {sampleData.metadata.team && (
                    <div className="metadata-item">
                      <strong>Team:</strong> {sampleData.metadata.team}
                    </div>
                  )}
                  {sampleData.metadata.reason && (
                    <div className="metadata-item">
                      <strong>Reason:</strong> {sampleData.metadata.reason}
                    </div>
                  )}
                  {sampleData.metadata.purpose && (
                    <div className="metadata-item">
                      <strong>Purpose:</strong> {sampleData.metadata.purpose}
                    </div>
                  )}
                  {sampleData.metadata.refresh_rate && (
                    <div className="metadata-item">
                      <strong>Refresh Rate:</strong> {sampleData.metadata.refresh_rate}
                    </div>
                  )}
                  {sampleData.metadata.request_comments && (
                    <div className="metadata-item">
                      <strong>Request Comments:</strong> {sampleData.metadata.request_comments}
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="sample-modal-footer">
              <button className="btn btn-primary" onClick={() => {
                const dataStr = JSON.stringify(sampleData, null, 2);
                const dataBlob = new Blob([dataStr], { type: 'application/json' });
                const url = URL.createObjectURL(dataBlob);
                const link = document.createElement('a');
                link.href = url;
                link.download = 'sample-data.json';
                link.click();
              }}>
                Download Sample
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataMarketplace;
