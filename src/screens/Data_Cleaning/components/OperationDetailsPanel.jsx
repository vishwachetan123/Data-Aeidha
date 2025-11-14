import React, { useMemo } from 'react';
import { 
  Box, 
  Typography, 
  Tabs, 
  Tab, 
  Paper, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow,
  Divider,
  IconButton,
  Tooltip
} from '@mui/material';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';

const OperationDetailsPanel = ({ 
  selectedNode, 
  onClose,
  onNodeUpdate,
  sampleData = []
}) => {
  const [tabValue, setTabValue] = React.useState(0);
  
  const generatedCode = useMemo(() => {
    if (!selectedNode?.data) return '';
    
    const { opType, params = {} } = selectedNode.data;
    const paramString = Object.entries(params)
      .map(([key, value]) => {
        if (value === undefined || value === null) return '';
        if (typeof value === 'string') return `${key}='${value}'`;
        return `${key}=${JSON.stringify(value)}`;
      })
      .filter(Boolean)
      .join(', ');
      
    return `# Python/PySpark code for ${opType}
result_df = df.${opType}(${paramString})`;
  }, [selectedNode]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(generatedCode);
  };

  if (!selectedNode) return null;

  const { data } = selectedNode;
  const hasSampleData = sampleData.length > 0;

  return (
    <Paper 
      elevation={3} 
      sx={{ 
        position: 'relative', 
        right: 20, 
        top: 20, 
        bottom: 20, 
        width: 450, 
        display: 'flex',
        flexDirection: 'column',
        zIndex: 10,
        overflow: 'hidden'
      }}
    >
      <Box sx={{ p: 2, borderBottom: '1px solid #e0e0e0' }}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">
            {data?.label || 'Operation Details'}
          </Typography>
          <IconButton onClick={onClose} size="small">
            ✕
          </IconButton>
        </Box>
        <Typography variant="subtitle2" color="textSecondary">
          {data?.opType?.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
        </Typography>
      </Box>

      <Tabs 
        value={tabValue} 
        onChange={handleTabChange}
        variant="fullWidth"
        sx={{ borderBottom: '1px solid #e0e0e0' }}
      >
        <Tab label="Parameters" />
        <Tab label="Code" />
        {hasSampleData && <Tab label="Preview" />}
      </Tabs>

      <Box sx={{ p: 2, overflowY: 'auto', flex: 1 }}>
        {tabValue === 0 && (
          <Box>
            {data?.description && (
              <Typography variant="body2" paragraph>
                {data.description}
              </Typography>
            )}
            
            <Typography variant="subtitle2" gutterBottom>
              Parameters:
            </Typography>
            
            {data?.params ? (
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Parameter</TableCell>
                      <TableCell>Value</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {Object.entries(data.params).map(([key, value]) => (
                      <TableRow key={key}>
                        <TableCell>{key}</TableCell>
                        <TableCell>
                          {value === undefined || value === null ? (
                            <Typography color="error" variant="caption">
                              Not set
                            </Typography>
                          ) : typeof value === 'object' ? (
                            JSON.stringify(value)
                          ) : (
                            String(value)
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Typography variant="body2" color="textSecondary">
                No parameters configured
              </Typography>
            )}
          </Box>
        )}

        {tabValue === 1 && (
          <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
              <Typography variant="subtitle2" gutterBottom>
                Generated Code:
              </Typography>
              <Tooltip title="Copy to clipboard">
                <IconButton size="small" onClick={handleCopyCode}>
                  <ContentCopyIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
            <SyntaxHighlighter 
              language="python" 
              style={atomDark}
              customStyle={{
                margin: 0,
                borderRadius: 4,
                fontSize: '0.8rem',
                maxHeight: 300,
                overflow: 'auto'
              }}
            >
              {generatedCode}
            </SyntaxHighlighter>
            
            <Box mt={2}>
              <Typography variant="caption" color="textSecondary">
                Note: This is auto-generated code. Make sure to import required libraries.
              </Typography>
            </Box>
          </Box>
        )}

        {tabValue === 2 && hasSampleData && (
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Data Preview:
            </Typography>
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    {Object.keys(sampleData[0] || {}).map((key) => (
                      <TableCell key={key}>{key}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {sampleData.slice(0, 5).map((row, i) => (
                    <TableRow key={i}>
                      {Object.values(row).map((value, j) => (
                        <TableCell key={j}>
                          {value === null || value === undefined ? (
                            <Typography color="error" variant="caption">
                              null
                            </Typography>
                          ) : (
                            String(value)
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            {sampleData.length > 5 && (
              <Typography variant="caption" color="textSecondary">
                Showing 5 of {sampleData.length} rows
              </Typography>
            )}
          </Box>
        )}
      </Box>
    </Paper>
  );
};

export default OperationDetailsPanel;
