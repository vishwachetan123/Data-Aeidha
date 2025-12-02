import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  FormControlLabel,
  Checkbox,
  Divider,
  Typography,
  Box,
  IconButton,
  Tooltip,
  Chip,
  Autocomplete,
  FormHelperText,
  Tabs,
  Tab,
} from '@mui/material';
import {
  Close as CloseIcon,
  HelpOutline as HelpOutlineIcon,
  Code as CodeIcon,
  Preview as PreviewIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';
import { useData } from '../../contexts/DataContext.jsx';

const TabPanel = (props) => {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`operation-dialog-tabpanel-${index}`}
      aria-labelledby={`operation-dialog-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 2 }}>{children}</Box>}
    </div>
  );
};

const a11yProps = (index) => ({
  id: `operation-dialog-tab-${index}`,
  'aria-controls': `operation-dialog-tabpanel-${index}`,
});

const OperationDialog = ({ open, onClose, operation: initialOperation, operationType, mode = 'add' }) => {
  const { source, operations, addOperation, updateOperation, operationTypes } = useData();
  const [tabValue, setTabValue] = useState(0);
  const [operation, setOperation] = useState({
    id: `op_${Date.now()}`,
    type: operationType?.id || '',
    name: operationType?.name || 'New Operation',
    description: operationType?.description || '',
    parameters: {},
    enabled: true,
  });
  
  const [errors, setErrors] = useState({});
  const [isDirty, setIsDirty] = useState(false);
  const [availableColumns, setAvailableColumns] = useState([]);

  // Initialize form when operation type changes or when editing an existing operation
  useEffect(() => {
    if (mode === 'edit' && initialOperation) {
      setOperation(initialOperation);
    } else if (operationType) {
      // Initialize parameters with default values
      const defaultParams = {};
      operationType.parameters.forEach(param => {
        if (param.defaultValue !== undefined) {
          defaultParams[param.name] = param.defaultValue;
        } else if (param.type === 'boolean') {
          defaultParams[param.name] = false;
        } else if (param.type === 'number') {
          defaultParams[param.name] = 0;
        } else if (param.type === 'select') {
          defaultParams[param.name] = param.options?.[0] || '';
        } else if (param.type === 'column-multi') {
          defaultParams[param.name] = [];
        } else {
          defaultParams[param.name] = '';
        }
      });
      
      setOperation(prev => ({
        ...prev,
        type: operationType.id,
        name: operationType.name,
        description: operationType.description,
        parameters: { ...defaultParams, ...prev.parameters },
      }));
    }
    
    // Reset dirty state when dialog is opened/closed
    setIsDirty(false);
  }, [operationType, initialOperation, mode, open]);

  // Update available columns when source changes
  useEffect(() => {
    if (source?.sampleData?.[0]) {
      setAvailableColumns(Object.keys(source.sampleData[0]));
    }
  }, [source]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleParameterChange = (paramName, value) => {
    setOperation(prev => ({
      ...prev,
      parameters: {
        ...prev.parameters,
        [paramName]: value
      }
    }));
    setIsDirty(true);
  };

  const validateForm = () => {
    const newErrors = {};
    const opType = operationTypes.find(ot => ot.id === operation.type);
    
    if (!opType) {
      newErrors.general = 'Invalid operation type';
      setErrors(newErrors);
      return false;
    }

    // Check required parameters
    opType.parameters.forEach(param => {
      if (param.required) {
        const paramValue = operation.parameters[param.name];
        if (paramValue === undefined || paramValue === null || paramValue === '') {
          newErrors[param.name] = 'This field is required';
        } else if (param.type === 'column-multi' && paramValue.length === 0) {
          newErrors[param.name] = 'At least one column must be selected';
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) return;

    if (mode === 'edit') {
      updateOperation(operation);
    } else {
      addOperation(operation);
    }
    onClose();
  };

  const renderParameterInput = (param) => {
    const value = operation.parameters[param.name] ?? '';
    const error = errors[param.name];
    const fullWidth = true;

    switch (param.type) {
      case 'text':
        return (
          <TextField
            fullWidth={fullWidth}
            label={param.label || param.name}
            value={value}
            onChange={(e) => handleParameterChange(param.name, e.target.value)}
            error={!!error}
            helperText={error}
            size="small"
            variant="outlined"
          />
        );
      
      case 'number':
        return (
          <TextField
            fullWidth={fullWidth}
            type="number"
            label={param.label || param.name}
            value={value}
            onChange={(e) => handleParameterChange(param.name, Number(e.target.value))}
            error={!!error}
            helperText={error}
            size="small"
            variant="outlined"
          />
        );
      
      case 'boolean':
        return (
          <FormControlLabel
            control={
              <Checkbox
                checked={Boolean(value)}
                onChange={(e) => handleParameterChange(param.name, e.target.checked)}
                color="primary"
              />
            }
            label={param.label || param.name}
          />
        );
      
      case 'select':
        return (
          <FormControl fullWidth={fullWidth} error={!!error} size="small">
            <InputLabel>{param.label || param.name}</InputLabel>
            <Select
              value={value}
              onChange={(e) => handleParameterChange(param.name, e.target.value)}
              label={param.label || param.name}
            >
              {param.options?.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </Select>
            {error && <FormHelperText>{error}</FormHelperText>}
          </FormControl>
        );
      
      case 'column':
        return (
          <FormControl fullWidth={fullWidth} error={!!error} size="small">
            <Autocomplete
              options={availableColumns}
              value={value || ''}
              onChange={(e, newValue) => handleParameterChange(param.name, newValue || '')}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={param.label || 'Select column'}
                  variant="outlined"
                  error={!!error}
                  helperText={error}
                />
              )}
              disableClearable
              size="small"
            />
          </FormControl>
        );
      
      case 'column-multi':
        return (
          <FormControl fullWidth={fullWidth} error={!!error}>
            <Autocomplete
              multiple
              options={availableColumns}
              value={value || []}
              onChange={(e, newValue) => handleParameterChange(param.name, newValue)}
              renderTags={(value, getTagProps) =>
                value.map((option, index) => (
                  <Chip
                    label={option}
                    size="small"
                    {...getTagProps({ index })}
                    key={option}
                  />
                ))
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={param.label || 'Select columns'}
                  variant="outlined"
                  error={!!error}
                  helperText={error}
                  size="small"
                />
              )}
            />
          </FormControl>
        );
      
      default:
        return (
          <TextField
            fullWidth={fullWidth}
            label={param.label || param.name}
            value={value}
            onChange={(e) => handleParameterChange(param.name, e.target.value)}
            error={!!error}
            helperText={error}
            size="small"
            variant="outlined"
          />
        );
    }
  };

  if (!operationType) return null;

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="md" 
      fullWidth
      aria-labelledby="operation-dialog-title"
    >
      <DialogTitle id="operation-dialog-title">
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box display="flex" alignItems="center">
            <operationType.icon style={{ marginRight: 8 }} />
            {mode === 'edit' ? `Edit ${operationType.name}` : `Add ${operationType.name} Operation`}
          </Box>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      
      <Tabs
        value={tabValue}
        onChange={handleTabChange}
        aria-label="operation dialog tabs"
        sx={{ borderBottom: 1, borderColor: 'divider' }}
      >
        <Tab icon={<SettingsIcon />} label="Settings" {...a11yProps(0)} />
        <Tab icon={<CodeIcon />} label="Code Preview" {...a11yProps(1)} disabled={mode !== 'edit'} />
        <Tab icon={<PreviewIcon />} label="Data Preview" {...a11yProps(2)} disabled={mode !== 'edit'} />
      </Tabs>

      <TabPanel value={tabValue} index={0}>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Operation Name"
                value={operation.name}
                onChange={(e) => {
                  setOperation(prev => ({ ...prev, name: e.target.value }));
                  setIsDirty(true);
                }}
                size="small"
                variant="outlined"
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                value={operation.description}
                onChange={(e) => {
                  setOperation(prev => ({ ...prev, description: e.target.value }));
                  setIsDirty(true);
                }}
                multiline
                rows={2}
                size="small"
                variant="outlined"
              />
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ my: 1 }}>
                <Typography variant="subtitle2" color="textSecondary">
                  Parameters
                </Typography>
              </Divider>
            </Grid>

            {operationType.parameters.map((param) => (
              <Grid item xs={12} md={6} key={param.name}>
                <Box display="flex" alignItems="center" mb={1}>
                  <Typography variant="subtitle2">{param.label || param.name}</Typography>
                  {param.required && (
                    <Typography color="error" component="span" ml={0.5}>
                      *
                    </Typography>
                  )}
                  {param.helpText && (
                    <Tooltip title={param.helpText} arrow>
                      <HelpOutlineIcon fontSize="small" color="action" sx={{ ml: 0.5 }} />
                    </Tooltip>
                  )}
                </Box>
                {renderParameterInput(param)}
              </Grid>
            ))}
          </Grid>
        </DialogContent>
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <DialogContent dividers>
          <Typography variant="body2" color="textSecondary" paragraph>
            Code preview will be shown here when editing an operation.
          </Typography>
        </DialogContent>
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        <DialogContent dividers>
          <Typography variant="body2" color="textSecondary" paragraph>
            Data preview will be shown here when editing an operation.
          </Typography>
        </DialogContent>
      </TabPanel>

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button 
          onClick={handleSave} 
          color="primary" 
          variant="contained"
          disabled={!isDirty}
        >
          {mode === 'edit' ? 'Update' : 'Add'} Operation
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default OperationDialog;
