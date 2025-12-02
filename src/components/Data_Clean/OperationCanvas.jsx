import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Box, Divider, IconButton, Paper, Tooltip, Zoom, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import { 
  ZoomIn as ZoomInIcon, 
  ZoomOut as ZoomOutIcon, 
  ZoomOutMap as FitScreenIcon,
  PanTool as PanToolIcon,
  TouchApp as SelectIcon,
  Delete as DeleteIcon,
  Link as LinkIcon
} from '@mui/icons-material';

const CanvasContainer = styled(Paper)({
  position: 'relative',
  width: '100%',
  height: '600px',
  overflow: 'hidden',
  backgroundColor: '#f8f9fa',
  borderRadius: '8px',
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
});

const CanvasContent = styled('div')({
  position: 'absolute',
  transformOrigin: '0 0',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  padding: '40px',
  minWidth: '100%',
  minHeight: '100%',
  transition: 'transform 0.2s ease-out'
});

const Controls = styled(Box)({
  position: 'absolute',
  top: '16px',
  right: '16px',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  zIndex: 10,
  backgroundColor: 'rgba(255, 255, 255, 0.9)',
  padding: '8px',
  borderRadius: '8px',
  boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
});

const Hexagon = styled('div')(({ selected, theme }) => ({
  position: 'relative',
  width: '120px',
  height: '140px',
  backgroundColor: selected ? theme.palette.primary.light : '#fff',
  clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  margin: '10px',
  boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
  '&:hover': {
    transform: 'scale(1.05)',
    boxShadow: '0 6px 12px rgba(0,0,0,0.15)'
  }
}));

const OperationCanvas = ({ operations, selectedOperationId, onSelectOperation, onDeleteOperation }) => {
  const canvasRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [startPan, setStartPan] = useState({ x: 0, y: 0 });

  // Handle zoom in
  const zoomIn = useCallback(() => {
    setScale(prev => Math.min(prev + 0.1, 2));
  }, []);

  // Handle zoom out
  const zoomOut = useCallback(() => {
    setScale(prev => Math.max(prev - 0.1, 0.5));
  }, []);

  // Handle fit to screen
  const fitToScreen = useCallback(() => {
    if (canvasRef.current) {
      setScale(1);
      setPosition({ x: 0, y: 0 });
    }
  }, []);

  // Handle mouse down for panning
  const handleMouseDown = (e) => {
    if (!isPanning) return;
    e.preventDefault();
    setStartPan({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
    
    // Add global mouse move and up listeners
    const handleMouseMove = (e) => {
      if (!isPanning) return;
      setPosition({
        x: e.clientX - startPan.x,
        y: e.clientY - startPan.y
      });
    };

    const handleMouseUp = () => {
      setIsPanning(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };


  // Toggle pan mode
  const togglePanMode = () => {
    setIsPanning(prev => !prev);
  };

  // Handle operation selection
  const handleSelectOperation = (operationId, e) => {
    e.stopPropagation();
    onSelectOperation(operationId);
  };

  // Handle operation deletion
  const handleDeleteOperation = (operationId, e) => {
    e.stopPropagation();
    onDeleteOperation(operationId);
  };

  return (
    <CanvasContainer 
      ref={canvasRef}
      onMouseDown={handleMouseDown}
      sx={{ cursor: isPanning ? 'grabbing' : 'default' }}
    >
      <CanvasContent
        style={{
          transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
          cursor: isPanning ? 'grabbing' : 'default'
        }}
      >
        {operations.map((operation, index) => (
          <Zoom in={true} key={operation.id} style={{ transitionDelay: `${index * 100}ms` }}>
            <Hexagon
              selected={selectedOperationId === operation.id}
              onClick={(e) => handleSelectOperation(operation.id, e)}
            >
              <Box sx={{ 
                position: 'absolute', 
                top: 0, 
                right: 0,
                padding: '4px',
                zIndex: 1
              }}>
                <IconButton 
                  size="small" 
                  onClick={(e) => handleDeleteOperation(operation.id, e)}
                  sx={{ 
                    color: 'error.main',
                    backgroundColor: 'rgba(255,255,255,0.8)',
                    '&:hover': {
                      backgroundColor: 'rgba(255,0,0,0.1)'
                    },
                    padding: '4px'
                  }}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Box>
              <Box sx={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center',
                padding: '8px',
                textAlign: 'center'
              }}>
                <Box sx={{ 
                  width: '40px', 
                  height: '40px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '8px',
                  color: 'primary.main'
                }}>
                  {operation.icon || <LinkIcon />}
                </Box>
                <Typography variant="caption" noWrap sx={{ 
                  maxWidth: '100%',
                  fontWeight: 'bold',
                  color: selectedOperationId === operation.id ? 'white' : 'text.primary'
                }}>
                  {operation.name}
                </Typography>
                <Typography variant="caption" sx={{ 
                  fontSize: '0.6rem',
                  color: selectedOperationId === operation.id ? 'rgba(255,255,255,0.8)' : 'text.secondary'
                }}>
                  {operation.type}
                </Typography>
              </Box>
            </Hexagon>
          </Zoom>
        ))}
      </CanvasContent>

      <Controls>
        <Tooltip title="Select Mode" placement="left">
          <IconButton 
            onClick={() => setIsPanning(false)}
            color={!isPanning ? 'primary' : 'default'}
            size="small"
          >
            <SelectIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="Pan Mode" placement="left">
          <IconButton 
            onClick={togglePanMode}
            color={isPanning ? 'primary' : 'default'}
            size="small"
          >
            <PanToolIcon />
          </IconButton>
        </Tooltip>
        <Divider sx={{ my: 0.5 }} />
        <Tooltip title="Zoom In" placement="left">
          <IconButton onClick={zoomIn} size="small">
            <ZoomInIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="Zoom Out" placement="left">
          <IconButton onClick={zoomOut} size="small">
            <ZoomOutIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="Fit to Screen" placement="left">
          <IconButton onClick={fitToScreen} size="small">
            <FitScreenIcon />
          </IconButton>
        </Tooltip>
      </Controls>
    </CanvasContainer>
  );
};

export default OperationCanvas;
