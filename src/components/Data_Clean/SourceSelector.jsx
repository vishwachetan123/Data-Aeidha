// // import React, { useState } from 'react';
// // import {
// //   Dialog,
// //   DialogTitle,
// //   DialogContent,
// //   DialogActions,
// //   Button,
// //   TextField,
// //   FormControl,
// //   InputLabel,
// //   Select,
// //   MenuItem,
// //   Divider,
// //   Typography,
// //   Box,
// //   Paper,
// //   IconButton,
// //   Tabs,
// //   Tab
// // } from '@mui/material';
// // import { CloudUpload, Description, Storage, Api } from '@mui/icons-material';
// // import { useData } from '../../contexts/DataContext';

// // const a11yProps = (index) => ({
// //   id: `source-selector-tab-${index}`,
// //   'aria-controls': `source-selector-tabpanel-${index}`,
// // });

// // const SampleDataIcon = () => <Description />;

// // const SourceSelector = ({ open, onClose }) => {
// //   const [tabValue, setTabValue] = useState(0);
// //   const { setSource, generateSampleData } = useData();
// //   const [file, setFile] = useState(null);
// //   const [fileType, setFileType] = useState('csv');
  
// //   const sampleDatasets = [
// //     {
// //       id: 'sales',
// //       name: 'Sales Data',
// //       description: 'Sample sales data with transactions, products, and customers',
// //       icon: <SampleDataIcon />,
// //       columns: ['id', 'date', 'product', 'category', 'amount', 'customer_id', 'region'],
// //       sampleData: generateSampleData ? generateSampleData(100) : []
// //     },
// //     {
// //       id: 'employees',
// //       name: 'Employee Records',
// //       description: 'Sample employee data with departments and salaries',
// //       icon: <SampleDataIcon />,
// //       sampleData: generateSampleData ? generateSampleData(50, 'employees') : []
// //     },
// //     {
// //       id: 'customers',
// //       name: 'Customer Database',
// //       description: 'Sample customer data with contact information',
// //       icon: <SampleDataIcon />,
// //       sampleData: generateSampleData(75, 'customers')
// //     }
// //   ];

// //   const handleTabChange = (event, newValue) => {
// //     setTabValue(newValue);
// //   };

// //   const handleFileChange = (event) => {
// //     const selectedFile = event.target.files[0];
// //     if (selectedFile) {
// //       setFile(selectedFile);
// //       // Simulate file processing
// //       setTimeout(() => {
// //         setSource({
// //           type: 'file',
// //           name: selectedFile.name,
// //           size: selectedFile.size,
// //           lastModified: selectedFile.lastModified,
// //           sampleData: generateSampleData(10) // In a real app, you would parse the actual file
// //         });
// //         onClose();
// //       }, 1000);
// //     }
// //   };

// //   const handleSampleDataSelect = (dataset) => {
// //     setSource({
// //       type: 'sample',
// //       id: dataset.id,
// //       name: dataset.name,
// //       description: dataset.description,
// //       sampleData: dataset.sampleData
// //     });
// //     onClose();
// //   };

// //   return (
// //     <Dialog 
// //       open={open} 
// //       onClose={onClose}
// //       maxWidth="md"
// //       fullWidth
// //       aria-labelledby="source-selector-dialog"
// //     >
// //       <DialogTitle>
// //         <Box display="flex" justifyContent="space-between" alignItems="center">
// //           <Typography variant="h6">Select Data Source</Typography>
// //           <IconButton onClick={onClose} size="small">
// //             <CloseIcon />
// //           </IconButton>
// //         </Box>
// //       </DialogTitle>
      
// //       <Tabs
// //         value={tabValue}
// //         onChange={handleTabChange}
// //         variant="fullWidth"
// //         aria-label="source selector tabs"
// //       >
// //         <Tab label="Upload File" {...a11yProps(0)} />
// //         <Tab label="Sample Data" {...a11yProps(1)} />
// //         <Tab label="Database" {...a11yProps(2)} disabled />
// //       </Tabs>

// //       <DialogContent dividers>
// //         <TabPanel value={tabValue} index={0}>
// //           <Box
// //             sx={{
// //               border: '2px dashed',
// //               borderColor: 'divider',
// //               borderRadius: 1,
// //               p: 4,
// //               textAlign: 'center',
// //               mb: 2,
// //               cursor: 'pointer',
// //               '&:hover': {
// //                 borderColor: 'primary.main',
// //                 bgcolor: 'action.hover',
// //               }
// //             }}
// //             onClick={() => document.getElementById('file-upload').click()}
// //           >
// //             <input
// //               accept=".csv,.xlsx,.xls,.parquet"
// //               id="file-upload"
// //               type="file"
// //               style={{ display: 'none' }}
// //               onChange={handleFileChange}
// //             />
// //             <CloudUploadIcon sx={{ fontSize: 48, mb: 1, color: 'text.secondary' }} />
// //             <Typography variant="h6">Drag and drop a file here</Typography>
// //             <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
// //               or click to browse files (CSV, Excel, Parquet)
// //             </Typography>
// //           </Box>
          
