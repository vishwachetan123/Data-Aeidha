import React, { useState } from 'react';
import { useTheme } from '@mui/material/styles';
import './DataProfile.css';
import {
  Box,
  Tabs,
  Tab,
  Typography,
  Card,
  CardContent,
  LinearProgress,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Divider,
  Paper,
  useMediaQuery,
  IconButton,
  Tooltip,
  Avatar,
  Chip,
  Button,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  TablePagination,
  TableSortLabel,
  TextField,
  InputAdornment,
  Menu,
  MenuItem,
  CircularProgress,
} from "@mui/material";

// Material-UI Icons
import {
  // Regular Icons
  ArrowUpward as ArrowUpwardIcon, 
  ArrowDownward as ArrowDownwardIcon,
  History as HistoryIcon,
  Schema as SchemaIcon,
  AccountTree as AccountTreeIcon,
  Insights as InsightsIcon,
  Share as ShareIcon,
  Transform as TransformIcon,
  Timeline as TimelineIcon,
  Link as LinkIcon,
  TableView as TableViewIcon,
  // Outlined Icons
  SchemaOutlined as SchemaOutlinedIcon,
  ShareOutlined as ShareOutlinedIcon,
  InsightsOutlined as InsightsOutlinedIcon,
  AccountTreeOutlined as AccountTreeOutlinedIcon,
  HistoryOutlined as HistoryOutlinedIcon,
  TransformOutlined as TransformOutlinedIcon,
  LinkOutlined as LinkOutlinedIcon,
  // Other Icons
  InsertChartOutlined,
  TableChartOutlined,
  ShowChartOutlined,
  InfoOutlined,
  MoreVert,
  Close,
  GetAppOutlined,
  AssessmentOutlined as AssessmentOutlinedIcon,
  VerifiedUserOutlined as VerifiedUserOutlinedIcon,
  TimelineOutlined as TimelineOutlinedIcon,
  ErrorOutlineOutlined as ErrorOutlineOutlinedIcon,
  ContentCopyOutlined as ContentCopyOutlinedIcon,
  MemoryOutlined as MemoryOutlinedIcon,
  FilterList,
  Search,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  FirstPage as FirstPageIcon,
  LastPage as LastPageIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon
} from "@mui/icons-material";

// Recharts Components
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  ZAxis,
  ReferenceLine,
  AreaChart,
  Area,
  RadialBarChart,
  RadialBar,
  Treemap
} from "recharts";

// Helper function to generate date in YYYY-MM-DD format
const formatDate = (date) => {
  return date.toISOString().split('T')[0];
};

// Generate date range for the last 3 years
const endDate = new Date();
const startDate = new Date();
startDate.setFullYear(startDate.getFullYear() - 3);

// Mock data for demonstration
const datasetStats = {
  rowCount: 15000,
  columnCount: 28,
  missingCells: 1245,
  duplicateRows: 87,
  memoryUsage: '4.2 MB',
  size: '2.8 MB',
  recordSize: '195 B',
  numericColumns: 12,
  textColumns: 10,
  dateColumns: 4,
  booleanColumns: 2,
  dateRange: `${formatDate(startDate)} to ${formatDate(endDate)}`,
  lastUpdated: formatDate(new Date()),
  dataDensity: 98.7, // percentage
  dataQualityScore: 94.2, // percentage
};

// Generate sample unique values for demonstration
const generateUniqueValues = (count) => {
  const values = [];
  for (let i = 0; i < Math.min(5, count); i++) {
    values.push(`Value ${i + 1}`);
  }
  if (count > 5) values.push(`...and ${count - 5} more`);
  return values;
};

const columnStats = [
  { 
    name: 'CUSTOMER_ID', 
    type: 'integer',
    unique: 12456, 
    uniqueValues: generateUniqueValues(12456),
    missing: 0,
    missingPercentage: 0.0,
    zeros: 0,
    min: 10001, 
    max: 22499,
    mean: 16250.5,
    median: 16250,
    stdDev: 3608.3,
    topFrequent: [
      { value: '10001', count: 5 },
      { value: '10002', count: 5 },
      { value: '10003', count: 4 }
    ],
    dataDistribution: 'Uniform',
    dataPattern: 'Sequential',
    dataQualityIssues: []
  },
  { 
    name: 'CUSTOMER_NAME',
    type: 'string',
    unique: 14230,
    uniqueValues: generateUniqueValues(14230),
    missing: 45,
    missingPercentage: 0.3,
    minLength: 3,
    maxLength: 45,
    avgLength: 12.4,
    topFrequent: [
      { value: 'John Smith', count: 12 },
      { value: 'Jane Doe', count: 10 },
      { value: 'Robert Johnson', count: 8 }
    ],
    dataQualityIssues: [
      { type: 'Missing Values', count: 45, severity: 'Medium' },
      { type: 'Inconsistent Formatting', count: 23, severity: 'Low' }
    ]
  },
  {
    name: 'TRANSACTION_DATE',
    type: 'date',
    unique: 920,
    uniqueValues: generateUniqueValues(920),
    missing: 12,
    missingPercentage: 0.08,
    min: '2020-01-15',
    max: formatDate(new Date()),
    dateFormat: 'YYYY-MM-DD',
    dayOfWeek: [
      { day: 'Monday', count: 15 },
      { day: 'Tuesday', count: 18 },
      { day: 'Wednesday', count: 17 },
      { day: 'Thursday', count: 16 },
      { day: 'Friday', count: 20 },
      { day: 'Saturday', count: 8 },
      { day: 'Sunday', count: 6 }
    ],
    dataQualityIssues: [
      { type: 'Out of Range', count: 5, severity: 'High' },
      { type: 'Incorrect Format', count: 3, severity: 'Medium' }
    ]
  },
  {
    name: 'TRANSACTION_AMOUNT',
    type: 'float',
    unique: 9876,
    missing: 0,
    missingPercentage: 0.0,
    min: 10.0,
    max: 10000.0,
    mean: 2450.75,
    median: 1890.5,
    stdDev: 1450.25,
    percentiles: {
      '25%': 1250.0,
      '50%': 1890.5,
      '75%': 3200.0,
      '90%': 4500.0,
      '95%': 6500.0,
      '99%': 9200.0
    },
    outliers: 234,
    dataQualityIssues: [
      { type: 'Negative Values', count: 0, severity: 'None' },
      { type: 'Outliers', count: 234, severity: 'Medium' }
    ]
  },
  {
    name: 'PRODUCT_CATEGORY',
    type: 'categorical',
    unique: 15,
    uniqueValues: ['Electronics', 'Clothing', 'Home & Garden', 'Books', 'Sports', '...10 more'],
    missing: 0,
    missingPercentage: 0.0,
    topFrequent: [
      { value: 'Electronics', count: 3200 },
      { value: 'Clothing', count: 2800 },
      { value: 'Home & Garden', count: 2100 },
      { value: 'Books', count: 1850 },
      { value: 'Sports', count: 1500 }
    ],
    dataQualityIssues: []
  }
  // Add more column stats as needed
];

const dataQualityMetrics = {
  completeness: 95.3,
  accuracy: 92.1,
  uniqueness: 98.7,
  consistency: 89.5,
  validity: 94.2,
};

const dataPreview = Array.from({ length: 50 }, (_, i) => ({
  id: i + 1,
  customerId: `CUST${10000 + i}`,
  name: `Customer ${String.fromCharCode(65 + (i % 26))}${i + 1}`,
  email: `customer${i + 1}@example.com`,
  status: i % 3 === 0 ? 'Active' : 'Inactive',
  lastPurchase: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  totalSpent: Math.floor(Math.random() * 10000) / 100,
  orders: Math.floor(Math.random() * 50) + 1,
}));

