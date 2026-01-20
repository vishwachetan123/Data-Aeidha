import React, { createContext, useContext, useReducer, useEffect } from 'react';

// Assessment context for background processing
export const AssessmentContext = createContext();

const initialState = {
  runningAssessments: [],
  isAnyAssessmentRunning: false,
  isSidebarVisible: false,
  // UI state for persistence across screens
  currentAssessment: {
    isAssessing: false,
    progress: 0,
    type: '',
    startTime: null,
  },
  // Default metrics that will be shown in the progress item
  defaultMetrics: {
    status: { value: 'processing', description: 'Current status of the process' },
    processed: { value: 0, unit: 'items', description: 'Number of items processed' },
    speed: { value: 0, unit: 'items/s', description: 'Processing speed' },
    timeElapsed: { value: '0s', description: 'Time since process started' }
  }
};

const assessmentReducer = (state, action) => {
  switch (action.type) {
    case 'START_ASSESSMENT': {
      const startTime = new Date();
      const newAssessment = {
        ...action.payload,
        startTime,
        status: 'processing',
        metrics: {
          ...state.defaultMetrics,
          ...(action.payload.metrics || {})
        },
        // Initialize additional info if not provided
        additionalInfo: action.payload.additionalInfo || null,
        // Add time tracking
        lastUpdated: startTime,
        timeRemaining: action.payload.timeRemaining || 'Calculating...'
      };
      
      return {
        ...state,
        runningAssessments: [...state.runningAssessments, newAssessment],
        isAnyAssessmentRunning: true,
        isSidebarVisible: true, // Auto-show sidebar when assessment starts
        currentAssessment: {
          isAssessing: true,
          progress: 0,
          type: action.payload.assessmentType,
          startTime,
          status: 'processing',
          additionalInfo: action.payload.additionalInfo || null,
        },
      };
    }

    case 'UPDATE_ASSESSMENT': {
      const now = new Date();
      const updatedAssessments = state.runningAssessments.map(assessment => {
        if (assessment.id === action.payload.id) {
          const updatedAssessment = {
            ...assessment,
            ...action.payload.updates,
            lastUpdated: now,
            // Preserve metrics if not provided in updates
            metrics: {
              ...assessment.metrics,
              ...(action.payload.updates.metrics || {})
            }
          };
          
          // Auto-update time elapsed
          if (assessment.startTime) {
            const timeElapsed = Math.floor((now - new Date(assessment.startTime)) / 1000);
            updatedAssessment.metrics.timeElapsed = {
              ...updatedAssessment.metrics.timeElapsed,
              value: `${timeElapsed}s`
            };
          }
          
          return updatedAssessment;
        }
        return assessment;
      });
      
      return {
        ...state,
        runningAssessments: updatedAssessments,
        // Update current assessment progress if it matches
        currentAssessment: state.currentAssessment.isAssessing && 
          state.runningAssessments.some(a => a.id === action.payload.id)
          ? { 
              ...state.currentAssessment, 
              progress: action.payload.updates.progress || state.currentAssessment.progress,
              status: action.payload.updates.status || state.currentAssessment.status
            }
          : state.currentAssessment,
      };
    }

    case 'COMPLETE_ASSESSMENT':
      const completedAssessments = state.runningAssessments.filter(
        assessment => assessment.id !== action.payload
      );
      return {
        ...state,
        runningAssessments: completedAssessments,
        isAnyAssessmentRunning: completedAssessments.length > 0,
        isSidebarVisible: completedAssessments.length > 0, // Auto-hide when no assessments
        currentAssessment: completedAssessments.length === 0 
          ? { isAssessing: false, progress: 0, type: '', startTime: null }
          : state.currentAssessment,
      };

    case 'CANCEL_ASSESSMENT':
      const filteredAssessments = state.runningAssessments.filter(
        assessment => assessment.id !== action.payload
      );
      return {
        ...state,
        runningAssessments: filteredAssessments,
        isAnyAssessmentRunning: filteredAssessments.length > 0,
        isSidebarVisible: filteredAssessments.length > 0, // Auto-hide when no assessments
        currentAssessment: filteredAssessments.length === 0 
          ? { isAssessing: false, progress: 0, type: '', startTime: null }
          : state.currentAssessment,
      };

    case 'TOGGLE_SIDEBAR':
      return {
        ...state,
        isSidebarVisible: !state.isSidebarVisible,
      };

    case 'SET_SIDEBAR_VISIBILITY':
      return {
        ...state,
        isSidebarVisible: action.payload,
      };

    case 'CLEAR_ALL':
      return {
        ...state,
        runningAssessments: [],
        isAnyAssessmentRunning: false,
        isSidebarVisible: false,
        currentAssessment: { isAssessing: false, progress: 0, type: '', startTime: null },
      };

    default:
      return state;
  }
};

export const AssessmentProvider = ({ children }) => {
  const [state, dispatch] = useReducer(assessmentReducer, initialState);

  // Store intervals to clean them up
  const intervalsRef = React.useRef(new Map());

  // Clean up intervals when component unmounts
  useEffect(() => {
    return () => {
      intervalsRef.current.forEach(interval => clearInterval(interval));
      intervalsRef.current.clear();
    };
  }, []);

  const startAssessment = (assessmentData) => {
    const assessment = {
      id: Date.now(),
      startTime: new Date(),
      progress: 0,
      ...assessmentData,
    };
    
    dispatch({ type: 'START_ASSESSMENT', payload: assessment });
    return assessment.id;
  };

  const updateAssessment = (id, updates) => {
    dispatch({ type: 'UPDATE_ASSESSMENT', payload: { id, updates } });
  };

  const completeAssessment = (id) => {
    dispatch({ type: 'COMPLETE_ASSESSMENT', payload: id });
    // Clear the interval for this assessment
    if (intervalsRef.current.has(id)) {
      clearInterval(intervalsRef.current.get(id));
      intervalsRef.current.delete(id);
    }
  };

  const cancelAssessment = (id) => {
    dispatch({ type: 'CANCEL_ASSESSMENT', payload: id });
    // Clear the interval for this assessment
    if (intervalsRef.current.has(id)) {
      clearInterval(intervalsRef.current.get(id));
      intervalsRef.current.delete(id);
    }
  };

  const setIntervalForAssessment = (id, interval) => {
    intervalsRef.current.set(id, interval);
  };

  const toggleSidebar = () => {
    dispatch({ type: 'TOGGLE_SIDEBAR' });
  };

  const setSidebarVisibility = (visible) => {
    dispatch({ type: 'SET_SIDEBAR_VISIBILITY', payload: visible });
  };

  return (
    <AssessmentContext.Provider
      value={{
        state,
        dispatch,
        startAssessment,
        updateAssessment,
        completeAssessment,
        cancelAssessment,
        setIntervalForAssessment,
        toggleSidebar,
        setSidebarVisibility,
      }}
    >
      {children}
    </AssessmentContext.Provider>
  );
};

// Custom hook for using assessment context
export const useAssessment = () => {
  const context = useContext(AssessmentContext);
  if (!context) {
    throw new Error('useAssessment must be used within an AssessmentProvider');
  }
  return context;
};
