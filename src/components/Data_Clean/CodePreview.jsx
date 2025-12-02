import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Tabs,
  Tab,
  IconButton,
  Tooltip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Divider,
  Button,
  useTheme,
} from '@mui/material';
import {
  ContentCopy as CopyIcon,
  Download as DownloadIcon,
  Code as CodeIcon,
  DataObject as JsonIcon,
  TableView as TableIcon,
  Terminal as TerminalIcon,
} from '@mui/icons-material';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus, vs } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { useData } from '../../contexts/DataContext.jsx';
import { generatePythonCode, generatePySparkCode, generateJupyterNotebook } from '../../utils/codeGenerator';

const TabPanel = (props) => {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`code-preview-tabpanel-${index}`}
      aria-labelledby={`code-preview-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 0 }}>{children}</Box>}
    </div>
  );
};

const a11yProps = (index) => ({
  id: `code-preview-tab-${index}`,
  'aria-controls': `code-preview-tabpanel-${index}`,
});

const CodePreview = ({ height = '100%' }) => {
  const theme = useTheme();
  const { source, operations, codeLanguage, setCodeLanguage } = useData();
  const [tabValue, setTabValue] = useState(0);
  const [copied, setCopied] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');

  // Generate code when operations or language changes
  useEffect(() => {
    if (!source) {
      setGeneratedCode('# Select a data source to see the generated code');
      return;
    }

    try {
      let code = '';
      
      switch (codeLanguage) {
        case 'python':
          code = generatePythonCode(source, operations);
          break;
        case 'pyspark':
          code = generatePySparkCode(source, operations);
          break;
        case 'jupyter':
          code = generateJupyterNotebook(source, operations);
          break;
        default:
          code = generatePythonCode(source, operations);
      }
      
      setGeneratedCode(code);
    } catch (error) {
      console.error('Error generating code:', error);
      setGeneratedCode(`# Error generating code: ${error.message}`);
    }
  }, [source, operations, codeLanguage]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(generatedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCode = () => {
    const element = document.createElement('a');
    const file = new Blob([generatedCode], { type: 'text/plain' });
    
    let extension = 'py';
    if (codeLanguage === 'jupyter') extension = 'ipynb';
    
    element.href = URL.createObjectURL(file);
    element.download = `data_cleaning_${new Date().toISOString().split('T')[0]}.${extension}`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const getLanguageName = (lang) => {
    switch (lang) {
      case 'python': return 'Python (Pandas)';
      case 'pyspark': return 'PySpark';
      case 'jupyter': return 'Jupyter Notebook';
      default: return lang;
    }
  };

  const getLanguageIcon = (lang) => {
    switch (lang) {
      case 'python':
      case 'pyspark':
        return <CodeIcon fontSize="small" sx={{ mr: 1 }} />;
      case 'jupyter':
        return <TerminalIcon fontSize="small" sx={{ mr: 1 }} />;
      default:
        return <CodeIcon fontSize="small" sx={{ mr: 1 }} />;
    }
  };

  return (
    <Paper elevation={0} sx={{ height, display: 'flex', flexDirection: 'column' }}>
      <Box 
        display="flex" 
        justifyContent="space-between" 
        alignItems="center" 
        p={1.5} 
        borderBottom={1} 
        borderColor="divider"
      >
        <Box display="flex" alignItems="center">
          <CodeIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="subtitle1">Code Preview</Typography>
        </Box>
        
        <Box display="flex" alignItems="center">
          <FormControl size="small" sx={{ minWidth: 200, mr: 1 }}>
            <InputLabel id="code-language-label">Language</InputLabel>
            <Select
              labelId="code-language-label"
              value={codeLanguage}
              label="Language"
              onChange={(e) => setCodeLanguage(e.target.value)}
              size="small"
              sx={{
                '& .MuiSelect-select': {
                  display: 'flex',
                  alignItems: 'center',
                  py: 1,
                }
              }}
            >
              <MenuItem value="python">
                <Box display="flex" alignItems="center">
                  <CodeIcon fontSize="small" sx={{ mr: 1 }} />
                  Python (Pandas)
                </Box>
              </MenuItem>
              <MenuItem value="pyspark">
                <Box display="flex" alignItems="center">
                  <CodeIcon fontSize="small" sx={{ mr: 1 }} />
                  PySpark
                </Box>
              </MenuItem>
              <MenuItem value="jupyter">
                <Box display="flex" alignItems="center">
                  <TerminalIcon fontSize="small" sx={{ mr: 1 }} />
                  Jupyter Notebook
                </Box>
              </MenuItem>
            </Select>
          </FormControl>
          
          <Tooltip title={copied ? 'Copied!' : 'Copy to clipboard'}>
            <IconButton onClick={handleCopyCode} size="small">
              <CopyIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="Download code">
            <IconButton onClick={handleDownloadCode} size="small">
              <DownloadIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Box flex={1} overflow="auto" position="relative">
        {!source ? (
          <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            height="100%"
            p={3}
            textAlign="center"
          >
            <CodeIcon color="disabled" sx={{ fontSize: 48, mb: 2 }} />
            <Typography variant="body1" color="textSecondary">
              Select a data source to see the generated code
            </Typography>
            <Typography variant="body2" color="textSecondary" mt={1}>
              The code will be automatically updated as you add or modify operations
            </Typography>
          </Box>
        ) : operations.length === 0 ? (
          <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            height="100%"
            p={3}
            textAlign="center"
          >
            <CodeIcon color="disabled" sx={{ fontSize: 48, mb: 2 }} />
            <Typography variant="body1" color="textSecondary">
              Add operations to see the generated code
            </Typography>
            <Typography variant="body2" color="textSecondary" mt={1}>
              The code will be automatically updated as you add or modify operations
            </Typography>
          </Box>
        ) : (
          <SyntaxHighlighter
            language={codeLanguage === 'jupyter' ? 'python' : codeLanguage}
            style={theme.palette.mode === 'dark' ? vscDarkPlus : vs}
            customStyle={{
              margin: 0,
              padding: '16px',
              height: '100%',
              borderRadius: 0,
              fontSize: '0.8rem',
              backgroundColor: theme.palette.background.paper,
            }}
            showLineNumbers
            wrapLines
          >
            {generatedCode}
          </SyntaxHighlighter>
        )}
      </Box>
      
      <Box 
        p={1} 
        bgcolor={theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)'}
        borderTop={1}
        borderColor="divider"
      >
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="caption" color="textSecondary">
            {getLanguageIcon(codeLanguage)}
            {getLanguageName(codeLanguage)}
          </Typography>
          <Box>
            <Button 
              size="small" 
              startIcon={<CopyIcon fontSize="small" />}
              onClick={handleCopyCode}
              disabled={!source || operations.length === 0}
              sx={{ mr: 1 }}
            >
              {copied ? 'Copied!' : 'Copy'}
            </Button>
            <Button 
              size="small" 
              variant="contained" 
              color="primary"
              startIcon={<DownloadIcon fontSize="small" />}
              onClick={handleDownloadCode}
              disabled={!source || operations.length === 0}
            >
              Download
            </Button>
          </Box>
        </Box>
      </Box>
    </Paper>
  );
};

export default CodePreview;
