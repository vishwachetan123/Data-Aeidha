import React from 'react';
import { 
  List, 
  ListItem, 
  ListItemIcon, 
  ListItemText, 
  IconButton, 
  Tooltip,
  Divider,
  Typography,
  Box,
  Paper,
  ListItemSecondaryAction
} from '@mui/material';
import { 
  Delete as DeleteIcon, 
  Edit as EditIcon, 
  Add as AddIcon,
  FilterList as FilterIcon,
  Transform as TransformIcon,
  Functions as FunctionsIcon,
  Sort as SortIcon,
  MergeType as JoinIcon
} from '@mui/icons-material';
import { useData } from '../../contexts/DataContext.jsx';
import { styled } from '@mui/material/styles';

const OperationIcon = ({ type }) => {
  switch(type) {
    case 'filter':
      return <FilterIcon />;
    case 'transform':
      return <TransformIcon />;
    case 'aggregate':
      return <FunctionsIcon />;
    case 'sort':
      return <SortIcon />;
    case 'join':
      return <JoinIcon />;
    default:
      return <FilterIcon />;
  }
};

const StyledListItem = styled(ListItem)(({ theme, selected }) => ({
  borderRadius: theme.shape.borderRadius,
  marginBottom: theme.spacing(0.5),
  backgroundColor: selected ? theme.palette.action.selected : 'transparent',
  '&:hover': {
    backgroundColor: theme.palette.action.hover,
  },
  transition: theme.transitions.create('background-color', {
    duration: theme.transitions.duration.shortest,
  }),
}));

const OperationList = ({ 
  onAddOperation, 
  onEditOperation, 
  onDeleteOperation,
  onSelectOperation,
  operations = [],
  selectedOperationId,
  operationTypes = [],
  className 
}) => {
  const { removeOperation } = useData();
  
  // Debug logging
  console.log('OperationList - Received operations:', operations);
  console.log('OperationList - operationTypes:', operationTypes);
  console.log('OperationList - selectedOperationId:', selectedOperationId);

  const getOperationLabel = (operation) => {
    const opType = operationTypes.find(ot => ot.id === operation.type);
    if (!opType) return operation.type;
    
    switch(operation.type) {
      case 'filter':
        return `Filter: ${operation.parameters?.column || ''} ${operation.parameters?.operator || ''} ${operation.parameters?.value || ''}`;
      case 'transform':
        return `Transform: ${operation.parameters?.column || ''} (${operation.parameters?.operation || ''})`;
      case 'aggregate':
        const groupBy = operation.parameters?.groupBy?.join(', ') || '';
        return `Aggregate: Group by ${groupBy}`;
      case 'sort':
        return `Sort: ${operation.parameters?.columns?.map(c => c.column + (c.desc ? ' desc' : '')).join(', ') || ''}`;
      case 'join':
        return `Join: ${operation.parameters?.on || ''} (${operation.parameters?.how || 'inner'})`;
      default:
        return opType.name;
    }
  };

  const handleOperationClick = (operation) => {
    if (onSelectOperation) {
      onSelectOperation(operation.id);
    }
  };

  const handleDelete = (e, operationId) => {
    e.stopPropagation();
    if (onDeleteOperation) {
      onDeleteOperation(operationId);
    } else {
      removeOperation(operationId);
    }
  };

  const handleEdit = (e, operation) => {
    e.stopPropagation();
    if (onEditOperation) onEditOperation(operation);
  };

  return (
    <Paper className={className} elevation={0}>
      <Box p={2}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6">Operations</Typography>
          <Tooltip title="Add Operation">
            <IconButton 
              color="primary" 
              size="small"
              onClick={onAddOperation}
              disabled={!onAddOperation}
            >
              <AddIcon />
            </IconButton>
          </Tooltip>
        </Box>
        
        <List dense>
          {operations.length === 0 ? (
            <Typography variant="body2" color="textSecondary" align="center" sx={{ py: 2 }}>
              No operations yet. Click + to add one.
            </Typography>
          ) : (
            operations.map((operation) => (
              <StyledListItem
                key={operation.id}
                button
                selected={selectedOperationId === operation.id}
                onClick={() => handleOperationClick(operation)}
              >
                <ListItemIcon>
                  <OperationIcon type={operation.type} />
                </ListItemIcon>
                <ListItemText
                  primary={operation.name || `Operation ${operation.id}`}
                  secondary={getOperationLabel(operation)}
                  primaryTypographyProps={{
                    variant: 'body2',
                    noWrap: true,
                    style: { fontWeight: selectedOperationId === operation.id ? 'bold' : 'normal' }
                  }}
                  secondaryTypographyProps={{ variant: 'caption', noWrap: true }}
                />
                <ListItemSecondaryAction>
                  <IconButton
                    edge="end"
                    size="small"
                    onClick={(e) => handleEdit(e, operation)}
                    sx={{ mr: 0.5 }}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    edge="end"
                    size="small"
                    onClick={(e) => handleDelete(e, operation.id)}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </ListItemSecondaryAction>
              </StyledListItem>
            ))
          )}
        </List>
        
        {operations.length === 0 ? (
          <Box 
            display="flex" 
            flexDirection="column" 
            alignItems="center" 
            justifyContent="center" 
            p={4}
            textAlign="center"
          >
            <Typography color="textSecondary" variant="body2">
              No operations added yet. Click the + button to add your first operation.
            </Typography>
          </Box>
        ) : (
          <List dense disablePadding>
            {operations.map((operation, index) => {
              const opType = operationTypes.find(ot => ot.id === operation.type);
              return (
                <React.Fragment key={operation.id}>
                  <StyledListItem
                    button
                    selected={selectedOperationId === operation.id}
                    onClick={() => selectOperation(operation.id)}
                  >
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      <OperationIcon type={operation.type} />
                    </ListItemIcon>
                    <ListItemText 
                      primary={
                        <Typography variant="body2" noWrap>
                          {getOperationLabel(operation)}
                        </Typography>
                      }
                      secondary={
                        <Typography variant="caption" color="textSecondary" noWrap>
                          {opType?.description || 'Operation'}
                        </Typography>
                      }
                    />
                    <ListItemSecondaryAction>
                      <Tooltip title="Edit">
                        <IconButton 
                          edge="end" 
                          size="small" 
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditOperation(operation);
                          }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton 
                          edge="end" 
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeOperation(operation.id);
                          }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </ListItemSecondaryAction>
                  </StyledListItem>
                  {index < operations.length - 1 && <Divider variant="inset" component="li" />}
                </React.Fragment>
              );
            })}
          </List>
        )}
      </Box>
    </Paper>
  );
};

export default OperationList;
