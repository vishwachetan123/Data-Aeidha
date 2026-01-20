import { useState, useEffect, useCallback, useRef } from 'react';
import { createProgressTracker } from '../utils/progressManager';
import { useAssessment } from '../contexts/AssessmentContext';

/**
 * Custom hook for managing progress tracking with automatic integration with the AssessmentContext
 * 
 * @param {Object} options - Configuration options
 * @param {string} options.name - Name of the process being tracked
 * @param {number} options.totalItems - Total number of items to process (for percentage calculation)
 * @param {Object} options.metrics - Additional metrics to track
 * @param {boolean} options.autoStart - Whether to start tracking immediately (default: true)
 * @param {Function} options.onStart - Callback when tracking starts
 * @param {Function} options.onProgress - Callback when progress updates
 * @param {Function} options.onComplete - Callback when tracking completes
 * @param {Function} options.onError - Callback when an error occurs
 * @returns {Object} Progress tracking utilities and state
 */
const useProgressTracking = ({
  name = 'Process',
  totalItems = 0,
  metrics = {},
  autoStart = true,
  onStart: externalOnStart,
  onProgress: externalOnProgress,
  onComplete: externalOnComplete,
  onError: externalOnError,
  ...rest
} = {}) => {
  const { 
    startAssessment, 
    updateAssessment, 
    completeAssessment, 
    cancelAssessment: contextCancelAssessment 
  } = useAssessment();
  
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('idle'); // 'idle' | 'running' | 'completed' | 'error'
  const [error, setError] = useState(null);
  const [trackerId, setTrackerId] = useState(null);
  const trackerRef = useRef(null);
  const isMounted = useRef(true);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      isMounted.current = false;
      if (trackerRef.current) {
        trackerRef.current = null;
      }
    };
  }, []);

  // Handle progress updates
  const handleProgress = useCallback(({
    id,
    progress: currentProgress,
    status: currentStatus,
    metrics: currentMetrics,
    timeRemaining,
    processedItems,
    totalItems: currentTotalItems
  }) => {
    if (!isMounted.current) return;
    
    setProgress(currentProgress);
    setStatus(currentStatus);
    
    // Update the assessment in the global context
    if (id && updateAssessment) {
      updateAssessment(id, {
        progress: currentProgress,
        status: currentStatus,
        metrics: currentMetrics,
        timeRemaining,
        processedItems,
        totalItems: currentTotalItems
      });
    }
    
    // Call external progress handler if provided
    if (externalOnProgress) {
      externalOnProgress({
        id,
        progress: currentProgress,
        status: currentStatus,
        metrics: currentMetrics,
        timeRemaining,
        processedItems,
        totalItems: currentTotalItems
      });
    }
  }, [externalOnProgress, updateAssessment]);

  // Handle completion
  const handleComplete = useCallback((result) => {
    if (!isMounted.current) return;
    
    setStatus('completed');
    setProgress(100);
    
    // Update the assessment in the global context
    if (trackerId && completeAssessment) {
      completeAssessment(trackerId);
    }
    
    // Call external completion handler if provided
    if (externalOnComplete) {
      externalOnComplete(result);
    }
  }, [trackerId, completeAssessment, externalOnComplete]);

  // Handle errors
  const handleError = useCallback((error) => {
    if (!isMounted.current) return;
    
    console.error(`Progress tracking error (${name}):`, error);
    setError(error);
    setStatus('error');
    
    // Update the assessment in the global context
    if (trackerId && updateAssessment) {
      updateAssessment(trackerId, { 
        status: 'error',
        error: error?.message || 'An error occurred'
      });
    }
    
    // Call external error handler if provided
    if (externalOnError) {
      externalOnError(error);
    }
  }, [trackerId, name, updateAssessment, externalOnError]);

  // Start tracking progress
  const startTracking = useCallback(({ 
    name: customName, 
    totalItems: customTotalItems, 
    metrics: customMetrics 
  } = {}) => {
    if (trackerRef.current) {
      console.warn('Progress tracking already started');
      return;
    }
    
    const processName = customName || name;
    const processTotalItems = customTotalItems !== undefined ? customTotalItems : totalItems;
    const processMetrics = { ...metrics, ...(customMetrics || {}) };
    
    // Create a new progress tracker
    const tracker = createProgressTracker({
      id: `progress-${Date.now()}`,
      name: processName,
      metrics: processMetrics,
      onStart: (progressData) => {
        if (!isMounted.current) return;
        
        setTrackerId(progressData.id);
        setStatus('running');
        setProgress(0);
        setError(null);
        
        // Register with the global assessment context
        const assessmentId = startAssessment({
          id: progressData.id,
          name: processName,
          progress: 0,
          status: 'processing',
          metrics: progressData.metrics,
          totalItems: processTotalItems,
          processedItems: 0,
          timeRemaining: 'Calculating...',
          startTime: new Date().toISOString(),
          ...rest
        });
        
        // Update the tracker ID with the one from the context
        if (assessmentId && assessmentId !== progressData.id) {
          tracker.id = assessmentId;
          setTrackerId(assessmentId);
        }
        
        // Call external start handler if provided
        if (externalOnStart) {
          externalOnStart(progressData);
        }
      },
      onProgress: handleProgress,
      onComplete: handleComplete,
      onError: handleError
    });n    
    trackerRef.current = tracker;
    
    // Start the tracker
    tracker.start(processTotalItems);
    
    return tracker;
  }, [
    name, 
    totalItems, 
    metrics, 
    startAssessment, 
    handleProgress, 
    handleComplete, 
    handleError, 
    externalOnStart,
    ...Object.values(rest)
  ]);

  // Stop tracking progress
  const stopTracking = useCallback(({ success = true, result = null } = {}) => {
    if (!trackerRef.current) return;
    
    if (success) {
      trackerRef.current.complete(result);
    } else {
      trackerRef.current.fail(result?.message || 'Process was stopped');
    }
    
    trackerRef.current = null;
  }, []);

  // Cancel tracking
  const cancelTracking = useCallback(() => {
    if (!trackerRef.current) return;
    
    const id = trackerRef.current.getId();
    trackerRef.current = null;
    
    // Remove from the global context
    if (id && contextCancelAssessment) {
      contextCancelAssessment(id);
    }
    
    if (isMounted.current) {
      setStatus('idle');
      setProgress(0);
      setError(null);
      setTrackerId(null);
    }
  }, [contextCancelAssessment]);

  // Update progress
  const updateProgress = useCallback((increment, itemsProcessed = 1) => {
    if (!trackerRef.current) {
      console.warn('Progress tracking not started');
      return;
    }
    
    return trackerRef.current.update(increment, itemsProcessed);
  }, []);

  // Start tracking on mount if autoStart is true
  useEffect(() => {
    if (autoStart) {
      startTracking();
    }
    
    return () => {
      if (autoStart && trackerRef.current) {
        trackerRef.current = null;
      }
    };
  }, [autoStart, startTracking]);

  return {
    // State
    progress,
    status,
    error,
    trackerId,
    isRunning: status === 'running',
    isCompleted: status === 'completed',
    hasError: status === 'error',
    
    // Methods
    start: startTracking,
    stop: stopTracking,
    cancel: cancelTracking,
    update: updateProgress,
    
    // Get current tracker instance
    getTracker: () => trackerRef.current,
    
    // Get current progress data
    getProgress: () => ({
      progress,
      status,
      error,
      trackerId,
      metrics: trackerRef.current?.getMetrics() || {}
    })
  };
};

export default useProgressTracking;