// //           {file && (
// //             <Box sx={{ mt: 2, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
// //               <Box display="flex" alignItems="center">
// //                 <CheckCircleIcon color="success" sx={{ mr: 1 }} />
// //                 <Typography variant="body2">
// //                   {file.name} ({(file.size / 1024).toFixed(2)} KB)
// //                 </Typography>
// //               </Box>
// //             </Box>
// //           )}
          
// //           <FormControl fullWidth size="small" sx={{ mt: 2 }}>
// //             <InputLabel id="file-type-label">File Type</InputLabel>
// //             <Select
// //               labelId="file-type-label"
// //               value={fileType}
// //               label="File Type"
// //               onChange={(e) => setFileType(e.target.value)}
// //             >
// //               <MenuItem value="csv">CSV (Comma Separated Values)</MenuItem>
// //               <MenuItem value="excel">Excel (XLSX, XLS)</MenuItem>
// //               <MenuItem value="parquet">Parquet</MenuItem>
// //               <MenuItem value="json">JSON</MenuItem>
// //             </Select>
// //           </FormControl>
// //         </TabPanel>

// //         <TabPanel value={tabValue} index={1}>
// //           <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
// //             Select a sample dataset to get started
// //           </Typography>
          
// //           <List>
// //             {sampleDatasets.map((dataset) => (
// //               <React.Fragment key={dataset.id}>
// //                 <ListItem 
// //                   button 
// //                   onClick={() => handleSampleDataSelect(dataset)}
// //                   sx={{
// //                     borderRadius: 1,
// //                     mb: 1,
// //                     '&:hover': {
// //                       bgcolor: 'action.hover',
// //                     }
// //                   }}
// //                 >
// //                   <ListItemIcon>{dataset.icon}</ListItemIcon>
// //                   <ListItemText
// //                     primary={dataset.name}
// //                     secondary={dataset.description}
// //                     primaryTypographyProps={{ fontWeight: 'medium' }}
// //                   />
// //                   <Typography variant="caption" color="text.secondary">
// //                     {dataset.sampleData?.length || 0} rows
// //                   </Typography>
// //                 </ListItem>
// //                 <Divider component="li" />
// //               </React.Fragment>
// //             ))}
// //           </List>
// //         </TabPanel>

// //         <TabPanel value={tabValue} index={2}>
// //           <Typography variant="body1" color="textSecondary" align="center" sx={{ my: 4 }}>
// //             Database connections coming soon
// //           </Typography>
// //         </TabPanel>
// //       </DialogContent>

// //       <DialogActions>
// //         <Button onClick={onClose} color="inherit">
// //           Cancel
// //         </Button>
// //         <Button 
// //           onClick={onClose} 
// //           color="primary" 
// //           variant="contained"
// //           disabled={!file && tabValue === 0}
// //         >
// //           Connect
// //         </Button>
// //       </DialogActions>
// //     </Dialog>
// //   );
// // };

// // export default SourceSelector;

// import React, { useState } from 'react';
// import {
//   Dialog,
//   DialogTitle,
//   DialogContent,
//   DialogActions,
//   Button,
//   TextField,
//   FormControl,
//   InputLabel,
//   Select,
//   MenuItem,
//   Divider,
//   Typography,
//   Box,
//   Paper,
//   IconButton,
//   Tabs,
//   Tab,
//   List,
//   ListItem,
//   ListItemIcon,
//   ListItemText
// } from '@mui/material';
// import { CloudUpload, Description, Close as CloseIcon, CheckCircle as CheckCircleIcon } from '@mui/icons-material';
// import { useData } from '../../contexts/DataContext';

// const a11yProps = (index) => ({
//   id: `source-selector-tab-${index}`,
//   'aria-controls': `source-selector-tabpanel-${index}`,
// });

// const SampleDataIcon = () => <Description />;

// const TabPanel = (props) => {
//   const { children, value, index, ...other } = props;

//   return (
//     <div
//       role="tabpanel"
//       hidden={value !== index}
//       id={`source-selector-tabpanel-${index}`}
//       aria-labelledby={`source-selector-tab-${index}`}
//       {...other}
//     >
//       {value === index && (
//         <Box sx={{ p: 3 }}>
//           {children}
//         </Box>
//       )}
//     </div>
//   );
// };