// Custom styled components
const StatCard = ({ title, value, color, icon: Icon, trend }) => {
  const theme = useTheme();
  
  return (
    <Card className="stat-card">
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <div>
            <Typography color="textSecondary" variant="body2" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h5" component="div">
              {value}
            </Typography>
          </div>
          <Box
            sx={{
              backgroundColor: `${color}.light`,
              borderRadius: '50%',
              width: 48,
              height: 48,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: `${color}.dark`,
            }}
          >
            {Icon && <Icon />}
          </Box>
        </Box>
        {trend && (
          <Box display="flex" alignItems="center" mt={1}>
            {trend.direction === 'up' ? (
              <TrendingUpIcon color={trend.color} fontSize="small" />
            ) : (
              <TrendingDownIcon color={trend.color} fontSize="small" />
            )}
            <Typography
              variant="caption"
              color={trend.color}
              sx={{ ml: 0.5 }}
            >
              {trend.value}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

const StyledTab = (props) => (
  <Tab
    {...props}
    className={`${props.className || ''} styled-tab`}
  />
);

// Helper function to format numbers with commas
const formatNumber = (num) => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

// Circular progress with label
const CircularProgressWithLabel = ({ value, color = 'primary', size = 80, thickness = 4 }) => {
  const theme = useTheme();
  return (
    <Box position="relative" display="inline-flex">
      <CircularProgress 
        variant="determinate" 
        value={value} 
        size={size} 
        thickness={thickness}
        sx={{ color: theme.palette[color].main }}
      />
      <Box
        top={0}
        left={0}
        bottom={0}
        right={0}
        position="absolute"
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        <Typography variant="caption" component="div" color="text.secondary">
          {`${Math.round(value)}%`}
        </Typography>
      </Box>
    </Box>
  );
};

// Component to display data distribution
const DataDistribution = ({ data, height = 100, color = '#8884d8' }) => {
  return (
    <div style={{ height: `${height}px`, width: '100%' }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

// Component to display top frequent values
const TopFrequentValues = ({ values }) => (
  <List dense disablePadding>
    {values.map((item, index) => (
      <ListItem key={index} disableGutters disablePadding>
        <ListItemText 
          primary={`${item.value}`} 
          secondary={`${item.count} (${((item.count / datasetStats.rowCount) * 100).toFixed(1)}%)`}
          primaryTypographyProps={{ variant: 'body2' }}
          secondaryTypographyProps={{ variant: 'caption' }}
        />
      </ListItem>
    ))}
  </List>
);

// Component to display data quality issues
const DataQualityIssues = ({ issues }) => (
  <List dense disablePadding>
    {issues.map((issue, index) => (
      <ListItem key={index} disableGutters disablePadding>
        <ListItemIcon sx={{ minWidth: 32 }}>
          {issue.severity === 'High' && <ErrorOutlineOutlinedIcon color="error" fontSize="small" />}
          {issue.severity === 'Medium' && <ErrorOutlineOutlinedIcon color="warning" fontSize="small" />}
          {issue.severity === 'Low' && <ErrorOutlineOutlinedIcon color="info" fontSize="small" />}
        </ListItemIcon>
        <ListItemText 
          primary={`${issue.type} (${issue.count})`}
          primaryTypographyProps={{ variant: 'body2' }}
        />
      </ListItem>
    ))}
  </List>
);

// Helper component for metric cards
const MetricCard = ({ title, value, icon: Icon, color = 'primary', trend = null, subtitle = null }) => {
  const theme = useTheme();
  
  return (
    <Card className="metric-card">
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography variant="subtitle2" color="textSecondary" gutterBottom>
              {title}
            </Typography>
            <Box display="flex" alignItems="baseline" gap={1}>
              <Typography variant="h5" fontWeight="bold" color={`${color}.main`}>
                {typeof value === 'number' ? formatNumber(value) : value}
              </Typography>
              {trend && (
                <Chip 
                  size="small"
                  label={trend.value} 
                  color={trend.positive ? 'success' : 'error'}
                  sx={{ fontWeight: 500, fontSize: '0.7rem' }}
                  icon={trend.positive ? <TrendingUpIcon fontSize="small" /> : <TrendingDownIcon fontSize="small" />}
                />
              )}
            </Box>
            {subtitle && (
              <Typography variant="caption" color="textSecondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          <Avatar sx={{ bgcolor: `${color}.light`, color: `${color}.dark` }}>
            <Icon />
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );
};

// TabPanel component for tab content
const TabPanel = (props) => {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
};

// Styled components
const StyledTableRow = (props) => (
  <TableRow 
    {...props}
    className={`${props.className || ''} styled-table-row`}
  />
);

// Pagination component
const Pagination = ({ count, page, rowsPerPage, onPageChange, onRowsPerPageChange }) => {
  const theme = useTheme();
  
  const handleFirstPageButtonClick = (event) => {
    onPageChange(event, 0);
  };

  const handleBackButtonClick = (event) => {
    onPageChange(event, page - 1);
  };

  const handleNextButtonClick = (event) => {
    onPageChange(event, page + 1);
  };

  const handleLastPageButtonClick = (event) => {
    onPageChange(event, Math.max(0, Math.ceil(count / rowsPerPage) - 1));
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center' }}>
      <Box sx={{ flexShrink: 0, ml: 2.5, display: 'flex', alignItems: 'center' }}>
        <IconButton
          onClick={handleFirstPageButtonClick}
          disabled={page === 0}
          aria-label="first page"
          size="large"
        >
          <FirstPageIcon />
        </IconButton>
        <IconButton
          onClick={handleBackButtonClick}
          disabled={page === 0}
          aria-label="previous page"
          size="large"
        >
          <ChevronLeftIcon />
        </IconButton>
        <IconButton
          onClick={handleNextButtonClick}
          disabled={page >= Math.ceil(count / rowsPerPage) - 1}
          aria-label="next page"
          size="large"
        >
          <ChevronRightIcon />
        </IconButton>
        <IconButton
          onClick={handleLastPageButtonClick}
          disabled={page >= Math.ceil(count / rowsPerPage) - 1}
          aria-label="last page"
          size="large"
        >
          <LastPageIcon />
        </IconButton>
      </Box>
      <Box sx={{ flexGrow: 1 }} />
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <Typography variant="body2" color="text.secondary" sx={{ mr: 2 }}>
          Rows per page:
        </Typography>
        <TextField
          select
          value={rowsPerPage}
          onChange={onRowsPerPageChange}
          variant="standard"
          size="small"
          sx={{ minWidth: 80 }}
        >
          {[5, 10, 25, 50, 100].map((rows) => (
            <MenuItem key={rows} value={rows}>
              {rows}
            </MenuItem>
          ))}
        </TextField>
        <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
          {`${page * rowsPerPage + 1}-${Math.min(
            (page + 1) * rowsPerPage,
            count
          )} of ${count}`}
        </Typography>
      </Box>
    </Box>
  );
};

const DataProfilingTabs = ({ onClose }) => {
  const [tab, setTab] = useState(0);
  const [selectedColumn, setSelectedColumn] = useState(columnStats[0]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'id', direction: 'asc' });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const handleChange = (_, newVal) => {
    setTab(newVal);
  };
  
  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };
  
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };
  
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };
  
  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  
  const handleMenuClose = () => {
    setAnchorEl(null);
  };
  
  const sortedData = [...dataPreview].sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? -1 : 1;
    }
    if (a[sortConfig.key] > b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? 1 : -1;
    }
    return 0;
  });
  
  const filteredData = sortedData.filter((row) =>
    Object.values(row).some(
      (value) =>
        value &&
        value.toString().toLowerCase().includes(searchTerm.toLowerCase())
    )
  );
  
  const paginatedData = filteredData.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );
  
  const dataTypesData = [
    { name: 'Numeric', value: datasetStats.numericColumns },
    { name: 'Text', value: datasetStats.textColumns },
    { name: 'Date', value: datasetStats.dateColumns },
    { name: 'Boolean', value: datasetStats.booleanColumns },
  ];
  
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];
  
  return (
    <Box sx={{ 
      p: { xs: 2, md: 4 }, 
      background: theme.palette.background.default,
      minHeight: '100vh',
      height: '100vh',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <Box sx={{ overflowY: 'auto', flex: 1 }}>
      <Paper 
        elevation={0} 
        sx={{ 
          p: 3, 
          mb: 3, 
          borderRadius: 2,
          background: theme.palette.background.paper,
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h5" fontWeight="bold">
            Data Profiling Dashboard
          </Typography>
          <Box>
            <IconButton onClick={onClose} size="large">
              <Close />
            </IconButton>
          </Box>
        </Box>
        
        <Tabs
          className="profiling-tabs"
          value={tab}
          onChange={handleChange}
          indicatorColor="primary"
          textColor="primary"
          variant="scrollable"
          scrollButtons="auto"
          aria-label="data profiling tabs"
          sx={{
            '& .MuiTabs-flexContainer': {
              gap: 1,
            },
            '& .MuiTab-root': {
              minWidth: 'auto',
              padding: '8px 12px',
              fontSize: '0.8rem',
              whiteSpace: 'nowrap',
            },
            '& .Mui-selected': {
              color: theme.palette.primary.main,
              fontWeight: 'bold',
            },
          }}
        >
          <StyledTab label="Summary" icon={<AssessmentOutlinedIcon fontSize="small" />} iconPosition="start" />
          <StyledTab label="Analytics" icon={<ShowChartOutlined fontSize="small" />} iconPosition="start" />
          <StyledTab label="Data Quality" icon={<VerifiedUserOutlinedIcon fontSize="small" />} iconPosition="start" />
          <StyledTab label="Patterns" icon={<TimelineOutlinedIcon fontSize="small" />} iconPosition="start" />
          <StyledTab label="Overview History" icon={<HistoryOutlinedIcon fontSize="small" />} iconPosition="start" />
          <StyledTab label="Data Structure" icon={<SchemaOutlinedIcon fontSize="small" />} iconPosition="start" />
          <StyledTab label="Lineage" icon={<AccountTreeOutlinedIcon fontSize="small" />} iconPosition="start" />
          <StyledTab label="DQ Insights" icon={<InsightsOutlinedIcon fontSize="small" />} iconPosition="start" />
          <StyledTab label="Relationships" icon={<LinkOutlinedIcon fontSize="small" />} iconPosition="start" />
          <StyledTab label="Data Export" icon={<ShareOutlinedIcon fontSize="small" />} iconPosition="start" />
          <StyledTab label="Transformation" icon={<TransformOutlinedIcon fontSize="small" />} iconPosition="start" />
          <StyledTab label="Data Preview" icon={<TableChartOutlined fontSize="small" />} iconPosition="start" />
        </Tabs>
      </Paper>
      
      {/* Data Quality Tab */}
      <TabPanel value={tab} index={2}>
        <Grid container spacing={3}>
          {/* Data Quality Overview */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight="bold">
                  Data Quality Overview
                </Typography>
                <Grid container spacing={3}>
                  {[
                    { type: 'Missing Values', count: 1245, severity: 'High', columns: ['CUSTOMER_NAME', 'EMAIL'] },
                    { type: 'Duplicate Rows', count: 87, severity: 'Medium', columns: ['CUSTOMER_ID'] },
                    { type: 'Outliers', count: 23, severity: 'Low', columns: ['TRANSACTION_AMOUNT'] },
                    { type: 'Inconsistent Formatting', count: 312, severity: 'Medium', columns: ['PHONE', 'POSTAL_CODE'] },
                  ].map((issue, index) => (
                    <Grid item xs={12} sm={6} md={3} key={index}>
                      <Card variant="outlined" sx={{ height: '100%' }}>
                        <CardContent>
                          <Box display="flex" alignItems="center" mb={1}>
                            <ErrorOutlineOutlinedIcon 
                              color={issue.severity === 'High' ? 'error' : issue.severity === 'Medium' ? 'warning' : 'info'} 
                              sx={{ mr: 1 }}
                            />
                            <Typography variant="subtitle1" fontWeight="medium">
                              {issue.type}
                            </Typography>
                          </Box>
                          <Typography variant="h4" color="text.primary" mb={1}>
                            {issue.count.toLocaleString()}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Affected Columns: {issue.columns.join(', ')}
                          </Typography>
                          <Box mt={2}>
                            <LinearProgress 
                              variant="determinate" 
                              value={Math.min(100 - (issue.count / 2000 * 100), 100)}
                              color={issue.severity === 'High' ? 'error' : issue.severity === 'Medium' ? 'warning' : 'info'}
                              sx={{ height: 6, borderRadius: 3 }}
                            />
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Data Quality by Column */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight="bold">
                  Data Quality by Column
                </Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell><strong>Column Name</strong></TableCell>
                        <TableCell align="right"><strong>Completeness</strong></TableCell>
                        <TableCell align="right"><strong>Uniqueness</strong></TableCell>
                        <TableCell align="right"><strong>Validity</strong></TableCell>
                        <TableCell align="right"><strong>Accuracy</strong></TableCell>
                        <TableCell align="right"><strong>Overall</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {columnStats.slice(0, 5).map((column, index) => {
                        const completeness = 100 - (column.missing / datasetStats.rowCount * 100);
                        const uniqueness = Math.min(100, (column.unique / datasetStats.rowCount) * 100);
                        const validity = Math.floor(Math.random() * 20) + 80; // Random between 80-100
                        const accuracy = Math.floor(Math.random() * 15) + 85; // Random between 85-100
                        const overall = Math.round((completeness + uniqueness + validity + accuracy) / 4);
                        
                        return (
                          <TableRow key={index} hover>
                            <TableCell>
                              <Typography variant="body2" fontWeight="medium">
                                {column.name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {column.type}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Box display="flex" alignItems="center" justifyContent="flex-end">
                                <Box width={40} mr={1}>
                                  <LinearProgress 
                                    variant="determinate" 
                                    value={completeness} 
                                    color={completeness > 95 ? 'success' : completeness > 85 ? 'warning' : 'error'}
                                    sx={{ height: 6, borderRadius: 3 }}
                                  />
                                </Box>
                                {Math.round(completeness)}%
                              </Box>
                            </TableCell>
                            <TableCell align="right">
                              <Box display="flex" alignItems="center" justifyContent="flex-end">
                                <Box width={40} mr={1}>
                                  <LinearProgress 
                                    variant="determinate" 
                                    value={uniqueness} 
                                    color={uniqueness > 95 ? 'success' : uniqueness > 80 ? 'warning' : 'error'}
                                    sx={{ height: 6, borderRadius: 3 }}
                                  />
                                </Box>
                                {Math.round(uniqueness)}%
                              </Box>
                            </TableCell>
                            <TableCell align="right">
                              <Box display="flex" alignItems="center" justifyContent="flex-end">
                                <Box width={40} mr={1}>
                                  <LinearProgress 
                                    variant="determinate" 
                                    value={validity} 
                                    color={validity > 95 ? 'success' : validity > 85 ? 'warning' : 'error'}
                                    sx={{ height: 6, borderRadius: 3 }}
                                  />
                                </Box>
                                {validity}%
                              </Box>
                            </TableCell>
                            <TableCell align="right">
                              <Box display="flex" alignItems="center" justifyContent="flex-end">
                                <Box width={40} mr={1}>
                                  <LinearProgress 
                                    variant="determinate" 
                                    value={accuracy} 
                                    color={accuracy > 95 ? 'success' : accuracy > 90 ? 'warning' : 'error'}
                                    sx={{ height: 6, borderRadius: 3 }}
                                  />
                                </Box>
                                {accuracy}%
                              </Box>
                            </TableCell>
                            <TableCell align="right">
                              <Chip 
                                label={`${overall}%`} 
                                color={
                                  overall > 95 ? 'success' : 
                                  overall > 85 ? 'primary' : 
                                  overall > 70 ? 'warning' : 'error'
                                }
                                size="small"
                                sx={{ fontWeight: 'bold' }}
                              />
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Patterns Tab */}
      <TabPanel value={tab} index={3}>
        <Grid container spacing={3}>
          {/* Data Patterns */}
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight="bold">
                  Data Patterns
                </Typography>
                <List>
                  {[
                    {
                      name: 'Email Pattern',
                      pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$',
                      matchCount: 12500,
                      nonMatchCount: 2500,
                      description: 'Standard email format validation'
                    },
                    {
                      name: 'Phone Number',
                      pattern: '^\+?[\d\s-]{10,}$',
                      matchCount: 14320,
                      nonMatchCount: 680,
                      description: 'International phone number format'
                    },
                    {
                      name: 'Postal Code',
                      pattern: '^\d{5}(-\d{4})?$',
                      matchCount: 14800,
                      nonMatchCount: 200,
                      description: 'US ZIP code format (5 or 5+4)'
                    },
                    {
                      name: 'Credit Card',
                      pattern: '^(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|3[47][0-9]{13}|3(?:0[0-5]|[68][0-9])[0-9]{11})$',
                      matchCount: 0,
                      nonMatchCount: 15000,
                      description: 'Major credit card formats'
                    }
                  ].map((pattern, index) => (
                    <ListItem key={index} divider={index < 3}>
                      <ListItemText
                        primary={pattern.name}
                        secondary={
                          <>
                            <Typography component="span" variant="body2" color="text.primary">
                              {pattern.pattern}
                            </Typography>
                            <br />
                            <Box display="flex" justifyContent="space-between" mt={0.5}>
                              <Chip 
                                label={`${Math.round((pattern.matchCount / (pattern.matchCount + pattern.nonMatchCount)) * 100)}% Match`} 
                                size="small" 
                                color="success"
                                variant="outlined"
                              />
                              <Typography variant="caption" color="text.secondary">
                                {pattern.matchCount.toLocaleString()} matches, {pattern.nonMatchCount.toLocaleString()} non-matches
                              </Typography>
                            </Box>
                            <Typography variant="caption" color="text.secondary">
                              {pattern.description}
                            </Typography>
                          </>
                        }
                        secondaryTypographyProps={{ component: 'div' }}
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Outliers Detection */}
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight="bold">
                  Outliers Detection
                </Typography>
                <Box height={300}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[
                        { column: 'AGE', count: 15, min: 18, max: 92 },
                        { column: 'INCOME', count: 42, min: 25000, max: 450000 },
                        { column: 'TRANSACTION', count: 28, min: 10, max: 12500 },
                        { column: 'CREDIT_SCORE', count: 8, min: 450, max: 850 },
                        { column: 'PURCHASE_AMOUNT', count: 36, min: 5, max: 2500 },
                      ]}
                      margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="column" />
                      <YAxis yAxisId="left" orientation="left" stroke="#8884d8" />
                      <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" />
                      <RechartsTooltip 
                        formatter={(value, name) => 
                          name === 'count' ? [value, 'Outlier Count'] : 
                          name === 'min' ? [value, 'Min Value'] : [value, 'Max Value']
                        }
                      />
                      <Legend />
                      <Bar yAxisId="left" dataKey="count" name="Outlier Count" fill="#8884d8" />
                      <Bar yAxisId="right" dataKey="min" name="Min Value" fill="#82ca9d" />
                      <Bar yAxisId="right" dataKey="max" name="Max Value" fill="#ffc658" />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
                <Box mt={2}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Outlier Detection Methods:
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        <InfoOutlined fontSize="small" color="info" />
                      </ListItemIcon>
                      <ListItemText 
                        primary="IQR: Interquartile Range (Q3 - Q1) * 1.5"
                        primaryTypographyProps={{ variant: 'body2' }}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        <InfoOutlined fontSize="small" color="info" />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Z-Score: Values beyond 3 standard deviations from the mean"
                        primaryTypographyProps={{ variant: 'body2' }}
                      />
                    </ListItem>
                  </List>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Data Distribution */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight="bold">
                  Data Distribution
                </Typography>
                <Grid container spacing={3}>
                  {columnStats
                    .filter(col => col.type === 'numeric' || col.type === 'integer')
                    .slice(0, 3)
                    .map((column, index) => (
                      <Grid item xs={12} md={4} key={index}>
                        <Card variant="outlined">
                          <CardContent>
                            <Typography variant="subtitle1" gutterBottom>
                              {column.name} ({column.type})
                            </Typography>
                            <Box height={200}>
                              <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                  data={[
                                    { name: 'Min', value: column.min || 0 },
                                    { name: '25%', value: column.p25 || (column.min + (column.max - column.min) * 0.25) },
                                    { name: 'Median', value: column.median || column.p50 || (column.min + (column.max - column.min) * 0.5) },
                                    { name: '75%', value: column.p75 || (column.min + (column.max - column.min) * 0.75) },
                                    { name: 'Max', value: column.max || 100 },
                                  ]}
                                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                                >
                                  <CartesianGrid strokeDasharray="3 3" />
                                  <XAxis dataKey="name" />
                                  <YAxis />
                                  <RechartsTooltip />
                                  <Bar dataKey="value" name={column.name} fill="#8884d8" />
                                </BarChart>
                              </ResponsiveContainer>
                            </Box>
                            <Box mt={2}>
                              <Grid container spacing={1}>
                                <Grid item xs={6}>
                                  <Typography variant="caption" color="text.secondary">
                                    Mean: {column.mean?.toFixed(2) || 'N/A'}
                                  </Typography>
                                </Grid>
                                <Grid item xs={6}>
                                  <Typography variant="caption" color="text.secondary">
                                    Std Dev: {column.stdDev?.toFixed(2) || column.std?.toFixed(2) || 'N/A'}
                                  </Typography>
                                </Grid>
                                <Grid item xs={6}>
                                  <Typography variant="caption" color="text.secondary">
                                    Unique: {column.unique?.toLocaleString() || 'N/A'}
                                  </Typography>
                                </Grid>
                                <Grid item xs={6}>
                                  <Typography variant="caption" color="text.secondary">
                                    Missing: {column.missing || '0'}
                                  </Typography>
                                </Grid>
                              </Grid>
                            </Box>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Summary Tab */}
      <TabPanel value={tab} index={0}>
        <Grid container spacing={3}>
          {/* Dataset Overview and Data Types Distribution */}
          <Grid item xs={12}>
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight="bold">
                  Dataset Overview
                </Typography>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6} md={3}>
                    <MetricCard 
                      title="Total Rows" 
                      value={formatNumber(datasetStats.rowCount)} 
                      icon={TableChartOutlined}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <MetricCard 
                      title="Total Columns" 
                      value={datasetStats.columnCount} 
                      icon={TableChartOutlined}
                      trend={{ value: '+2', positive: true }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <MetricCard 
                      title="Missing Values" 
                      value={datasetStats.missingCells} 
                      icon={ErrorOutlineOutlinedIcon}
                      color="warning"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <MetricCard 
                      title="Duplicate Rows" 
                      value={datasetStats.duplicateRows} 
                      icon={ContentCopyOutlinedIcon}
                      color="error"
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
            
            {/* Data Types Distribution */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight="bold">
                  Data Types Distribution
                </Typography>
                <Box height={300}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={dataTypesData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      >
                        {dataTypesData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <RechartsTooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
            
            {/* Memory Usage - Moved to be below Data Types Distribution */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight="bold">
                  Memory Usage
                </Typography>
                <Box mb={3}>
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="body2" color="text.secondary">
                      Dataset Size
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {datasetStats.size}
                    </Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={75} 
                    sx={{ 
                      height: 8, 
                      borderRadius: 4,
                      backgroundColor: theme.palette.grey[200],
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: theme.palette.primary.main,
                        borderRadius: 4,
                      },
                    }} 
                  />
                </Box>
                
                <Box mb={3}>
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="body2" color="text.secondary">
                      Memory Usage
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {datasetStats.memoryUsage}
                    </Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={65} 
                    sx={{ 
                      height: 8, 
                      borderRadius: 4,
                      backgroundColor: theme.palette.grey[200],
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: theme.palette.info.main,
                        borderRadius: 4,
                      },
                    }} 
                  />
                </Box>
                
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Optimization Tips:
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        <InfoOutlined fontSize="small" color="info" />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Consider downcasting numeric columns to smaller data types"
                        primaryTypographyProps={{ variant: 'body2' }}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        <InfoOutlined fontSize="small" color="info" />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Remove unused columns to reduce memory footprint"
                        primaryTypographyProps={{ variant: 'body2' }}
                      />
                    </ListItem>
                  </List>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          {/* Data Quality Summary */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight="bold">
                  Data Quality Summary
                </Typography>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={4}>
                    <Box display="flex" flexDirection="column" alignItems="center">
                      <CircularProgressWithLabel 
                        value={dataQualityMetrics.completeness} 
                        color="primary"
                        size={120}
                        thickness={4}
                      />
                      <Typography variant="subtitle1" mt={2} fontWeight="medium">
                        Overall Data Quality
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Based on completeness, accuracy, and consistency
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={8}>
                    <Grid container spacing={2}>
                      {Object.entries(dataQualityMetrics).map(([key, value]) => (
                        <Grid item xs={6} sm={4} key={key}>
                          <Box 
                            sx={{ 
                              p: 2, 
                              border: `1px solid ${theme.palette.divider}`,
                              borderRadius: 1,
                              textAlign: 'center',
                            }}
                          >
                            <Typography variant="h6" color="primary">
                              {value}%
                            </Typography>
                            <Typography variant="body2" color="text.secondary" textTransform="capitalize">
                              {key}
                            </Typography>
                            <Box mt={1}>
                              <LinearProgress 
                                variant="determinate" 
                                value={value} 
                                sx={{ 
                                  height: 4,
                                  borderRadius: 2,
                                  backgroundColor: theme.palette.grey[200],
                                  '& .MuiLinearProgress-bar': {
                                    backgroundColor: value > 90 ? theme.palette.success.main : 
                                                    value > 75 ? theme.palette.warning.main : 
                                                    theme.palette.error.main,
                                    borderRadius: 2,
                                  },
                                }} 
                              />
                            </Box>
                          </Box>
                        </Grid>
                      ))}
                    </Grid>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Analytics Tab */}
      <TabPanel value={tab} index={1}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                  <Typography variant="h6" fontWeight="bold">
                    Data Quality Score
                  </Typography>
                  <IconButton size="small">
                    <MoreVert />
                  </IconButton>
                </Box>
                <Box display="flex" flexDirection="column" alignItems="center" py={4}>
                  <CircularProgressWithLabel 
                    value={dataQualityMetrics.completeness} 
                    color="primary"
                    size={160}
                    thickness={4}
                  />
                  <Typography variant="h6" mt={2}>
                    {dataQualityMetrics.completeness}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Overall Data Quality
                  </Typography>
                </Box>
                <Box mt={4}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Key Metrics
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        <VerifiedUserOutlinedIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText 
                        primary={`${dataQualityMetrics.accuracy}% Accuracy`}
                        primaryTypographyProps={{ variant: 'body2' }}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        <VerifiedUserOutlinedIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText 
                        primary={`${dataQualityMetrics.completeness}% Completeness`}
                        primaryTypographyProps={{ variant: 'body2' }}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        <VerifiedUserOutlinedIcon color="warning" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText 
                        primary={`${dataQualityMetrics.consistency}% Consistency`}
                        primaryTypographyProps={{ variant: 'body2' }}
                      />
                    </ListItem>
                  </List>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={8}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                  <Typography variant="h6" fontWeight="bold">
                    Data Quality Trends
                  </Typography>
                  <Box>
                    <IconButton size="small">
                      <FilterList fontSize="small" />
                    </IconButton>
                    <IconButton size="small">
                      <MoreVert />
                    </IconButton>
                  </Box>
                </Box>
                <Box height={400}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={[
                        { name: 'Mon', completeness: 92, accuracy: 88, uniqueness: 95 },
                        { name: 'Tue', completeness: 93, accuracy: 89, uniqueness: 96 },
                        { name: 'Wed', completeness: 94, accuracy: 90, uniqueness: 97 },
                        { name: 'Thu', completeness: 95, accuracy: 91, uniqueness: 96 },
                        { name: 'Fri', completeness: 96, accuracy: 92, uniqueness: 97 },
                        { name: 'Sat', completeness: 97, accuracy: 93, uniqueness: 98 },
                        { name: 'Sun', completeness: 98, accuracy: 94, uniqueness: 99 },
                      ]}
                      margin={{
                        top: 5,
                        right: 30,
                        left: 20,
                        bottom: 5,
                      }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis domain={[85, 100]} />
                      <RechartsTooltip />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="completeness" 
                        stroke="#8884d8" 
                        strokeWidth={2}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="accuracy" 
                        stroke="#82ca9d" 
                        strokeWidth={2}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="uniqueness" 
                        stroke="#ffc658" 
                        strokeWidth={2}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Card elevation={0} sx={{ height: '100%', borderRadius: 2 }}>
              <CardContent>
                <Typography variant="h6" fontWeight="bold" mb={3}>
                  Data Quality Scorecard
                </Typography>
                <Box mb={4}>
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="body2">Completeness</Typography>
                    <Typography variant="body2" fontWeight="medium">
                      {dataQualityMetrics.completeness}%
                    </Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={dataQualityMetrics.completeness} 
                    sx={{ 
                      height: 8, 
                      borderRadius: 4,
                      backgroundColor: theme.palette.grey[200],
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: theme.palette.primary.main,
                        borderRadius: 4,
                      },
                    }} 
                  />
                </Box>
                <Box mb={4}>
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="body2">Accuracy</Typography>
                    <Typography variant="body2" fontWeight="medium">
                      {dataQualityMetrics.accuracy}%
                    </Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={dataQualityMetrics.accuracy} 
                    sx={{ 
                      height: 8, 
                      borderRadius: 4,
                      backgroundColor: theme.palette.grey[200],
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: theme.palette.success.main,
                        borderRadius: 4,
                      },
                    }} 
                  />
                </Box>
                <Box mb={4}>
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="body2">Uniqueness</Typography>
                    <Typography variant="body2" fontWeight="medium">
                      {dataQualityMetrics.uniqueness}%
                    </Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={dataQualityMetrics.uniqueness} 
                    sx={{ 
                      height: 8, 
                      borderRadius: 4,
                      backgroundColor: theme.palette.grey[200],
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: theme.palette.info.main,
                        borderRadius: 4,
                      },
                    }} 
                  />
                </Box>
                <Box>
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="body2">Consistency</Typography>
                    <Typography variant="body2" fontWeight="medium">
                      {dataQualityMetrics.consistency}%
                    </Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={dataQualityMetrics.consistency} 
                    sx={{ 
                      height: 8, 
                      borderRadius: 4,
                      backgroundColor: theme.palette.grey[200],
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: theme.palette.warning.main,
                        borderRadius: 4,
                      },
                    }} 
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={8}>
            <Card elevation={0} sx={{ borderRadius: 2 }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                  <Typography variant="h6" fontWeight="bold">
                    Data Quality Issues
                  </Typography>
                  <Box>
                    <Button 
                      variant="outlined" 
                      size="small" 
                      startIcon={<GetAppOutlined />}
                      sx={{ mr: 1 }}
                    >
                      Export
                    </Button>
                    <Button 
                      variant="contained" 
                      color="primary" 
                      size="small"
                      startIcon={<FilterList />}
                    >
                      Filter
                    </Button>
                  </Box>
                </Box>
                <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>
                          <TableSortLabel
                            active={sortConfig.key === 'id'}
                            direction={sortConfig.direction}
                            onClick={() => handleSort('id')}
                          >
                            ID
                          </TableSortLabel>
                        </TableCell>
                        <TableCell>Issue Type</TableCell>
                        <TableCell>Severity</TableCell>
                        <TableCell>Affected Rows</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Last Detected</TableCell>
                        <TableCell>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {[
                        { id: 1, type: 'Missing Values', severity: 'High', rows: 1245, status: 'Open', lastDetected: '2023-05-15' },
                        { id: 2, type: 'Duplicate Rows', severity: 'Medium', rows: 87, status: 'In Progress', lastDetected: '2023-05-14' },
                        { id: 3, type: 'Outliers', severity: 'Low', rows: 23, status: 'Open', lastDetected: '2023-05-13' },
                        { id: 4, type: 'Inconsistent Formatting', severity: 'Medium', rows: 312, status: 'Open', lastDetected: '2023-05-12' },
                        { id: 5, type: 'Data Type Mismatch', severity: 'High', rows: 56, status: 'Resolved', lastDetected: '2023-05-10' },
                      ].map((row) => (
                        <StyledTableRow key={row.id}>
                          <TableCell>{row.id}</TableCell>
                          <TableCell>{row.type}</TableCell>
                          <TableCell>
                            <Chip 
                              label={row.severity}
                              size="small"
                              color={
                                row.severity === 'High' ? 'error' : 
                                row.severity === 'Medium' ? 'warning' : 
                                'default'
                              }
                            />
                          </TableCell>
                          <TableCell>{row.rows}</TableCell>
                          <TableCell>
                            <Chip 
                              label={row.status}
                              size="small"
                              color={
                                row.status === 'Open' ? 'error' : 
                                row.status === 'In Progress' ? 'warning' : 
                                'success'
                              }
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell>{row.lastDetected}</TableCell>
                          <TableCell>
                            <IconButton size="small" onClick={handleMenuClick}>
                              <MoreVert />
                            </IconButton>
                          </TableCell>
                        </StyledTableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Paper>
                <Box mt={2} display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" color="textSecondary">
                    Showing 1 to 5 of 5 entries
                  </Typography>
                  <Pagination 
                    count={5} 
                    page={0} 
                    rowsPerPage={10}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Data Preview Tab */}
      <TabPanel value={tab} index={4}>
        <Card elevation={0} sx={{ borderRadius: 2, mb: 3 }}>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
              <Typography variant="h6" fontWeight="bold">
                Data Preview
              </Typography>
              <Box display="flex" alignItems="center">
                <TextField
                  variant="outlined"
                  size="small"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ mr: 2, width: 250 }}
                />
                <Button 
                  variant="outlined" 
                  size="small" 
                  startIcon={<GetAppOutlined />}
                  sx={{ mr: 1 }}
                >
                  Export
                </Button>
                <Button 
                  variant="contained" 
                  color="primary" 
                  size="small"
                  startIcon={<FilterList />}
                >
                  Filter
                </Button>
              </Box>
            </Box>
            
            <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <TableSortLabel
                        active={sortConfig.key === 'id'}
                        direction={sortConfig.direction}
                        onClick={() => handleSort('id')}
                      >
                        ID
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>Customer ID</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Last Purchase</TableCell>
                    <TableCell>Total Spent</TableCell>
                    <TableCell>Orders</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedData.map((row) => (
                    <StyledTableRow key={row.id}>
                      <TableCell>{row.id}</TableCell>
                      <TableCell>{row.customerId}</TableCell>
                      <TableCell>{row.name}</TableCell>
                      <TableCell>{row.email}</TableCell>
                      <TableCell>
                        <Chip 
                          label={row.status}
                          size="small"
                          color={row.status === 'Active' ? 'success' : 'default'}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{row.lastPurchase}</TableCell>
                      <TableCell>${row.totalSpent.toFixed(2)}</TableCell>
                      <TableCell>{row.orders}</TableCell>
                    </StyledTableRow>
                  ))}
                </TableBody>
              </Table>
            </Paper>
            
            <Box mt={2} display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" color="textSecondary">
                Showing {page * rowsPerPage + 1} to {Math.min(
                  (page + 1) * rowsPerPage,
                  filteredData.length
                )} of {filteredData.length} entries
              </Typography>
              <Pagination 
                count={filteredData.length} 
                page={page}
                rowsPerPage={rowsPerPage}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
              />
            </Box>
          </CardContent>
        </Card>
      </TabPanel>

      {/* Overview History Tab */}
      <TabPanel value={tab} index={4}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Data Profiling History</Typography>
                <Box height={400}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={[
                      { date: '2023-01', rows: 12000, quality: 85 },
                      { date: '2023-04', rows: 12500, quality: 82 },
                      { date: '2023-07', rows: 13500, quality: 88 },
                      { date: '2023-10', rows: 14200, quality: 90 },
                      { date: '2024-01', rows: 15000, quality: 92 },
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis yAxisId="left" orientation="left" stroke="#8884d8" />
                      <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" />
                      <RechartsTooltip />
                      <Legend />
                      <Area yAxisId="left" type="monotone" dataKey="rows" name="Total Rows" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
                      <Line yAxisId="right" type="monotone" dataKey="quality" name="Data Quality %" stroke="#82ca9d" />
                    </AreaChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>Recent Activities</Typography>
                <List>
                  {[
                    { id: 1, action: 'Data refresh completed', timestamp: '2024-01-15 14:30', user: 'admin' },
                    { id: 2, action: 'Quality rules updated', timestamp: '2024-01-14 09:15', user: 'analyst1' },
                    { id: 3, action: 'New data source connected', timestamp: '2024-01-12 16:45', user: 'admin' },
                    { id: 4, action: 'Data export completed', timestamp: '2024-01-10 11:20', user: 'user2' },
                    { id: 5, action: 'Scheduled profile run', timestamp: '2024-01-08 03:00', user: 'system' },
                  ].map((activity) => (
                    <ListItem key={activity.id} divider>
                      <ListItemIcon><HistoryIcon color="action" /></ListItemIcon>
                      <ListItemText 
                        primary={activity.action}
                        secondary={`${activity.timestamp} by ${activity.user}`}
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Data Structure Tab */}
      <TabPanel value={tab} index={5}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Schema Information</Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Column</TableCell>
                        <TableCell>Type</TableCell>
                        <TableCell>Nullable</TableCell>
                        <TableCell>Primary Key</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {columnStats.slice(0, 5).map((col) => (
                        <TableRow key={col.name}>
                          <TableCell>{col.name}</TableCell>
                          <TableCell>{col.type}</TableCell>
                          <TableCell>{col.missing > 0 ? 'Yes' : 'No'}</TableCell>
                          <TableCell>{col.name.includes('_ID') ? 'Yes' : 'No'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>Data Types Distribution</Typography>
                <Box height={300}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={dataTypesData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      >
                        {dataTypesData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Legend />
                      <RechartsTooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Lineage Tab */}
      <TabPanel value={tab} index={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Data Lineage</Typography>
            <Box height={500} position="relative">
              <Box position="absolute" top={50} left={50} width={200} p={2} border={1} borderRadius={2} bgcolor="#e3f2fd">
                <Typography variant="subtitle2">Source: CRM System</Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="caption" display="block">Table: customers</Typography>
              </Box>
              <Box position="absolute" top={200} left={300} width={200} p={2} border={1} borderRadius={2} bgcolor="#e8f5e9">
                <Typography variant="subtitle2">Transformation</Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="caption" display="block">Clean & Standardize</Typography>
              </Box>
              <Box position="absolute" top={50} right={50} width={200} p={2} border={1} borderRadius={2} bgcolor="#fff8e1">
                <Typography variant="subtitle2">Target: Data Warehouse</Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="caption" display="block">Table: dim_customers</Typography>
              </Box>
              <svg width="100%" height="100%" style={{ position: 'absolute', top: 0, left: 0, zIndex: -1 }}>
                <defs>
                  <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                    <polygon points="0 0, 10 3.5, 0 7" fill="#666" />
                  </marker>
                </defs>
                <line x1="250" y1="100" x2="300" y2="210" stroke="#666" strokeWidth="2" markerEnd="url(#arrowhead)" />
                <line x1="500" y1="210" x2="550" y2="100" stroke="#666" strokeWidth="2" markerEnd="url(#arrowhead)" />
              </svg>
              <Typography variant="caption" color="textSecondary" style={{ position: 'absolute', bottom: 10, left: 10 }}>
                Last updated: {new Date().toLocaleString()}
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </TabPanel>

      {/* DQ Insights Tab */}
      <TabPanel value={tab} index={7}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Data Quality Trends</Typography>
                <Box height={300}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={[
                      { month: 'Jan', completeness: 85, accuracy: 78, consistency: 82 },
                      { month: 'Feb', completeness: 88, accuracy: 82, consistency: 85 },
                      { month: 'Mar', completeness: 90, accuracy: 85, consistency: 88 },
                      { month: 'Apr', completeness: 92, accuracy: 88, consistency: 90 },
                      { month: 'May', completeness: 95, accuracy: 92, consistency: 93 },
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <RechartsTooltip />
                      <Legend />
                      <Line type="monotone" dataKey="completeness" stroke="#8884d8" activeDot={{ r: 8 }} />
                      <Line type="monotone" dataKey="accuracy" stroke="#82ca9d" />
                      <Line type="monotone" dataKey="consistency" stroke="#ffc658" />
                    </LineChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>Data Quality Score</Typography>
                <Box display="flex" justifyContent="center" alignItems="center" height={200}>
                  <CircularProgressWithLabel 
                    value={92} 
                    size={150} 
                    thickness={4}
                    color="success"
                  />
                </Box>
                <Box mt={2} textAlign="center">
                  <Typography variant="body2" color="textSecondary">
                    Based on 5 quality dimensions
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Data Quality Issues by Type</Typography>
                <Box height={300}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      layout="vertical"
                      data={[
                        { name: 'Missing Values', count: 1245, color: '#ff6b6b' },
                        { name: 'Duplicates', count: 87, color: '#4ecdc4' },
                        { name: 'Out of Range', count: 342, color: '#45b7d1' },
                        { name: 'Format Issues', count: 198, color: '#96ceb4' },
                        { name: 'Reference Errors', count: 56, color: '#ffcc5c' },
                      ]}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="name" type="category" width={150} />
                      <RechartsTooltip />
                      <Bar dataKey="count" name="Issues" barSize={30}>
                        {[
                          '#ff6b6b',
                          '#4ecdc4',
                          '#45b7d1',
                          '#96ceb4',
                          '#ffcc5c',
                        ].map((color, index) => (
                          <Cell key={`cell-${index}`} fill={color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Relationships Tab */}
      <TabPanel value={tab} index={8}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Entity Relationship Diagram</Typography>
                <Box height={500} position="relative" border={1} borderRadius={2} p={2}>
                  <Box position="absolute" top={50} left={50} width={200} p={2} border={1} borderRadius={2} bgcolor="#e3f2fd">
                    <Typography variant="subtitle2">CUSTOMERS</Typography>
                    <Divider sx={{ my: 1 }} />
                    <Typography variant="caption" display="block">CUSTOMER_ID (PK)</Typography>
                    <Typography variant="caption" display="block">NAME</Typography>
                    <Typography variant="caption" display="block">EMAIL</Typography>
                  </Box>
                  <Box position="absolute" top={200} left={300} width={200} p={2} border={1} borderRadius={2} bgcolor="#e8f5e9">
                    <Typography variant="subtitle2">ORDERS</Typography>
                    <Divider sx={{ my: 1 }} />
                    <Typography variant="caption" display="block">ORDER_ID (PK)</Typography>
                    <Typography variant="caption" display="block">CUSTOMER_ID (FK)</Typography>
                    <Typography variant="caption" display="block">ORDER_DATE</Typography>
                    <Typography variant="caption" display="block">TOTAL_AMOUNT</Typography>
                  </Box>
                  <Box position="absolute" bottom={50} left={200} width={200} p={2} border={1} borderRadius={2} bgcolor="#fff8e1">
                    <Typography variant="subtitle2">ORDER_ITEMS</Typography>
                    <Divider sx={{ my: 1 }} />
                    <Typography variant="caption" display="block">ITEM_ID (PK)</Typography>
                    <Typography variant="caption" display="block">ORDER_ID (FK)</Typography>
                    <Typography variant="caption" display="block">PRODUCT_ID (FK)</Typography>
                    <Typography variant="caption" display="block">QUANTITY</Typography>
                    <Typography variant="caption" display="block">PRICE</Typography>
                  </Box>
                  <svg width="100%" height="100%" style={{ position: 'absolute', top: 0, left: 0, zIndex: -1 }}>
                    <defs>
                      <marker id="rel-arrow" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                        <polygon points="0 0, 10 3.5, 0 7" fill="#666" />
                      </marker>
                    </defs>
                    <line x1="250" y1="150" x2="250" y2="250" stroke="#666" strokeWidth="1.5" strokeDasharray="5,5" />
                    <line x1="250" y1="250" x2="150" y2="250" stroke="#666" strokeWidth="1.5" strokeDasharray="5,5" />
                    <line x1="250" y1="250" x2="350" y2="250" stroke="#666" strokeWidth="1.5" strokeDasharray="5,5" />
                    <text x="260" y="200" fontSize="12" fill="#666" transform="rotate(-90, 260, 200)">1:N</text>
                    <text x="200" y="270" fontSize="12" fill="#666">1:N</text>
                    <text x="300" y="270" fontSize="12" fill="#666">1:N</text>
                  </svg>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Correlation Matrix</Typography>
                <Box height={400}>
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart
                      margin={{
                        top: 20,
                        right: 20,
                        bottom: 20,
                        left: 20,
                      }}
                    >
                      <CartesianGrid />
                      <XAxis type="number" dataKey="x" name="stature" unit="cm" />
                      <YAxis type="number" dataKey="y" name="weight" unit="kg" />
                      <ZAxis type="number" range={[100, 400]} />
                      <RechartsTooltip cursor={{ strokeDasharray: '3 3' }} />
                      <Scatter name="A school" data={Array(100).fill().map(() => ({
                        x: Math.floor(Math.random() * 50) + 150,
                        y: Math.floor(Math.random() * 50) + 50,
                        z: Math.floor(Math.random() * 300) + 100,
                      }))} fill="#8884d8" />
                    </ScatterChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Data Export Tab */}
      <TabPanel value={tab} index={9}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Export Data</Typography>
                <Box mb={3}>
                  <Typography variant="body2" color="textSecondary" paragraph>
                    Select the format and data range for export
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        select
                        fullWidth
                        label="Export Format"
                        value="csv"
                        variant="outlined"
                        size="small"
                        margin="normal"
                      >
                        <MenuItem value="csv">CSV</MenuItem>
                        <MenuItem value="excel">Excel</MenuItem>
                        <MenuItem value="json">JSON</MenuItem>
                        <MenuItem value="sql">SQL</MenuItem>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        select
                        fullWidth
                        label="Data Range"
                        value="all"
                        variant="outlined"
                        size="small"
                        margin="normal"
                      >
                        <MenuItem value="all">All Data</MenuItem>
                        <MenuItem value="current">Current View</MenuItem>
                        <MenuItem value="custom">Custom Range</MenuItem>
                      </TextField>
                    </Grid>
                  </Grid>
                  <Box mt={2} display="flex" justifyContent="flex-end">
                    <Button 
                      variant="contained" 
                      color="primary"
                      startIcon={<GetAppOutlined />}
                    >
                      Export Data
                    </Button>
                  </Box>
                </Box>
                <Divider sx={{ my: 2 }} />
                <Typography variant="subtitle2" gutterBottom>Export History</Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Date</TableCell>
                        <TableCell>Format</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell align="right">Rows</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {[
                        { id: 1, date: '2024-01-15 14:30', format: 'CSV', status: 'Completed', rows: 15000 },
                        { id: 2, date: '2024-01-10 09:15', format: 'Excel', status: 'Completed', rows: 10000 },
                        { id: 3, date: '2024-01-05 16:45', format: 'JSON', status: 'Failed', rows: 0 },
                      ].map((item) => (
                        <TableRow key={item.id} hover>
                          <TableCell>{item.date}</TableCell>
                          <TableCell>{item.format}</TableCell>
                          <TableCell>
                            <Chip 
                              label={item.status} 
                              size="small" 
                              color={item.status === 'Completed' ? 'success' : 'error'}
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell align="right">{item.rows.toLocaleString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>Export Statistics</Typography>
                <Box height={300}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[
                        { name: 'Jan', exports: 5 },
                        { name: 'Feb', exports: 8 },
                        { name: 'Mar', exports: 12 },
                        { name: 'Apr', exports: 7 },
                        { name: 'May', exports: 15 },
                        { name: 'Jun', exports: 20 },
                      ]}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <RechartsTooltip />
                      <Bar dataKey="exports" fill="#8884d8" name="Exports" />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
                <Box mt={4}>
                  <Typography variant="subtitle2" gutterBottom>Storage Usage</Typography>
                  <Box display="flex" alignItems="center" mb={1}>
                    <Box width="100%" mr={1}>
                      <LinearProgress variant="determinate" value={65} />
                    </Box>
                    <Typography variant="body2" color="textSecondary">
                      65%
                    </Typography>
                  </Box>
                  <Typography variant="caption" color="textSecondary">
                    1.3 GB of 2.0 GB used
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Transformation Tab */}
      <TabPanel value={tab} index={10}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                  <Typography variant="h6">Transformation History</Typography>
                  <Button variant="contained" color="primary" size="small" startIcon={<TransformIcon />}>
                    New Transformation
                  </Button>
                </Box>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Transformation</TableCell>
                        <TableCell>Type</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Impact</TableCell>
                        <TableCell>Run By</TableCell>
                        <TableCell>Date</TableCell>
                        <TableCell>Duration</TableCell>
                        <TableCell align="right">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {[
                        { 
                          id: 1, 
                          name: 'Clean Customer Data', 
                          type: 'Data Cleaning', 
                          status: 'Completed', 
                          impact: 'High',
                          runBy: 'admin',
                          date: '2024-01-15 14:30',
                          duration: '2m 15s'
                        },
                        { 
                          id: 2, 
                          name: 'Calculate Metrics', 
                          type: 'Aggregation', 
                          status: 'Completed', 
                          impact: 'Medium',
                          runBy: 'analyst1',
                          date: '2024-01-14 09:15',
                          duration: '45s'
                        },
                        { 
                          id: 3, 
                          name: 'Data Enrichment', 
                          type: 'Enhancement', 
                          status: 'Failed', 
                          impact: 'High',
                          runBy: 'analyst2',
                          date: '2024-01-12 16:45',
                          duration: '1m 30s',
                          error: 'Connection timeout'
                        },
                      ].map((transformation) => (
                        <TableRow key={transformation.id} hover>
                          <TableCell>
                            <Typography variant="body2">{transformation.name}</Typography>
                            <Typography variant="caption" color="textSecondary">
                              {transformation.type}
                            </Typography>
                          </TableCell>
                          <TableCell>{transformation.type}</TableCell>
                          <TableCell>
                            <Chip 
                              label={transformation.status} 
                              size="small" 
                              color={
                                transformation.status === 'Completed' ? 'success' : 
                                transformation.status === 'Failed' ? 'error' : 'default'
                              }
                              variant="outlined"
                            />
                            {transformation.error && (
                              <Tooltip title={transformation.error} arrow>
                                <IconButton size="small" color="error">
                                  <ErrorOutlineOutlinedIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={transformation.impact} 
                              size="small" 
                              color={
                                transformation.impact === 'High' ? 'error' : 
                                transformation.impact === 'Medium' ? 'warning' : 'default'
                              }
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell>{transformation.runBy}</TableCell>
                          <TableCell>{transformation.date}</TableCell>
                          <TableCell>{transformation.duration}</TableCell>
                          <TableCell align="right">
                            <IconButton size="small">
                              <ContentCopyOutlinedIcon fontSize="small" />
                            </IconButton>
                            <IconButton size="small">
                              <TimelineOutlinedIcon fontSize="small" />
                            </IconButton>
                            <IconButton size="small">
                              <MoreVert fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                <Box mt={2} display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" color="textSecondary">
                    Showing 1 to 3 of 3 entries
                  </Typography>
                  <Pagination 
                    count={1} 
                    page={1} 
                    rowsPerPage={10} 
                    onPageChange={() => {}} 
                    onRowsPerPageChange={() => {}} 
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Transformation Impact Analysis</Typography>
                <Box height={300}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={[
                        { name: 'Jan', before: 4000, after: 2400 },
                        { name: 'Feb', before: 3000, after: 1398 },
                        { name: 'Mar', before: 2000, after: 9800 },
                        { name: 'Apr', before: 2780, after: 3908 },
                        { name: 'May', before: 1890, after: 4800 },
                        { name: 'Jun', before: 2390, after: 3800 },
                        { name: 'Jul', before: 3490, after: 4300 },
                      ]}
                      margin={{
                        top: 10,
                        right: 30,
                        left: 0,
                        bottom: 0,
                      }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <RechartsTooltip />
                      <Area type="monotone" dataKey="before" stackId="1" stroke="#ff6b6b" fill="#ff6b6b" name="Before" />
                      <Area type="monotone" dataKey="after" stackId="2" stroke="#82ca9d" fill="#82ca9d" name="After" />
                    </AreaChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>
    </Box>
  </Box>
  );
};

export default DataProfilingTabs;