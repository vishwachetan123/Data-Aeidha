import React from 'react';
import PropTypes from 'prop-types';

const ConnectionLine = ({ source, target, isSelected, onClick }) => {
  const sourceX = source.x + 100; // Right side of source node
  const sourceY = source.y + 40;  // Middle of source node
  const targetX = target.x;       // Left side of target node
  const targetY = target.y + 40;  // Middle of target node

  // Calculate direction and distance
  const dx = targetX - sourceX;
  const dy = targetY - sourceY;
  const dist = Math.sqrt(dx * dx + dy * dy);
  
  // Control points for Bezier curve (n8n style)
  const controlX1 = sourceX + Math.max(80, dist * 0.3);
  const controlY1 = sourceY;
  const controlX2 = targetX - Math.max(80, dist * 0.3);
  const controlY2 = targetY;

  // Path for the connection
  const path = `M${sourceX},${sourceY} C${controlX1},${controlY1} ${controlX2},${controlY2} ${targetX},${targetY}`;

  return (
    <g>
      {/* Main connection line with gradient */}
      <path
        d={path}
        fill="none"
        stroke={isSelected ? '#ff9a3c' : '#c3c4c7'}
        strokeWidth={isSelected ? 3 : 2}
        strokeLinecap="round"
        style={{
          transition: 'all 0.2s ease',
          cursor: 'pointer',
          pointerEvents: 'stroke',
          strokeWidth: isSelected ? '3px' : '2px',
          filter: isSelected ? 'drop-shadow(0 0 4px rgba(255, 154, 60, 0.5))' : 'none',
        }}
        onClick={onClick}
      />
      
      {/* Hover effect layer */}
      <path
        d={path}
        fill="none"
        stroke="transparent"
        strokeWidth="20"
        strokeLinecap="round"
        style={{
          cursor: 'pointer',
          pointerEvents: 'stroke',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.previousSibling.style.stroke = '#ff9a3c';
          e.currentTarget.previousSibling.style.strokeWidth = '3px';
        }}
        onMouseLeave={(e) => {
          if (!isSelected) {
            e.currentTarget.previousSibling.style.stroke = '#c3c4c7';
            e.currentTarget.previousSibling.style.strokeWidth = '2px';
          }
        }}
        onClick={onClick}
      />
      
      {/* Arrowhead */}
      <path
        d={`M${targetX - 6},${targetY - 5} L${targetX},${targetY} L${targetX - 6},${targetY + 5}`}
        fill="none"
        stroke={isSelected ? '#ff9a3c' : '#c3c4c7'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          transition: 'all 0.2s ease',
          pointerEvents: 'none',
        }}
      />
    </g>
  );
};

ConnectionLine.propTypes = {
  source: PropTypes.shape({
    x: PropTypes.number.isRequired,
    y: PropTypes.number.isRequired,
  }).isRequired,
  target: PropTypes.shape({
    x: PropTypes.number.isRequired,
    y: PropTypes.number.isRequired,
  }).isRequired,
  isSelected: PropTypes.bool,
  onClick: PropTypes.func,
};

ConnectionLine.defaultProps = {
  isSelected: false,
  onClick: () => {},
};

export default ConnectionLine;
