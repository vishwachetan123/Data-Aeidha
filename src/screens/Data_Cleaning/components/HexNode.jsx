import React from 'react';
import { Handle, Position } from 'reactflow';
import './PipelineCanvas.css';

const HexNode = ({ data, selected, isConnectable }) => {
  const icon = data?.icon || '⚙️';
  const label = data?.label || 'Hex Node';

  return (
    <div
      className={`hj-node ${selected ? 'selected' : ''}`}
      style={{
        position: 'relative',
        width: 120,
        height: 140, // extra space for label above
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {/* Label above the node */}
      <div
        style={{
          marginBottom: 4,
          fontWeight: 600,
          fontSize: '14px',
          color: '#0f172a',
          textAlign: 'center',
        }}
      >
        {label}
      </div>

      {/* Hexagon SVG */}
      <div style={{ position: 'relative', width: 120, height: 120 }}>
        <svg
          viewBox="0 0 112 120"
          width="120"
          height="120"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            filter: 'drop-shadow(rgba(15, 23, 42, 0.06) 0px 6px 12px)',
          }}
        >
          <polygon
            points="104.49742261192857,28 104.49742261192857,84 56,112 7.50257738807143,84 7.50257738807143,28 56,0"
            fill="transparent"
            stroke="#38bdf8"
            strokeWidth="3"
          />
        </svg>

        {/* Centered icon inside hex */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            textAlign: 'center',
            color: '#0f172a',
            fontWeight: 600,
            fontSize: '22px',
            pointerEvents: 'none',
          }}
        >
          {icon}
        </div>

        {/* Handles */}
        <Handle
          type="target"
          position={Position.Top}
          style={{ background: '#0ea5e9', width: 10, height: 10 }}
          isConnectable={isConnectable}
        />
        <Handle
          type="source"
          position={Position.Bottom}
          style={{ background: '#0ea5e9', width: 10, height: 10 }}
          isConnectable={isConnectable}
        />
      </div>
    </div>
  );
};

export default HexNode;
