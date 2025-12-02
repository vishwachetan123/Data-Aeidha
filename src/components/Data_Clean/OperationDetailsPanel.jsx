import React from 'react';
import { Box, Typography, Divider, TextField, FormControl, InputLabel, Select, MenuItem, FormControlLabel, Checkbox, Button, Paper, IconButton } from '@mui/material';
import { styled } from '@mui/material/styles';
import { Delete as DeleteIcon, Edit as EditIcon, Check as CheckIcon, Close as CloseIcon } from '@mui/icons-material';

const PanelContainer = styled(Paper)({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  borderRadius: '8px',
  overflow: 'hidden',
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
});

const PanelHeader = styled(Box)(({ theme }) => ({
  padding: theme.spacing(2),
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center'
}));

const PanelContent = styled(Box)(({ theme }) => ({
  padding: theme.spacing(2),
  flex: 1,
  overflowY: 'auto'
}));

const ParameterItem = styled(Box)(({ theme, missing }) => ({
  marginBottom: theme.spacing(2),
  padding: theme.spacing(1.5),
  borderRadius: '4px',
  backgroundColor: missing ? 'rgba(255, 0, 0, 0.05)' : 'transparent',
  border: `1px solid ${missing ? theme.palette.error.light : theme.palette.divider}`,
  '&:hover': {
    backgroundColor: theme.palette.action.hover
  }
}));

const OperationDetailsPanel = ({ 
  operation, 
  operationTypes, 
  onUpdateParameter, 
  onDeleteOperation,
  onClose
}) => {
  if (!operation) {
    return (
      <PanelContainer>
        <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" height="100%" p={4}>
          <Typography variant="h6" color="textSecondary" align="center">
            Select an operation to view details
          </Typography>
          <Typography variant="body2" color="textSecondary" align="center" sx={{ mt: 1 }}>
            Click on any operation in the canvas to see its parameters and settings
          </Typography>
        </Box>
      </PanelContainer>
    );
  }

  const operationType = operationTypes.find(ot => ot.id === operation.type) || {};
  const parameters = operation.parameters || {};

  const handleParameterChange = (paramName, value) => {
    onUpdateParameter({
      ...operation,
      parameters: {
        ...parameters,
        [paramName]: value
      }
    });
  };

  const renderParameterInput = (param) => {
    const value = parameters[param.name] || '';
    const isMissing = param.required && !value;

    switch (param.type) {
      case 'select':
        return (
          <FormControl fullWidth size="small" error={isMissing}>
            <InputLabel>{param.label}</InputLabel>
            <Select
              value={value || ''}
              label={param.label}
              onChange={(e) => handleParameterChange(param.name, e.target.value)}
            >
              {param.options?.map(option => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        );
      
      case 'checkbox':
        return (
          <FormControlLabel
            control={
              <Checkbox
                checked={!!value}
                onChange={(e) => handleParameterChange(param.name, e.target.checked)}
                color="primary"
              />
            }
            label={param.label}
          />
        );

      case 'number':
        return (
          <TextField
            fullWidth
            type="number"
            label={param.label}
            value={value}
            onChange={(e) => handleParameterChange(param.name, e.target.value)}
            size="small"
            error={isMissing}
            helperText={isMissing ? 'This field is required' : ''}
          />
        );

      default:
        return (
          <TextField
            fullWidth
            label={param.label}
            value={value || ''}
            onChange={(e) => handleParameterChange(param.name, e.target.value)}
            size="small"
            error={isMissing}
            helperText={isMissing ? 'This field is required' : ''}
          />
        );
    }
  };

  return (
    <PanelContainer>
      <PanelHeader>
        <Box>
          <Typography variant="subtitle1" fontWeight="bold">
            {operationType.name || 'Operation Details'}
          </Typography>
          <Typography variant="caption">
            {operationType.description || 'Configure operation parameters'}
          </Typography>
        </Box>
        <Box>
          <IconButton size="small" onClick={onClose} sx={{ color: 'inherit' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      </PanelHeader>
      
      <PanelContent>
        {operationType.parameters?.length > 0 ? (
          <>
            <Typography variant="overline" color="textSecondary" display="block" gutterBottom>
              Parameters
            </Typography>
            
            {operationType.parameters.map((param) => {
              const value = parameters[param.name] || '';
              const isMissing = param.required && !value;
              
              return (
                <ParameterItem key={param.name} missing={isMissing}>
                  <Box display="flex" alignItems="center" mb={1}>
                    <Typography variant="body2" fontWeight="medium">
                      {param.label}
                    </Typography>
                    {isMissing && (
                      <Typography variant="caption" color="error" sx={{ ml: 1 }}>
                        (Required)
                      </Typography>
                    )}
                  </Box>
                  {renderParameterInput(param)}
                </ParameterItem>
              );
            })}
          </>
        ) : (
          <Box textAlign="center" py={4}>
            <Typography variant="body2" color="textSecondary">
              No parameters available for this operation
            </Typography>
          </Box>
        )}
      </PanelContent>
      
      <Divider />
      
      <Box p={2} display="flex" justifyContent="space-between" alignItems="center">
        <Button
          variant="outlined"
          color="error"
          size="small"
          startIcon={<DeleteIcon />}
          onClick={() => onDeleteOperation(operation.id)}
        >
          Delete
        </Button>
        <Box>
          <Button
            variant="contained"
            color="primary"
            size="small"
            startIcon={<CheckIcon />}
            disabled={operationType.parameters?.some(
              param => param.required && !parameters[param.name]
            )}
          >
            Apply Changes
          </Button>
        </Box>
      </Box>
    </PanelContainer>
  );
};

export default OperationDetailsPanel;
