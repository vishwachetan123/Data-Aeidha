import React, { useState, useRef, useCallback } from 'react';
import PropTypes from 'prop-types';

const ZoomableCanvas = ({ children }) => {
  const [transform, setTransform] = useState({
    scale: 1,
    x: 0,
    y: 0
  });
  const [isPanning, setIsPanning] = useState(false);
  const [startPan, setStartPan] = useState({ x: 0, y: 0 });
  const canvasRef = useRef(null);

  const handleWheel = useCallback((e) => {
    e.preventDefault();
    
    const rect = canvasRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    const delta = -e.deltaY;
    const zoomFactor = 0.001;
    const newScale = Math.min(Math.max(0.5, transform.scale + delta * zoomFactor * transform.scale), 3);
    
    const newX = mouseX - (mouseX - transform.x) * (newScale / transform.scale);
    const newY = mouseY - (mouseY - transform.y) * (newScale / transform.scale);
    
    setTransform({
      scale: newScale,
      x: newX,
      y: newY
    });
  }, [transform]);

  const handlePanStart = useCallback((e) => {
    if (e.button !== 0) return;
    setIsPanning(true);
    setStartPan({
      x: e.clientX - transform.x,
      y: e.clientY - transform.y
    });
  }, [transform.x, transform.y]);

  const handlePanMove = useCallback((e) => {
    if (!isPanning) return;
    
    setTransform({
      ...transform,
      x: e.clientX - startPan.x,
      y: e.clientY - startPan.y
    });
  }, [isPanning, transform, startPan.x, startPan.y]);

  const handlePanEnd = useCallback(() => {
    setIsPanning(false);
  }, []);

  const handleZoom = useCallback((direction) => {
    const zoomFactor = direction === 'in' ? 1.2 : 0.8;
    const newScale = Math.min(Math.max(0.5, transform.scale * zoomFactor), 3);
    
    const rect = canvasRef.current.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const newX = centerX - (centerX - transform.x) * (newScale / transform.scale);
    const newY = centerY - (centerY - transform.y) * (newScale / transform.scale);
    
    setTransform({
      scale: newScale,
      x: newX,
      y: newY
    });
  }, [transform.scale, transform.x, transform.y]);

  const handleResetZoom = useCallback(() => {
    setTransform({
      scale: 1,
      x: 0,
      y: 0
    });
  }, []);

  return (
    <div 
      ref={canvasRef}
      className="zoomable-canvas"
      onWheel={handleWheel}
      onMouseDown={handlePanStart}
      onMouseMove={handlePanMove}
      onMouseUp={handlePanEnd}
      onMouseLeave={handlePanEnd}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        cursor: isPanning ? 'grabbing' : 'grab',
      }}
    >
      <div
        style={{
          position: 'absolute',
          transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
          transformOrigin: '0 0',
          transition: isPanning ? 'none' : 'transform 0.2s ease-out',
          width: '100%',
          height: '100%',
        }}
      >
        {children}
      </div>

      {/* Zoom Controls */}
      <div style={{
        position: 'absolute',
        bottom: '20px',
        right: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        zIndex: 10,
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
        padding: '8px',
        userSelect: 'none',
      }}>
        <button 
          onClick={() => handleZoom('in')}
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '6px',
            border: '1px solid #e0e0e0',
            background: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            fontSize: '16px',
            color: '#333',
            transition: 'all 0.2s ease',
          }}
          onMouseOver={(e) => e.currentTarget.style.background = '#f5f5f5'}
          onMouseOut={(e) => e.currentTarget.style.background = 'white'}
        >
          +
        </button>
        <div style={{
          textAlign: 'center',
          fontSize: '12px',
          color: '#666',
          padding: '0 4px',
        }}>
          {Math.round(transform.scale * 100)}%
        </div>
        <button 
          onClick={() => handleZoom('out')}
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '6px',
            border: '1px solid #e0e0e0',
            background: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            fontSize: '16px',
            color: '#333',
            transition: 'all 0.2s ease',
          }}
          onMouseOver={(e) => e.currentTarget.style.background = '#f5f5f5'}
          onMouseOut={(e) => e.currentTarget.style.background = 'white'}
        >
          −
        </button>
        <div style={{
          height: '1px',
          background: '#e0e0e0',
          margin: '4px 0',
        }}></div>
        <button 
          onClick={handleResetZoom}
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '6px',
            border: '1px solid #e0e0e0',
            background: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            fontSize: '12px',
            color: '#333',
            transition: 'all 0.2s ease',
          }}
          title="Reset Zoom"
          onMouseOver={(e) => e.currentTarget.style.background = '#f5f5f5'}
          onMouseOut={(e) => e.currentTarget.style.background = 'white'}
        >
          1:1
        </button>
      </div>
    </div>
  );
};

ZoomableCanvas.propTypes = {
  children: PropTypes.node.isRequired,
};

export default ZoomableCanvas;
