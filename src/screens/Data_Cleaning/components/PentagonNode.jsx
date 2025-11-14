import React from 'react';
import { Box, IconButton, Typography, Tooltip } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import WarningIcon from '@mui/icons-material/Warning';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { Handle } from 'reactflow';

const PentagonNode = React.memo(function PentagonNode({
  node,
  selected = false,
  onDragStart,
  onClick,
  onEdit,
  onDelete,
  data
}) {
  const NODE_WIDTH = 180;
  const NODE_HEIGHT = 110;
  const HEADER_HEIGHT = 30;

  // Operation info
  const operationName = data?.opType || 'Operation';
  const operationLabel = operationName
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  const hasMissingParams =
    data?.params &&
    Object.values(data.params).some(
      (param) => param === undefined || param === null || param === ''
    );

  const paramSummary = data?.params
    ? Object.entries(data.params)
        .map(([key, value]) => {
          const displayValue =
            value === undefined || value === null
              ? 'Not set'
              : typeof value === 'string'
              ? `"${value}"`
              : String(value);
          return `${key}: ${displayValue}`;
        })
        .join(', ')
    : 'No parameters';

  return (
    <Box
      onPointerDown={onDragStart}
      onClick={onClick}
      sx={{
        position: 'relative',
        width: NODE_WIDTH,
        height: NODE_HEIGHT,
        backgroundColor: '#fff',
        border: selected ? '2px solid #3b82f6' : '1px solid #e5e7eb',
        clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)',
        WebkitClipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)',
        boxShadow:
          '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)',
        transition: 'all 0.2s ease',
        cursor: 'grab',
        '&:hover': {
          boxShadow:
            '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05)',
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          height: HEADER_HEIGHT,
          backgroundColor: '#f3f4f6',
          borderBottom: '1px solid #e5e7eb',
          paddingX: 1.2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTopLeftRadius: 'inherit',
          borderTopRightRadius: 'inherit',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {hasMissingParams ? (
            <Tooltip title="Missing required parameters">
              <WarningIcon color="warning" fontSize="small" />
            </Tooltip>
          ) : (
            <CheckCircleIcon color="success" fontSize="small" />
          )}
          <Typography variant="subtitle2" noWrap>
            {operationLabel}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onEdit?.();
            }}
            sx={{
              p: '2px',
              color: 'text.secondary',
              '&:hover': { color: 'primary.main' },
            }}
          >
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onDelete?.();
            }}
            sx={{
              p: '2px',
              color: 'text.secondary',
              '&:hover': { color: 'error.main' },
            }}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      {/* Content */}
      <Box
        sx={{
          flex: 1,
          padding: 2,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <Tooltip title={paramSummary}>
          <Typography
            variant="caption"
            sx={{
              color: hasMissingParams ? '#ef4444' : '#6b7280',
              fontSize: '0.7rem',
              textAlign: 'center',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxHeight: '2.8em',
              lineHeight: '1.4',
              fontFamily: 'monospace',
              backgroundColor: hasMissingParams ? '#fef2f2' : 'transparent',
              borderRadius: '4px',
              px: 0.5,
            }}
          >
            {paramSummary}
          </Typography>
        </Tooltip>
      </Box>

      {/* Handles */}
      <Handle
        type="target"
        position="top"
        style={handleStyle('top')}
      />
      <Handle
        type="source"
        position="bottom"
        style={handleStyle('bottom')}
      />
      <Handle
        type="source"
        position="left"
        style={handleStyle('left')}
      />
      <Handle
        type="source"
        position="right"
        style={handleStyle('right')}
      />
    </Box>
  );
});

function handleStyle(position) {
  const base = {
    background: '#888',
    width: 10,
    height: 10,
    borderRadius: '50%',
    border: '2px solid white',
    boxShadow: '0 0 0 1px #9ca3af',
    zIndex: 10,
  };

  switch (position) {
    case 'top':
      return { ...base, left: '50%', transform: 'translateX(-50%)' };
    case 'bottom':
      return { ...base, left: '50%', transform: 'translateX(-50%)' };
    case 'left':
      return { ...base, top: '50%', transform: 'translateY(-50%)' };
    case 'right':
      return { ...base, top: '50%', right: -5, transform: 'translateY(-50%)' };
    default:
      return base;
  }
}

export default PentagonNode;
