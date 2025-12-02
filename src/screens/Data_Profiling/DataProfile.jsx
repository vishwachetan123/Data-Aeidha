// In DataProfile.jsx
import React, { useState, useEffect } from 'react';
import './DataProfile.css';
import Overview from './overview';  // Updated import name

import DataStructureTab from './DataStructureTab';
import ProfileAndDQInsights from './ProfileAndDQInsights';
import RelationshipsScreen from './RelationshipsScreen';
import DataExportScreen from './DataExportScreen';


// Placeholder components for other tabs
const ProfileDQInsightsTab = () => <div>Profile & DQ Insights Content</div>;
const RelationshipsTab = () => <div>Relationships Content</div>;
const DataExportTab = () => <div>Data Export Content</div>;

// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error in component:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <div className="error-message">Error loading this tab. Please try again.</div>;
    }
    return this.props.children;
  }
}

const DataProfile = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedDataset, setSelectedDataset] = useState('sales_data');

  // Debug tab changes
  useEffect(() => {
    console.log('Active tab changed to:', activeTab);
  }, [activeTab]);

  const tabs = [
    { id: 'overview', name: 'Overview', icon: '📊', component: Overview },
 
    { id: 'structure', name: 'Data Structure', icon: '📋', component: DataStructureTab },
   
    { id: 'profile', name: 'Profile & DQ Insights', icon: '🔍', component: ProfileAndDQInsights },
    { id: 'relationships', name: 'Relationships', icon: '🔄', component: RelationshipsScreen },
    { id: 'export', name: 'Data Export', icon: '📤', component: DataExportScreen },
   
  ];

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component;

  const handleTabClick = (tabId) => {
    console.log('Tab clicked:', tabId);
    setActiveTab(tabId);
  };

  return (
    <div className="data-profiling-dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-left">
          <h1>Data Profiling & Quality Dashboard</h1>
          
        </div>
        <div className="header-right">
          <div className="last-refresh">Last refresh: 2 hours ago</div>
          <button className="refresh-btn">🔄 Refresh</button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="dashboard-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => handleTabClick(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-name">{tab.name}</span>
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div className="dashboard-content">
        {ActiveComponent ? (
          <ErrorBoundary>
            <ActiveComponent selectedDataset={selectedDataset} />
          </ErrorBoundary>
        ) : (
          <div>Loading component...</div>
        )}
      </div>
    </div>
  );
};

export default DataProfile;