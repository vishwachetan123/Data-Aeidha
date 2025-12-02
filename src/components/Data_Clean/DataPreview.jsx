import React, { useMemo } from 'react';
import {
  Box,
  Paper,
  Tabs,
  Tab,
  Typography,
  CircularProgress,
  IconButton,
  Tooltip,
  useTheme,
} from '@mui/material';
import {
  TableView as TableViewIcon,
  BarChart as BarChartIcon,
  ShowChart as LineChartIcon,
  PieChart as PieChartIcon,
  Refresh as RefreshIcon,
  GridOn as GridOnIcon,
  GridOff as GridOffIcon,
} from '@mui/icons-material';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import { useData } from '../../contexts/DataContext.jsx';

const TabPanel = (props) => {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`data-preview-tabpanel-${index}`}
      aria-labelledby={`data-preview-tab-${index}`}
      style={{ height: '100%' }}
      {...other}
    >
      {value === index && (
        <Box p={0} height="100%" display="flex" flexDirection="column">
          {children}
        </Box>
      )}
    </div>
  );
};

const a11yProps = (index) => ({
  id: `data-preview-tab-${index}`,
  'aria-controls': `data-preview-tabpanel-${index}`,
});

const DataPreview = ({ height = 400, onRefresh }) => {
  const theme = useTheme();
  const { previewData, isLoading } = useData();
  const [tabValue, setTabValue] = React.useState(0);
  const [showGrid, setShowGrid] = React.useState(true);
  const [showToolbar, setShowToolbar] = React.useState(true);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const columns = useMemo(() => {
    if (!previewData?.before?.length) return [];
    
    return Object.keys(previewData.before[0] || {}).map((field) => ({
      field,
      headerName: field,
      flex: 1,
      minWidth: 150,
    }));
  }, [previewData]);

  const renderDataGrid = (data, label) => (
    <Box flex={1} minHeight={0} display="flex" flexDirection="column">
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={1}
        px={1}
      >
        <Typography variant="subtitle2">{label}</Typography>
        <Box>
          <Tooltip title={showGrid ? 'Hide grid lines' : 'Show grid lines'}>
            <IconButton
              size="small"
              onClick={() => setShowGrid(!showGrid)}
              color={showGrid ? 'primary' : 'default'}
            >
              {showGrid ? <GridOnIcon fontSize="small" /> : <GridOffIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
          <Tooltip title={showToolbar ? 'Hide toolbar' : 'Show toolbar'}>
            <IconButton
              size="small"
              onClick={() => setShowToolbar(!showToolbar)}
              color={showToolbar ? 'primary' : 'default'}
            >
              {showToolbar ? <TableViewIcon fontSize="small" /> : <TableViewIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
          {onRefresh && (
            <Tooltip title="Refresh data">
              <IconButton size="small" onClick={onRefresh}>
                <RefreshIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>
      <Box flex={1} minHeight={0}>
        {isLoading ? (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            height="100%"
          >
            <CircularProgress size={24} />
          </Box>
        ) : (
          <DataGrid
            rows={data || []}
            columns={columns}
            pageSize={10}
            rowsPerPageOptions={[5, 10, 20]}
            disableSelectionOnClick
            density="compact"
            getRowId={(row) => row.id || row._id || JSON.stringify(row)}
            sx={{
              '& .MuiDataGrid-cell': {
                fontSize: '0.75rem',
              },
              '& .MuiDataGrid-columnHeader': {
                fontSize: '0.75rem',
                fontWeight: 600,
              },
            }}
            components={{
              Toolbar: showToolbar ? GridToolbar : null,
            }}
            showCellRightBorder={showGrid}
            showColumnRightBorder={showGrid}
          />
        )}
      </Box>
    </Box>
  );

  return (
    <Paper elevation={0} sx={{ height, display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="data preview tabs"
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab
            label="Before"
            icon={<TableViewIcon />}
            iconPosition="start"
            {...a11yProps(0)}
            sx={{ minHeight: 48 }}
          />
          <Tab
            label="After"
            icon={<TableViewIcon />}
            iconPosition="start"
            disabled={!previewData?.after}
            {...a11yProps(1)}
            sx={{ minHeight: 48 }}
          />
          <Tab
            label="Statistics"
            icon={<BarChartIcon />}
            iconPosition="start"
            disabled={!previewData?.after}
            {...a11yProps(2)}
            sx={{ minHeight: 48 }}
          />
          <Tab
            label="Charts"
            icon={<LineChartIcon />}
            iconPosition="start"
            disabled={!previewData?.after}
            {...a11yProps(3)}
            sx={{ minHeight: 48 }}
          />
        </Tabs>
      </Box>

      <TabPanel value={tabValue} index={0} style={{ flex: 1, minHeight: 0 }}>
        {renderDataGrid(previewData?.before, 'Original Data')}
      </TabPanel>

      <TabPanel value={tabValue} index={1} style={{ flex: 1, minHeight: 0 }}>
        {previewData?.after ? (
          renderDataGrid(previewData.after, 'Transformed Data')
        ) : (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            height="100%"
            color="text.secondary"
          >
            <Typography>Apply operations to see the transformed data</Typography>
          </Box>
        )}
      </TabPanel>

      <TabPanel value={tabValue} index={2} style={{ flex: 1, minHeight: 0 }}>
        <Box p={2}>
          <Typography variant="h6">Statistics</Typography>
          <Typography color="textSecondary" variant="body2">
            Statistical analysis will be displayed here
          </Typography>
        </Box>
      </TabPanel>

      <TabPanel value={tabValue} index={3} style={{ flex: 1, minHeight: 0 }}>
        <Box p={2}>
          <Typography variant="h6">Charts</Typography>
          <Typography color="textSecondary" variant="body2">
            Data visualization charts will be displayed here
          </Typography>
        </Box>
      </TabPanel>
    </Paper>
  );
};

export default DataPreview;