// const SourceSelector = ({ open, onClose }) => {
//   const [tabValue, setTabValue] = useState(0);
//   const { setSource, generateSampleData } = useData();
//   const [file, setFile] = useState(null);
//   const [fileType, setFileType] = useState('csv');
  
//   const sampleDatasets = [
//     {
//       id: 'sales',
//       name: 'Sales Data',
//       description: 'Sample sales data with transactions, products, and customers',
//       icon: <SampleDataIcon />,
//       columns: ['id', 'date', 'product', 'category', 'amount', 'customer_id', 'region'],
//       sampleData: generateSampleData ? generateSampleData(10) : []
//     },
//     {
//       id: 'employees',
//       name: 'Employee Records',
//       description: 'Sample employee data with departments and salaries',
//       icon: <SampleDataIcon />,
//       columns: ['id', 'name', 'department', 'position', 'salary', 'hire_date'],
//       sampleData: generateSampleData ? generateSampleData(10, 'employees') : []
//     }
//   ];

//   const handleTabChange = (event, newValue) => {
//     setTabValue(newValue);
//   };

//   const handleFileChange = (event) => {
//     const selectedFile = event.target.files[0];
//     if (selectedFile) {
//       setFile(selectedFile);
//       // Here you would typically process the file
//       // For now, we'll just use sample data
//       setSource({
//         type: 'file',
//         name: selectedFile.name,
//         data: generateSampleData ? generateSampleData(10) : []
//       });
//     }
//   };

//   const handleSampleDataSelect = (dataset) => {
//     setSource({
//       type: 'sample',
//       name: dataset.name,
//       data: dataset.sampleData
//     });
//     onClose();
//   };

//   return (
//     <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
//       <DialogTitle>
//         <Box display="flex" justifyContent="space-between" alignItems="center">
//           <Typography variant="h6">Select Data Source</Typography>
//           <IconButton onClick={onClose} size="small">
//             <CloseIcon />
//           </IconButton>
//         </Box>
//       </DialogTitle>
      
//       <Tabs
//         value={tabValue}
//         onChange={handleTabChange}
//         variant="fullWidth"
//         aria-label="source selector tabs"
//       >
//         <Tab label="Upload File" {...a11yProps(0)} />
//         <Tab label="Sample Data" {...a11yProps(1)} />
//         <Tab label="Database" {...a11yProps(2)} disabled />
//       </Tabs>

//       <DialogContent dividers>
//         <TabPanel value={tabValue} index={0}>
//           <Box
//             sx={{
//               border: '2px dashed',
//               borderColor: 'divider',
//               borderRadius: 1,
//               p: 4,
//               textAlign: 'center',
//               mb: 2,
//               cursor: 'pointer',
//               '&:hover': {
//                 borderColor: 'primary.main',
//                 backgroundColor: 'action.hover',
//               }
//             }}
//             onClick={() => document.getElementById('file-upload').click()}
//           >
//             <input
//               accept=".csv,.xlsx,.xls,.parquet"
//               id="file-upload"
//               type="file"
//               style={{ display: 'none' }}
//               onChange={handleFileChange}
//             />
//             <CloudUpload sx={{ fontSize: 48, mb: 1, color: 'text.secondary' }} />
//             <Typography variant="h6">Drag and drop a file here</Typography>
//             <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
//               or click to browse files (CSV, Excel, Parquet)
//             </Typography>
//           </Box>
          
//           {file && (
//             <Box sx={{ mt: 2, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
//               <Box display="flex" alignItems="center">
//                 <CheckCircleIcon color="success" sx={{ mr: 1 }} />
//                 <Typography variant="body2">
//                   {file.name} ({(file.size / 1024).toFixed(2)} KB)
//                 </Typography>
//               </Box>
//             </Box>
//           )}
          
//           <FormControl fullWidth size="small" sx={{ mt: 2 }}>
//             <InputLabel id="file-type-label">File Type</InputLabel>
//             <Select
//               labelId="file-type-label"
//               value={fileType}
//               label="File Type"
//               onChange={(e) => setFileType(e.target.value)}
//             >
//               <MenuItem value="csv">CSV (Comma Separated Values)</MenuItem>
//               <MenuItem value="excel">Excel (XLSX, XLS)</MenuItem>
//               <MenuItem value="parquet">Parquet</MenuItem>
//               <MenuItem value="json">JSON</MenuItem>
//             </Select>
//           </FormControl>
//         </TabPanel>

