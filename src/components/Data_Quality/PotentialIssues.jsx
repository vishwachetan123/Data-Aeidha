import React, { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Dynamic import for react-leaflet to prevent build issues
let MapComponent = () => <div className="map-placeholder">Map not available</div>;
let CircleMarkerComponent = () => null;
let PopupComponent = ({ children }) => <div className="popup-placeholder">{children}</div>;

// Try to import react-leaflet components
try {
  const { MapContainer, TileLayer, CircleMarker, Popup } = require('react-leaflet');
  
  MapComponent = ({ children, ...props }) => (
    <div className="map-container" style={{ height: '350px', width: '100%', backgroundColor: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px' }}>
      <MapContainer {...props} style={{ height: '100%', width: '100%', borderRadius: '8px' }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {children}
      </MapContainer>
    </div>
  );
  
  CircleMarkerComponent = CircleMarker;
  PopupComponent = Popup;
} catch (e) {
  console.warn('react-leaflet could not be loaded. Using fallback map component.');
}

import "./PotentialIssues.css";

const PotentialIssues = ({ onClose }) => {
  // Mock data for the dashboard
  const [issuesData] = useState({
    missingItems: {
      count: 150,
      value: "$2,000,000 (15%)"
    },
    potentialSalesMissing: {
      count: "$300,000"
    },
    storesWithDifferentId: {
      count: 20
    },
    sitesWithDifferentKey: {
      count: 30
    },
    cityWithMostIssues: {
      name: "Riyadh",
      count: 50
    }
  });

  // Mock data for the weekly sales chart - formatted for recharts
  const [weeklySalesData] = useState([
    { week: "2021-W53", sales: 20000 },
    { week: "2022-W06", sales: 15000 },
    { week: "2022-W23", sales: 18000 },
    { week: "2022-W53", sales: 25000 },
    { week: "2023-W01", sales: 22000 },
    { week: "2023-W47", sales: 30000 },
    { week: "2023-W53", sales: 28000 },
    { week: "2024-W04", sales: 35000 },
    { week: "2024-W16", sales: 40000 }
  ]);

  // Mock data for problematic cities - lat/lng format for Leaflet
  const [problematicCities] = useState([
    { name: "Riyadh", position: [24.7136, 46.6753], issues: 50 },
    { name: "Jeddah", position: [21.4858, 39.1925], issues: 35 },
    { name: "Dammam", position: [26.4207, 50.0888], issues: 28 },
    { name: "Hail", position: [27.5219, 41.6957], issues: 22 }
  ]);

  // For the diagram relationships visualization
  const relationshipData = {
    sourceCount: 23451,
    unmappedCount: 672
  };

  // Initial map center position (Saudi Arabia)
  const mapCenter = [24.0, 45.0];
  const mapZoom = 5;

  // Custom tooltip for sales chart
  const SalesToolTip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="label">{`Week: ${label}`}</p>
          <p className="value">{`Sales: $${payload[0].value.toLocaleString()}`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="potential-issues-container">
      <div className="data-governance-header">
        <h1>Potential Data Issues Dashboard</h1>
      </div>

      {/* KPI Cards Section with updated structure */}
      <div className="data-cards">
        <div className="data-card card-missing">
          <div className="card-title">Missing Item GTIN Products</div>
          <p className="data-value">{issuesData.missingItems.count}</p>
          <div className="issue-subtext">{issuesData.missingItems.value}</div>
        </div>

        <div className="data-card card-sales">
          <div className="card-title">Potential Sales Missing</div>
          <p className="data-value">{issuesData.potentialSalesMissing.count}</p>
        </div>

        <div className="data-card card-stores">
          <div className="card-title">Stores with Different Store ID</div>
          <p className="data-value">{issuesData.storesWithDifferentId.count}</p>
        </div>

        <div className="data-card card-sites">
          <div className="card-title">Sites with Different Site Key</div>
          <p className="data-value">{issuesData.sitesWithDifferentKey.count}</p>
        </div>

        <div className="data-card card-city">
          <div className="card-title">City with Most Issues</div>
          <p className="data-value">{issuesData.cityWithMostIssues.name}</p>
          <div className="issue-subtext green">Issues: {issuesData.cityWithMostIssues.count}</div>
        </div>
      </div>

      {/* Charts Container - Following the pattern from Data Governance */}
      <div className="charts-container">
        {/* Sales Chart using Recharts */}
        <div className="chart-wrapper">
          <h2>Potential Sales Missing per Week</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={weeklySalesData}
              margin={{ top: 20, right: 30, left: 20, bottom: 50 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis 
                dataKey="week" 
                angle={-45} 
                textAnchor="end" 
                height={70} 
                tick={{ fontSize: 10 }}
              />
              <YAxis label={{ value: 'Potential Sales Missing ($)', angle: -90, position: 'insideLeft', fontSize: 12 }} />
              <Tooltip content={<SalesToolTip />} />
              <Bar dataKey="sales" fill="#9c59b6" barSize={30} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Relationship Diagram Box */}
        <div className="chart-wrapper">
          <h2>SSID to DPK Relationships</h2>
          <div className="relationship-diagram">
            <div className="diagram-source">Source Database</div>
            <div className="diagram-flow">
              <div className="diagram-line">
                <div className="diagram-arrow"></div>
              </div>
              <div className="diagram-stats">
                <div className="mapped-stats">
                  <div className="stat-value">{relationshipData.sourceCount.toLocaleString()}</div>
                  <div className="stat-label">Mapped IDs</div>
                </div>
                <div className="unmapped-stats">
                  <div className="stat-value">PS{relationshipData.unmappedCount}</div>
                  <div className="stat-label">Unmapped IDs</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Map Section using Leaflet */}
      <div className="chart-wrapper map-wrapper">
        <h2>Most Problematic Cities</h2>
        <MapComponent center={mapCenter} zoom={mapZoom}>
          {problematicCities.map(city => (
            <CircleMarkerComponent
              key={city.name}
              center={city.position}
              radius={Math.sqrt(city.issues) * 2}
              fillOpacity={0.7}
              color="#fff"
              weight={1}
              fillColor="#e94057"
            >
              <PopupComponent>
                <strong>{city.name}</strong><br />
                Issues: {city.issues}
              </PopupComponent>
            </CircleMarkerComponent>
          ))}
        </MapComponent>
        <div className="city-legend">
          {problematicCities.map(city => (
            <div key={city.name} className="city-legend-item">
              <div className="city-marker" style={{ width: Math.sqrt(city.issues) * 1.5, height: Math.sqrt(city.issues) * 1.5 }}></div>
              <span>{city.name}: {city.issues} issues</span>
            </div>
          ))}
        </div>
        <button className="download-btn">Download Excel file</button>
      </div>

      <button className="print-btn">Print Page</button>
    </div>
  );
};

export default PotentialIssues;