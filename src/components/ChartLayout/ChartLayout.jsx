import React, { useState, useRef, useEffect } from 'react';
import './ChartLayout.css';

const ChartLayout = ({ children }) => {
  const [charts, setCharts] = useState(React.Children.toArray(children));
  const [layout, setLayout] = useState('horizontal'); // 'horizontal' or 'vertical'
  const [expandedChart, setExpandedChart] = useState(null);
  const containerRef = useRef(null);
  const [chartSizes, setChartSizes] = useState({});

  const handleExpand = (index) => {
    setExpandedChart(expandedChart === index ? null : index);
  };

  const handleResize = (index, direction, movementX) => {
    setChartSizes(prev => {
      const newSizes = { ...prev };
      const currentSize = newSizes[index] || 1;
      const nextSize = newSizes[index + 1] || 1;
      const totalSize = currentSize + nextSize;
      
      // Calculate new sizes based on drag direction
      const sizeChange = direction === 'left' ? -movementX : movementX;
      const newCurrentSize = Math.max(0.2, currentSize + sizeChange / 100);
      const newNextSize = totalSize - newCurrentSize;
      
      if (newNextSize >= 0.2) {
        newSizes[index] = newCurrentSize;
        newSizes[index + 1] = newNextSize;
      }
      
      return newSizes;
    });
  };

  const renderCharts = () => {
    return charts.map((chart, index) => {
      const isExpanded = expandedChart === index;
      const size = isExpanded ? 1 : chartSizes[index] || 1;
      
      return (
        <div
          key={index}
          className={`chart-container ${isExpanded ? 'expanded' : ''}`}
          style={{
            flex: size,
            minWidth: isExpanded ? '100%' : '300px'
          }}
        >
          <div className="chart-header">
            <span>Chart {index + 1}</span>
            <button onClick={() => handleExpand(index)}>
              {isExpanded ? 'Minimize' : 'Expand'}
            </button>
          </div>
          <div className="chart-content">
            {chart}
          </div>
          {index < charts.length - 1 && !isExpanded && (
            <div
              className="resize-handle"
              onMouseDown={(e) => {
                e.preventDefault();
                const startX = e.clientX;
                const handleMouseMove = (moveEvent) => {
                  handleResize(
                    index,
                    'right',
                    moveEvent.clientX - startX
                  );
                };
                const handleMouseUp = () => {
                  document.removeEventListener('mousemove', handleMouseMove);
                  document.removeEventListener('mouseup', handleMouseUp);
                };
                document.addEventListener('mousemove', handleMouseMove);
                document.addEventListener('mouseup', handleMouseUp);
              }}
            />
          )}
        </div>
      );
    });
  };

  return (
    <div className="chart-layout">
      <div className="layout-controls">
        <div className="layout-options">
          <button
            onClick={() => setLayout('horizontal')}
            className={layout === 'horizontal' ? 'active' : ''}
            title="Horizontal Layout"
          >
            ≡
          </button>
          <button
            onClick={() => setLayout('vertical')}
            className={layout === 'vertical' ? 'active' : ''}
            title="Vertical Layout"
          >
            ⋮
          </button>
        </div>
      </div>
      <div
        ref={containerRef}
        className={`charts-container ${layout}-layout`}
      >
        {renderCharts()}
      </div>
    </div>
  );
};

export default ChartLayout;