//         <TabPanel value={tabValue} index={1}>
//           <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
//             Select a sample dataset to get started
//           </Typography>
          
//           <List>
//             {sampleDatasets.map((dataset) => (
//               <React.Fragment key={dataset.id}>
//                 <ListItem 
//                   button 
//                   onClick={() => handleSampleDataSelect(dataset)}
//                   sx={{
//                     borderRadius: 1,
//                     mb: 1,
//                     '&:hover': {
//                       bgcolor: 'action.hover',
//                     }
//                   }}
//                 >
//                   <ListItemIcon>{dataset.icon}</ListItemIcon>
//                   <ListItemText
//                     primary={dataset.name}
//                     secondary={dataset.description}
//                     primaryTypographyProps={{ fontWeight: 'medium' }}
//                   />
//                 </ListItem>
//                 <Divider component="li" />
//               </React.Fragment>
//             ))}
//           </List>
//         </TabPanel>

//         <TabPanel value={tabValue} index={2}>
//           <Typography variant="body1" color="textSecondary" align="center" sx={{ my: 4 }}>
//             Database connections coming soon
//           </Typography>
//         </TabPanel>
//       </DialogContent>

//       <DialogActions>
//         <Button onClick={onClose} color="inherit">
//           Cancel
//         </Button>
//         <Button 
//           onClick={onClose} 
//           color="primary" 
//           variant="contained"
//           disabled={!file && tabValue === 0}
//         >
//           Connect
//         </Button>
//       </DialogActions>
//     </Dialog>
//   );
// };

// export default SourceSelector;

import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Tabs,
  Tab,
  Box,
  Typography,
  CircularProgress
} from '@mui/material';
import { CloudUpload, Description } from '@mui/icons-material';
import { useData } from '../../contexts/DataContext';
import { parseCSV } from '../../utils/csvParser';

const SourceSelector = ({ open, onClose }) => {
  const [tabValue, setTabValue] = useState(0);
  const { setSource } = useData();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    setError(null);
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsLoading(true);
    setError(null);

    try {
      const { headers, data, rowCount } = await parseCSV(file);
      
      setSource({
        type: 'file',
        name: file.name,
        size: file.size,
        lastModified: file.lastModified,
        headers,
        data,
        rowCount,
        sampleData: data.slice(0, 10) // Show first 10 rows as sample
      });
      
      onClose();
    } catch (err) {
      console.error('Error processing file:', err);
      setError('Error processing file. Please make sure it is a valid CSV file.');
    } finally {
      setIsLoading(false);
      // Reset file input
      event.target.value = null;
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>Select Data Source</DialogTitle>
      <DialogContent>
        <Box sx={{ width: '100%' }}>
          <Tabs 
            value={tabValue} 
            onChange={handleTabChange}
            aria-label="source selector tabs"
            sx={{ mb: 2 }}
          >
            <Tab label="Upload File" icon={<CloudUpload />} {...a11yProps(0)} />
            <Tab label="Sample Data" icon={<Description />} {...a11yProps(1)} disabled />
          </Tabs>

          <TabPanel value={tabValue} index={0}>
            <Box
              sx={{
                border: '2px dashed',
                borderColor: 'divider',
                borderRadius: 1,
                p: 4,
                textAlign: 'center',
                cursor: 'pointer',
                '&:hover': {
                  borderColor: 'primary.main',
                  bgcolor: 'action.hover'
                }
              }}
            >
              <input
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                disabled={isLoading}
                style={{ display: 'none' }}
                id="csv-upload"
              />
              <label htmlFor="csv-upload">
                <Box>
                  <CloudUpload fontSize="large" color="action" />
                  <Typography variant="h6" gutterBottom>
                    {isLoading ? 'Processing...' : 'Click to upload or drag and drop'}
                  </Typography>
                  <Typography variant="body2" color="textSecondary" paragraph>
                    CSV files only (Max size: 5MB)
                  </Typography>
                  <Button 
                    variant="contained" 
                    component="span"
                    disabled={isLoading}
                    startIcon={isLoading ? <CircularProgress size={20} /> : null}
                  >
                    {isLoading ? 'Uploading...' : 'Select File'}
                  </Button>
                </Box>
              </label>
            </Box>
            {error && (
              <Typography color="error" variant="body2" sx={{ mt: 2 }}>
                {error}
              </Typography>
            )}
          </TabPanel>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="primary">
          Cancel
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// Helper components
function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`source-tabpanel-${index}`}
      aria-labelledby={`source-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

function a11yProps(index) {
  return {
    id: `source-tab-${index}`,
    'aria-controls': `source-tabpanel-${index}`,
  };
}

export default SourceSelector;