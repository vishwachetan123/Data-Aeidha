import React from 'react';
import { Handle, Position } from 'reactflow';

const HexNode = ({ data, selected, isConnectable }) => {
  const icon = data?.icon || '⚙️';
  const label = data?.label || 'Hex Node';

  return (
    <div
      className={`hj-node ${selected ? 'selected' : ''}`}
      style={{
        position: 'relative',
        width: '120px',
        height: '120px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
      }}
    >
      {/* Hexagon SVG */}
      <svg 
        width="100" 
        height="100" 
        viewBox="0 0 112 120"
        style={{ 
          position: 'absolute',
          top: 0,
          zIndex: 1
        }}
      >
        <polygon
          points="104.5,28 104.5,84 56,112 7.5,84 7.5,28 56,0"
          fill="transparent"
          stroke="#38bdf8"
          strokeWidth="3"
        />
      </svg>

      {/* Text Container - Overlapping bottom */}
      <div style={{
        position: 'absolute',
        bottom: '10px',
        left: '50%',
        transform: 'translateX(-50%)',
        textAlign: 'center',
        zIndex: 2,
        background: 'white',
        padding: '4px 8px',
        borderRadius: '4px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        minWidth: '80px'
      }}>
        <div style={{ fontSize: '22px', lineHeight: 1 }}>{icon}</div>
        <div style={{ 
          fontSize: '12px',
          fontWeight: 600,
          color: '#0f172a',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        }}>
          {label}
        </div>
      </div>

      {/* Connection Handles */}
      <Handle
        type="source"
        position={Position.Right}
        style={{ 
          opacity: 0,
          width: '12px',
          height: '12px',
          right: '-6px',
          top: '50%',
          transform: 'translateY(-50%)',
          pointerEvents: 'auto'
        }}
        isConnectable={isConnectable}
      />
      <Handle
        type="target"
        position={Position.Left}
        style={{ 
          opacity: 0,
          width: '12px',
          height: '12px',
          left: '-6px',
          top: '50%',
          transform: 'translateY(-50%)',
          pointerEvents: 'auto'
        }}
        isConnectable={isConnectable}
      />


    
      
    </div>
  );
};

export default HexNode;
