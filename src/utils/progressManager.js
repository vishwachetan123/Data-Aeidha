/**
 * Progress Manager Utility
 * 
 * This utility provides functions to manage and track progress of operations
 * with support for progress updates, completion callbacks, and error handling.
 */

export const createProgressTracker = (options = {}) => {
  const {
    id,
    name,
    onStart,
    onProgress,
    onComplete,
    onError,
    updateInterval = 500, // ms between progress updates
    metrics = {}
  } = options;

  let progress = 0;
  let status = 'pending';
  let error = null;
  let startTime = null;
  let lastUpdateTime = null;
  let intervalId = null;
  let processedItems = 0;
  let totalItems = 0;
  let speed = 0; // items per second
  
  const start = (total = 100) => {
    if (status === 'running') return;
    
    status = 'running';
    progress = 0;
    totalItems = total;
    startTime = new Date();
    lastUpdateTime = startTime;
    
    // Notify start
    if (onStart) onStart({ id, progress, status, metrics: getMetrics() });
    
    // Set up progress updates
    intervalId = setInterval(updateProgress, updateInterval);
    
    return { id, start: startTime };
  };

  const updateProgress = (increment = 0, itemsProcessed = 1) => {
    if (status !== 'running') return;
    
    const now = new Date();
    const timeElapsed = (now - lastUpdateTime) / 1000; // in seconds
    
    // Update processed items and calculate speed
    processedItems = Math.min(processedItems + itemsProcessed, totalItems);
    
    if (timeElapsed > 0) {
      const currentSpeed = itemsProcessed / timeElapsed;
      // Simple moving average for speed to smooth out fluctuations
      speed = speed ? (speed * 0.7 + currentSpeed * 0.3) : currentSpeed;
    }
    
    // Calculate progress
    if (totalItems > 0) {
      progress = Math.min(100, (processedItems / totalItems) * 100);
    } else if (increment > 0) {
      progress = Math.min(100, progress + increment);
    }
    
    // Update metrics
    const updatedMetrics = {
      ...metrics,
      processed: { value: processedItems, unit: 'items' },
      total: { value: totalItems, unit: 'items' },
      speed: { value: speed.toFixed(2), unit: 'items/s' },
      timeElapsed: { value: `${Math.floor((now - startTime) / 1000)}s` }
    };
    
    // Calculate time remaining if we can
    let timeRemaining = null;
    if (speed > 0 && totalItems > 0) {
      const remainingItems = totalItems - processedItems;
      const secondsRemaining = Math.ceil(remainingItems / speed);
      timeRemaining = formatTimeRemaining(secondsRemaining);
    }
    
    // Notify progress
    if (onProgress) {
      onProgress({
        id,
        progress,
        status,
        metrics: updatedMetrics,
        timeRemaining,
        processedItems,
        totalItems
      });
    }
    
    lastUpdateTime = now;
    
    // Auto-complete if we've reached 100%
    if (progress >= 100) {
      complete();
    }
    
    return progress;
  };

  const complete = (result = null) => {
    if (status !== 'running') return;
    
    clearInterval(intervalId);
    status = 'completed';
    progress = 100;
    
    const endTime = new Date();
    const duration = (endTime - startTime) / 1000; // in seconds
    
    // Update metrics with final values
    const finalMetrics = {
      ...metrics,
      processed: { value: processedItems, unit: 'items' },
      total: { value: totalItems, unit: 'items' },
      speed: { value: (totalItems / duration).toFixed(2), unit: 'items/s' },
      timeElapsed: { value: `${Math.floor(duration)}s` },
      completedAt: { value: endTime.toISOString() }
    };
    
    // Notify completion
    if (onComplete) {
      onComplete({
        id,
        progress,
        status,
        metrics: finalMetrics,
        result,
        duration,
        startTime,
        endTime
      });
    }
    
    return {
      id,
      status,
      progress,
      metrics: finalMetrics,
      duration,
      startTime,
      endTime,
      result
    };
  };

  const fail = (errorMessage) => {
    if (status !== 'running') return;
    
    clearInterval(intervalId);
    status = 'failed';
    error = errorMessage || 'An unknown error occurred';
    
    const endTime = new Date();
    const duration = (endTime - startTime) / 1000; // in seconds
    
    // Update metrics with final values
    const finalMetrics = {
      ...metrics,
      processed: { value: processedItems, unit: 'items' },
      total: { value: totalItems, unit: 'items' },
      speed: { value: (processedItems / duration).toFixed(2), unit: 'items/s' },
      timeElapsed: { value: `${Math.floor(duration)}s` },
      error: { value: error }
    };
    
    // Notify error
    if (onError) {
      onError({
        id,
        progress,
        status,
        error,
        metrics: finalMetrics,
        duration,
        startTime,
        endTime
      });
    }
    
    return {
      id,
      status,
      progress,
      error,
      metrics: finalMetrics,
      duration,
      startTime,
      endTime
    };
  };

  const getMetrics = () => ({
    progress: { value: progress, unit: '%' },
    status: { value: status },
    processed: { value: processedItems, unit: 'items' },
    total: { value: totalItems, unit: 'items' },
    speed: { value: speed.toFixed(2), unit: 'items/s' },
    timeElapsed: { value: startTime ? `${Math.floor((new Date() - startTime) / 1000)}s` : '0s' },
    ...metrics
  });

  const getProgress = () => ({
    id,
    name,
    progress,
    status,
    metrics: getMetrics(),
    startTime,
    lastUpdateTime,
    processedItems,
    totalItems,
    speed
  });

  // Helper function to format time remaining
  const formatTimeRemaining = (seconds) => {
    if (seconds < 0) return 'Calculating...';
    if (seconds < 60) return `${Math.ceil(seconds)}s remaining`;
    
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.ceil(seconds % 60);
    
    if (minutes < 60) {
      return `${minutes}m ${remainingSeconds}s remaining`;
    }
    
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    
    return `${hours}h ${remainingMinutes}m remaining`;
  };

  return {
    start,
    update: updateProgress,
    complete,
    fail,
    getProgress,
    getMetrics,
    getId: () => id,
    getName: () => name,
    getStatus: () => status,
    getProgressValue: () => progress,
    getProcessedItems: () => processedItems,
    getTotalItems: () => totalItems,
    getSpeed: () => speed,
    getStartTime: () => startTime,
    getLastUpdateTime: () => lastUpdateTime,
    getError: () => error
  };
};

