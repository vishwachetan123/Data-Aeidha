import React from 'react';
import { motion } from 'framer-motion';
import { FiMenu, FiX, FiClock, FiChevronDown, FiChevronRight } from 'react-icons/fi';
import { useAssessment } from '../../contexts/AssessmentContext';
import ProgressItem from '../Progress/ProgressItem';
import './GlobalPipelineToggle.css';

const GlobalPipelineToggle = () => {
  const { state: assessmentState, toggleSidebar, cancelAssessment } = useAssessment();
  const sidebarRef = React.useRef(null);
  const isResizing = React.useRef(false);
  const startX = React.useRef(0);
  const startWidth = React.useRef(0);
  const minWidth = 220;
  const maxWidth = window.innerWidth * 0.9;

  // State for expandable sections
  const [expandedSections, setExpandedSections] = React.useState({
    dataProfiling: true,
    other: true
  });

  // Count assessments by section
  const dataProfilingAssessments = assessmentState.runningAssessments.filter(
    assessment => assessment.section === 'Data Profiling'
  );
  const otherAssessments = assessmentState.runningAssessments.filter(
    assessment => assessment.section !== 'Data Profiling'
  );

  // Toggle section expansion
  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const startResize = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    isResizing.current = true;
    startX.current = e.clientX;
    startWidth.current = sidebarRef.current.offsetWidth;
    
    // Add event listeners to document to handle mouse movements outside the resize handle
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', stopResize, { once: true });
    
    // Prevent text selection during resize
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'ew-resize';
    
    // Add a class to indicate resizing is active
    document.body.classList.add('resizing-active');
  };

  const handleMouseMove = (e) => {
    if (!isResizing.current) return;
    
    // Calculate new width based on mouse movement
    const width = startWidth.current - (e.clientX - startX.current);
    const newWidth = Math.min(Math.max(width, minWidth), maxWidth);
    
    // Apply the new width
    if (sidebarRef.current) {
      sidebarRef.current.style.width = `${newWidth}px`;
    }
  };

  const stopResize = () => {
    if (!isResizing.current) return;
    
    isResizing.current = false;
    
    // Clean up event listeners
    document.removeEventListener('mousemove', handleMouseMove);
    
    // Restore cursor and selection
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    document.body.classList.remove('resizing-active');
    
    // Force a reflow to ensure styles are applied
    if (sidebarRef.current) {
      sidebarRef.current.style.transform = 'translateZ(0)';
    }
  };

  React.useEffect(() => {
    return () => {
      // Clean up event listeners on unmount
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', stopResize);
    };
  }, []);

  return (
    <>
      {/* Pipeline Sidebar */}
      <motion.div 
        ref={sidebarRef}
        className={`pipeline-sidebar ${assessmentState.isSidebarVisible ? 'active' : ''}`}
        initial={{ x: '100%' }}
        animate={{ x: assessmentState.isSidebarVisible ? 0 : '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        style={{
          position: 'fixed',
          top: '56px',
          right: '0',
          width: '300px',
          minWidth: '220px',
          maxWidth: '90vw',
          height: 'calc(100vh - 56px)',
          background: 'linear-gradient(rgb(212,234,255))',
          color: '#2c3e55',
          zIndex: '999',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '-4px 0 10px rgba(0,0,0,0.12)',
          transition: 'width 0.15s ease-out',
          willChange: 'width',
          transform: 'translateZ(0)',
          backfaceVisibility: 'hidden',
          WebkitFontSmoothing: 'subpixel-antialiased'
        }}
      >
        <div className="pipeline-header">
          <h3>Running Pipelines</h3>
          <div className="pipeline-header-actions">
            <span className="pipeline-count" title={`${dataProfilingAssessments.length} Data Profiling assessments running`}>
              {dataProfilingAssessments.length}
            </span>
            <button className="pipeline-close" onClick={toggleSidebar}>
              <FiX size={20} />
            </button>
          </div>
        </div>
        
        {/* Scrollable content container */}
        <div className="pipeline-scroll-container">
          <div className="pipeline-list">
            {assessmentState.runningAssessments.length > 0 ? (
              <>
                {/* Data Profiling Section */}
                {dataProfilingAssessments.length > 0 && (
                  <>
                    <div className="pipeline-section-header" onClick={() => toggleSection('dataProfiling')}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {expandedSections.dataProfiling ? <FiChevronDown size={12} /> : <FiChevronRight size={12} />}
                        <h4>Data Profiling</h4>
                      </div>
                      <span className="section-count">{dataProfilingAssessments.length}</span>
                    </div>
                    <motion.div
                      initial={{ height: 'auto', opacity: 1 }}
                      animate={{ 
                        height: expandedSections.dataProfiling ? 'auto' : 0,
                        opacity: expandedSections.dataProfiling ? 1 : 0
                      }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                      style={{ overflow: 'hidden' }}
                    >
                      {dataProfilingAssessments.map((pipeline) => (
                        <ProgressItem
                          key={pipeline.id}
                          id={pipeline.id}
                          name={pipeline.name}
                          origin={pipeline.origin}
                          section={pipeline.section}
                          metrics={pipeline.metrics}
                          progress={pipeline.progress || 0}
                          status={pipeline.status || 'processing'}
                          timeRemaining={pipeline.timeRemaining}
                          onCancel={cancelAssessment}
                        >
                          {/* Additional details can be passed as children */}
                          {pipeline.additionalInfo && (
                            <div className="additional-info">
                              {pipeline.additionalInfo}
                            </div>
                          )}
                        </ProgressItem>
                      ))}
                    </motion.div>
                  </>
                )}
                
                {/* Other Assessments Section */}
                {otherAssessments.length > 0 && (
                  <>
                    <div className="pipeline-section-header" onClick={() => toggleSection('other')}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {expandedSections.other ? <FiChevronDown size={12} /> : <FiChevronRight size={12} />}
                        <h4>Other Processes</h4>
                      </div>
                      <span className="section-count">{otherAssessments.length}</span>
                    </div>
                    <motion.div
                      initial={{ height: 'auto', opacity: 1 }}
                      animate={{ 
                        height: expandedSections.other ? 'auto' : 0,
                        opacity: expandedSections.other ? 1 : 0
                      }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                      style={{ overflow: 'hidden' }}
                    >
                      {otherAssessments.map((pipeline) => (
                        <ProgressItem
                          key={pipeline.id}
                          id={pipeline.id}
                          name={pipeline.name}
                          origin={pipeline.origin}
                          section={pipeline.section}
                          metrics={pipeline.metrics}
                          progress={pipeline.progress || 0}
                          status={pipeline.status || 'processing'}
                          timeRemaining={pipeline.timeRemaining}
                          onCancel={cancelAssessment}
                        >
                          {/* Additional details can be passed as children */}
                          {pipeline.additionalInfo && (
                            <div className="additional-info">
                              {pipeline.additionalInfo}
                            </div>
                          )}
                        </ProgressItem>
                      ))}
                    </motion.div>
                  </>
                )}
              </>
            ) : (
              <div className="no-pipelines">
                <FiClock size={24} />
                <p>No active pipelines</p>
                <small>Running tasks will appear here</small>
              </div>
            )}
          </div>
        </div>
        
        {/* Resize handle */}
        <div 
          className="resize-handle" 
          onMouseDown={startResize}
          style={{
            position: 'absolute',
            left: '0',
            top: '0',
            bottom: '0',
            width: '8px',
            cursor: 'ew-resize',
            zIndex: '1000',
            WebkitAppRegion: 'no-drag',
            touchAction: 'none'
          }}
        />
      </motion.div>

      {/* Toggle Button */}
      <motion.button 
        className={`pipeline-toggle ${assessmentState.isSidebarVisible ? 'active' : ''}`}
        onClick={toggleSidebar}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        title={assessmentState.isSidebarVisible ? 'Hide pipelines' : 'Show running pipelines'}
      >
        {assessmentState.isSidebarVisible ? <FiX size={20} /> : <FiMenu size={20} />}
      </motion.button>
    </>
  );
};

export default GlobalPipelineToggle;
