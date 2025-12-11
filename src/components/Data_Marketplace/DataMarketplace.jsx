import React, { useState, useEffect } from "react";
import "./DataMarketplace.css";

import marketplaceData from "../../data/marketplace_data.json";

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

// Process data to add image URLs and simple type
const processedMarketplaceData = marketplaceData.map((item, index) => ({
  ...item,
  type: index < 4 ? "Dataset" : "Solution", // simple tag just for display
  imageUrl: `https://placehold.co/60x60/e2e8f0/475569?text=${item.provider.charAt(
    0
  )}`,
}));

const categories = ["All", ...new Set(marketplaceData.map((item) => item.category))];
const uniqueProviders = [...new Set(marketplaceData.map((item) => item.provider))];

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

const DataMarketplace = () => {
  const [marketplaceItems, setMarketplaceItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedProviders, setSelectedProviders] = useState([]);
  const [minRating, setMinRating] = useState(0);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  useEffect(() => {
    setMarketplaceItems(processedMarketplaceData);
  }, []);

  const resetFilters = () => {
    setSelectedProviders([]);
    setMinRating(0);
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
    return matchesCategory && matchesSearch && matchesProvider && matchesRating;
  });

  const handleCardClick = (item) => {
    setSelectedItem(item);
    setIsDetailModalOpen(true);
  };

  const closeDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedItem(null);
  };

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
      </div>

      <div className="marketplace-categories">
        {categories.map((category) => (
          <button
            key={category}
            className={`category-tab ${
              selectedCategory === category ? "active" : ""
            }`}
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
                <p className="detail-value">{selectedItem.lastRefreshed}</p>
              </div>
              <div className="detail-section">
                <h4 className="detail-title">Refresh Frequency</h4>
                <p className="detail-value">{selectedItem.refreshFrequency}</p>
              </div>
              <div className="detail-section">
                <h4 className="detail-title">Data Product Owner</h4>
                <p className="detail-value">{selectedItem.owner}</p>
              </div>
            </div>
            <div className="detail-modal-footer">
              <button className="btn btn-primary">Request Access</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataMarketplace; 