/**
 * Higher-order function to track progress of an async operation
 */
export const trackProgress = async ({
  id,
  name,
  operation,
  totalItems = 0,
  onStart,
  onProgress,
  onComplete,
  onError,
  updateInterval = 500
}) => {
  const tracker = createProgressTracker({
    id,
    name,
    onStart,
    onProgress,
    onComplete,
    onError,
    updateInterval
  });
  
  try {
    tracker.start(totalItems);
    
    // Execute the operation with progress tracking
    const result = await operation({
      updateProgress: (increment, itemsProcessed) => 
        tracker.update(increment, itemsProcessed),
      getProgress: () => tracker.getProgress(),
      fail: (error) => tracker.fail(error)
    });
    
    // Complete the tracker with the result
    return tracker.complete(result);
  } catch (error) {
    // Handle any uncaught errors
    return tracker.fail(error.message || 'An error occurred during the operation');
  }
};

/**
 * Example usage:
 * 
 * const { start, update, complete, fail } = createProgressTracker({
 *   id: 'process-123',
 *   name: 'Data Processing',
 *   onStart: (progress) => console.log('Started:', progress),
 *   onProgress: (progress) => console.log('Progress:', progress),
 *   onComplete: (result) => console.log('Completed:', result),
 *   onError: (error) => console.error('Error:', error)
 * });
 * 
 * // Start the process
 * start(100); // Total items to process
 * 
 * // Update progress
 * update(10, 10); // Increment by 10%, 10 items processed
 * 
 * // Complete the process
 * complete({ success: true });
 * 
 * // Or fail with an error
 * // fail('Process failed due to an error');
 */

export default {
  createProgressTracker,
  trackProgress
};
