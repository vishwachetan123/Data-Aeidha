import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronDown, FiChevronUp, FiX, FiInfo, FiClock } from 'react-icons/fi';
import './ProgressItem.css';

const ProgressItem = ({
  id,
  name,
  origin,
  section,
  metrics = {},
  progress = 0,
  status = 'processing',
  timeRemaining,
  onCancel,
  children
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const toggleExpand = () => setIsExpanded(!isExpanded);
  
  // Status based styling (without icons)
  const statusConfig = {
    processing: {
      text: 'Processing',
      color: '#3b82f6',
      bgColor: 'rgba(59, 130, 246, 0.1)'
    },
    complete: {
      text: 'Complete',
      color: '#10b981',
      bgColor: 'rgba(16, 185, 129, 0.1)'
    },
    error: {
      text: 'Error',
      color: '#ef4444',
      bgColor: 'rgba(239, 68, 68, 0.1)'
    },
    default: {
      text: 'Pending',
      color: '#6b7280',
      bgColor: 'rgba(107, 114, 128, 0.1)'
    }
  };

  const currentStatus = statusConfig[status] || statusConfig.default;

  return (
    <div className="progress-item">
      {/* Progress Toggle Header */}
      <div className="progress-toggle-header">
        <button 
          className="progress-main-toggle"
          onClick={toggleExpand}
          aria-label={isExpanded ? 'Collapse' : 'Expand'}
        >
          {isExpanded ? <FiChevronUp /> : <FiChevronDown />}
          <span>{name}</span>
          <span className="progress-percent-badge">{progress}%</span>
        </button>
        <div className="progress-status-text" style={{ backgroundColor: currentStatus.bgColor, color: currentStatus.color }}>
          {currentStatus.text}
        </div>
      </div>
      
      {/* Progress Bar in Toggle Header */}
      <div className="progress-bar-toggle-container">
        <div 
          className="progress-bar" 
          style={{ 
            width: `${progress}%`,
            backgroundColor: currentStatus.color 
          }}
        />
      </div>

      <AnimatePresence>
        {isExpanded && (
          <div className="progress-content">
            <div className="progress-path">
              {origin || section}
            </div>
            
            {/* Metrics as simple list */}
            <div className="progress-metrics-list">
              {Object.entries(metrics).map(([key, metric]) => (
                <div key={key} className="metric-list-item">
                  <div className="metric-name">{key}:</div>
                  <div className="metric-value">
                    {typeof metric === 'object' ? metric.value : metric}
                    {typeof metric === 'object' && metric.unit ? ` ${metric.unit}` : ''}
                  </div>
                </div>
              ))}
              {timeRemaining && (
                <div className="metric-list-item">
                  <div className="metric-name">Time Remaining:</div>
                  <div className="metric-value">{timeRemaining}</div>
                </div>
              )}
            </div>
            
            {/* Additional content */}
            {children}
            
            {/* Cancel button */}
            {onCancel && status === 'processing' && (
              <button 
                className="cancel-button"
                onClick={(e) => {
                  e.stopPropagation();
                  onCancel(id);
                }}
              >
                <FiX size={16} /> Cancel
              </button>
            )}
            
            {/* Details button */}
            <button 
              className="details-button"
              onClick={(e) => {
                e.stopPropagation();
                setShowDetails(!showDetails);
              }}
            >
              <FiInfo className="info-icon" /> View Details
            </button>
          </div>
        )}
      </AnimatePresence>

      {/* Details Modal */}
      <AnimatePresence>
        {showDetails && (
          <div className="progress-modal-overlay" onClick={() => setShowDetails(false)}>
            <motion.div 
              className="progress-modal"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h3>{name} - Details</h3>
                <button onClick={() => setShowDetails(false)} className="modal-close">
                  <FiX />
                </button>
              </div>
              <div className="modal-content">
                <div className="detail-row">
                  <span className="detail-label">Status:</span>
                  <span className="detail-value" style={{ color: currentStatus.color }}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Progress:</span>
                  <span className="detail-value">{progress}%</span>
                </div>
                {timeRemaining && (
                  <div className="detail-row">
                    <span className="detail-label">Time Remaining:</span>
                    <span className="detail-value">{timeRemaining}</span>
                  </div>
                )}
                <div className="metrics-section">
                  <h4>Metrics</h4>
                  {Object.entries(metrics).map(([key, metric]) => (
                    <div key={key} className="metric-detail">
                      <span className="metric-detail-label">{key}:</span>
                      <span className="metric-detail-value">
                        {typeof metric === 'object' ? metric.value : metric}
                        {typeof metric === 'object' && metric.unit ? ` ${metric.unit}` : ''}
                      </span>
                      {typeof metric === 'object' && metric.description && (
                        <div className="metric-description">{metric.description}</div>
                      )}
                    </div>
                  ))}
                </div>
                {children && (
                  <div className="additional-details">
                    <h4>Additional Information</h4>
                    {children}
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button 
                  className="modal-button"
                  onClick={() => setShowDetails(false)}
                >
                  Close
                </button>
                {onCancel && status === 'processing' && (
                  <button 
                    className="modal-button cancel"
                    onClick={() => {
                      onCancel(id);
                      setShowDetails(false);
                    }}
                  >
                    <FiX size={14} /> Cancel Process
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProgressItem;
