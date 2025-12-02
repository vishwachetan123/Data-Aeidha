import React, { useState, useRef, useEffect } from 'react';
import './DataClean.css';

// Constants
const HEX_SIZE = 56;
const PILL_HEIGHT = 36;
const PILL_MARGIN = 18;

// Default dataset for preview
const DEFAULT_DATASET = [
  { id: 1, name: 'John Doe', email: 'john@example.com', age: 30 },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', age: 25 },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com', age: 35 }
];

// Operation parameter templates
const OPERATION_PARAMS = {
  filter: {
    title: 'Filter Data',
    fields: [
      { 
        name: 'column', 
        label: 'Column', 
        type: 'select', 
        options: DEFAULT_DATASET.length > 0 ? Object.keys(DEFAULT_DATASET[0]) : [], 
        required: true 
      },
      { name: 'operator', label: 'Operator', type: 'select', options: ['=', '!=', '>', '<', '>=', '<=', 'contains'], required: true },
      { name: 'value', label: 'Value', type: 'text', required: true },
    ],
    defaultParams: {
      column: Object.keys(DEFAULT_DATASET[0])[0],
      operator: '=',
      value: ''
    }
  },
  transform: {
    title: 'Transform Data',
    fields: [
      { name: 'transformation', label: 'Transformation', type: 'select', options: ['Uppercase', 'Lowercase', 'Trim', 'Parse Number', 'Parse Date'], required: true },
     { 
        name: 'column', 
        label: 'Column', 
        type: 'select', 
        options: DEFAULT_DATASET.length > 0 ? Object.keys(DEFAULT_DATASET[0]) : [], 
        required: true 
      },
      { name: 'newColumn', label: 'New Column Name', type: 'text', required: false },
    ],
    defaultParams: {
      transformation: 'Uppercase',
      column: Object.keys(DEFAULT_DATASET[0])[0],
      newColumn: ''
    }
  },
  sort: {
    title: 'Sort Data',
    fields: [
      { 
        name: 'column', 
        label: 'Column', 
        type: 'select', 
        options: DEFAULT_DATASET.length > 0 ? Object.keys(DEFAULT_DATASET[0]) : [], 
        required: true 
      },
      { name: 'order', label: 'Order', type: 'select', options: ['ascending', 'descending'], required: true },
    ],
    defaultParams: {
      column: Object.keys(DEFAULT_DATASET[0])[0],
      order: 'ascending'
    }
  },
  aggregate: {
    title: 'Aggregate Data',
    fields: [
      { 
        name: 'groupBy', 
        label: 'Group By Column', 
        type: 'select', 
        options: DEFAULT_DATASET.length > 0 ? Object.keys(DEFAULT_DATASET[0]) : [], 
        required: true 
      },
      { 
        name: 'aggColumn', 
        label: 'Aggregate Column', 
        type: 'select', 
        options: DEFAULT_DATASET.length > 0 ? Object.keys(DEFAULT_DATASET[0]) : [], 
        required: true 
      },
      { name: 'aggFunction', label: 'Function', type: 'select', options: ['sum', 'mean', 'count', 'min', 'max'], required: true },
    ],
    defaultParams: {
      groupBy: Object.keys(DEFAULT_DATASET[0])[0],
      aggColumn: Object.keys(DEFAULT_DATASET[0])[1] || Object.keys(DEFAULT_DATASET[0])[0],
      aggFunction: 'mean'
    }
  }
};

// Operation types for the dropdown
const operationTypes = [
  { id: 'filter', name: 'Filter', icon: '🔍', color: '#4CAF50' },
  { id: 'transform', name: 'Transform', icon: '🔄', color: '#2196F3' },
  { id: 'sort', name: 'Sort', icon: '🔢', color: '#9C27B0' },
  { id: 'aggregate', name: 'Aggregate', icon: '📊', color: '#FF9800' },
  { id: 'join', name: 'Join', icon: '🔗', color: '#E91E63' },
  { id: 'drop', name: 'Drop Columns', icon: '🗑️', color: '#F44336' }
];

// Helper function to escape Python strings
const escapePythonString = (str) => {
  if (typeof str !== 'string') return str;
  return str.replace(/'/g, "\\'");
};

// Generate code based on operation and language
const generateCode = (operation, language = 'python') => {
  if (!operation || !operation.params) {
    return '# Configure the operation to see generated code';
  }

  const { type, params } = operation;
  const column = params.column ? `'${escapePythonString(params.column)}'` : 'column';
  const value = params.value !== undefined ? `'${escapePythonString(params.value)}'` : 'value';
  
  // Common code templates
  const templates = {
    filter: {
      python: `# Filter data\nfiltered_df = df[df['${params.column}'] ${params.operator || '='} '${params.value}']`,
      pyspark: `# Filter data\nfiltered_df = df.filter(col('${params.column}') ${params.operator || '='} '${params.value}')`,
      jupyter: `# Filter data\nfiltered_df = df[df['${params.column}'] ${params.operator || '='} '${params.value}']\nfiltered_df.head()`
    },
    transform: {
      python: `# Transform data\ndf['${params.newColumn || params.column}'] = df['${params.column}'].str.${(params.transformation || '').toLowerCase().replace(/\s+/g, '_')}()`,
      pyspark: `# Transform data\nfrom pyspark.sql.functions import ${(params.transformation || '').toLowerCase()}\ndf = df.withColumn('${params.newColumn || params.column}', ${(params.transformation || '').toLowerCase()}('${params.column}'))`,
      jupyter: `# Transform data\ndf['${params.newColumn || params.column}'] = df['${params.column}'].str.${(params.transformation || '').toLowerCase().replace(/\s+/g, '_')}()\ndf[['${params.column}'${params.newColumn ? `, '${params.newColumn}'` : ''}]].head()`
    },
    sort: {
      python: `# Sort data\ndf = df.sort_values(by='${params.column}', ascending=${params.order === 'ascending'})`,
      pyspark: `# Sort data\nfrom pyspark.sql.functions import col\ndf = df.orderBy(col('${params.column}').${params.order === 'ascending' ? 'asc' : 'desc'}())`,
      jupyter: `# Sort data\ndf = df.sort_values(by='${params.column}', ascending=${params.order === 'ascending'})\ndf.head()`
    },
    aggregate: {
      python: `# Aggregate data\nagg_df = df.groupby('${params.groupBy}').agg({'${params.aggColumn}': '${params.aggFunction}'})`,
      pyspark: `# Aggregate data\nfrom pyspark.sql.functions import ${params.aggFunction}\nagg_df = df.groupBy('${params.groupBy}').agg(${params.aggFunction}('${params.aggColumn}').alias('${params.aggFunction}_${params.aggColumn}'))`,
      jupyter: `# Aggregate data\nagg_df = df.groupby('${params.groupBy}').agg({'${params.aggColumn}': '${params.aggFunction}'})\nagg_df.head()`
    }
  };

  try {
    const opTemplate = templates[type];
    if (!opTemplate) {
      return `# Operation type '${type}' not supported for code generation`;
    }

    const codeTemplate = opTemplate[language] || opTemplate.python;
    if (!codeTemplate) {
      return `# Language '${language}' not supported for ${type} operation`;
    }

    return codeTemplate;
  } catch (error) {
    return `# Error generating code: ${error.message}`;
  }
};

// Generate complete pipeline code
const generatePipelineCode = (operations, language = 'python') => {
  if (operations.length === 0) {
    return '# Add operations to generate pipeline code';
  }

  let code = `# Data Cleaning Pipeline\n# Generated automatically\n\n`;
  
  if (language === 'python' || language === 'jupyter') {
    code += `import pandas as pd\n\n`;
    code += `# Load your data\n# df = pd.read_csv('your_data.csv')\n\n`;
  } else if (language === 'pyspark') {
    code += `from pyspark.sql import SparkSession\nfrom pyspark.sql.functions import *\n\n`;
    code += `# Initialize Spark session\nspark = SparkSession.builder.appName("DataCleaning").getOrCreate()\n\n`;
    code += `# Load your data\n# df = spark.read.csv('your_data.csv', header=True, inferSchema=True)\n\n`;
  }

  // Track the current dataframe variable name
  let currentDf = 'df';
  
  operations.forEach((op, index) => {
    if (op.code && !op.code.startsWith('# Error') && !op.code.startsWith('# Configure')) {
      let operationCode = op.code;
      
      // Replace dataframe variable names to create a pipeline
      if (index > 0) {
        operationCode = operationCode.replace(/df\[/g, `${currentDf}[`);
        operationCode = operationCode.replace(/df\./g, `${currentDf}.`);
        operationCode = operationCode.replace(/df\.filter/g, `${currentDf}.filter`);
        operationCode = operationCode.replace(/df = /g, `${currentDf} = `);
        
        // For operations that create new dataframes
        if (operationCode.includes('filtered_df') || operationCode.includes('agg_df')) {
          currentDf = `df_step_${index + 1}`;
          operationCode = operationCode.replace(/filtered_df/g, currentDf);
          operationCode = operationCode.replace(/agg_df/g, currentDf);
        } else {
          currentDf = 'df'; // Keep using the same dataframe
        }
      }
      
      code += `${operationCode}\n\n`;
    }
  });

  // Add final output
  code += `# Final output\nprint("Pipeline execution completed!")\n`;

  return code;
};

// Helper function to generate hexagon points
function hexPoints(cx, cy, size) {
  const points = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6;
    points.push(`${cx + size * Math.cos(angle)},${cy + size * Math.sin(angle)}`);
  }
  return points.join(" ");
}

// Helper functions
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function nodeRadius(node) { 
  const v = HEX_SIZE + PILL_MARGIN + PILL_HEIGHT / 2;
  const w = (node._pw || 176) / 2;
  return Math.max(HEX_SIZE, v, w);
}
const targetTouch = (a, b) => nodeRadius(a) + nodeRadius(b);

// Resolve overlaps
function resolveOverlaps(nodes, width, height, iterations = 100) {
  const pts = nodes.map(n => ({ id: n.id, x: n.x, y: n.y, _pw: n._pw }));
  const minX = HEX_SIZE + 8, minY = HEX_SIZE + 8;
  const maxX = Math.max(width - HEX_SIZE - 8, minX + 20);
  const maxY = Math.max(height - HEX_SIZE - 8, minY + 20);
  
  for (let it = 0; it < iterations; it++) {
    let moved = false;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j];
        const dx = b.x - a.x, dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.0001;
        const target = targetTouch(a, b);
        
        if (dist < target) {
          const o = (target - dist) / 2;
          const ux = dx / dist, uy = dy / dist;
          a.x -= ux * o;
          a.y -= uy * o;
          b.x += ux * o;
          b.y += uy * o;
          moved = true;
        }
      }
    }
    
    for (const p of pts) {
      p.x = clamp(p.x, minX, maxX);
      p.y = clamp(p.y, minY, maxY);
    }
    
    if (!moved) break;
  }
  return pts;
}

const DataClean = () => {
  const fileInputRef = useRef(null);
  // State management
  const [operations, setOperations] = useState([]);
  const [showOperationsDropdown, setShowOperationsDropdown] = useState(false);
  const [selectedOperationId, setSelectedOperationId] = useState(null);
  const [scale, setScale] = useState(1);
  
  const [currentParams, setCurrentParams] = useState({});
  const [missingParams, setMissingParams] = useState({});
  const [codeLanguage, setCodeLanguage] = useState('python');
  const [dataPreview, setDataPreview] = useState({
    before: [...DEFAULT_DATASET],
    after: [...DEFAULT_DATASET],
    columns: DEFAULT_DATASET.length > 0 ? Object.keys(DEFAULT_DATASET[0]) : []
  });
  const [previewTab, setPreviewTab] = useState('before');
  const [parameterChecks, setParameterChecks] = useState({});
  const [dynamicOperationParams, setDynamicOperationParams] = useState(OPERATION_PARAMS);

  // New states for canvas functionality
  const [dragging, setDragging] = useState(null);
  const [hoverTarget, setHoverTarget] = useState(null);
  const [snappedTarget, setSnappedTarget] = useState(null);

  // Refs
  const canvasRef = useRef(null);
  const zoomWrapRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.operations-dropdown') && !event.target.closest('.operations-button')) {
        setShowOperationsDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Generate code whenever operations or language changes
  useEffect(() => {
    const updatedOperations = operations.map(op => {
      if (op.params && Object.keys(op.params).length > 0) {
        const code = generateCode(op, codeLanguage);
        return { ...op, code };
      }
      return op;
    });
    
    // Only update if operations actually changed
    if (JSON.stringify(updatedOperations) !== JSON.stringify(operations)) {
      setOperations(updatedOperations);
    }
  }, [codeLanguage]);

  // Update current params when selected operation changes
  useEffect(() => {
    if (selectedOperationId) {
      const selectedOp = operations.find(op => op.id === selectedOperationId);
      if (selectedOp) {
        setCurrentParams(selectedOp.params || {});
        // Initialize parameter checks
        const template = dynamicOperationParams[selectedOp.type] || { fields: [] };
        const initialChecks = {};
        template.fields.forEach(field => {
          initialChecks[field.name] = {
            checked: false,
            comment: '',
            status: 'pending'
          };
        });
        setParameterChecks(initialChecks);
      }
    } else {
      setCurrentParams({});
      setParameterChecks({});
    }
  }, [selectedOperationId, operations]);

  // Update data preview when operations change
  useEffect(() => {
    updateDataPreview();
  }, [operations]);

  // Drag with strict border-snap
  useEffect(() => {
    function onMove(e) {
      if (!dragging) return;
      const rect = canvasRef.current.getBoundingClientRect();
      const inv = 1 / scale;
      let x = (e.clientX - rect.left) * inv - dragging.offsetX;
      let y = (e.clientY - rect.top) * inv - dragging.offsetY;

      const dnode = operations.find(n => n.id === dragging.id);
      let closest = null, best = Infinity, touchDist = null, dist = null;
      
      for (const n of operations) {
        if (n.id === dnode.id) continue;
        const dx = n.position.x - x;
        const dy = n.position.y - y;
        const d = Math.hypot(dx, dy) || 0.0001;
        const t = targetTouch({ ...dnode.position, x, y }, n.position);
        const delta = Math.abs(d - t);
        
        if (delta < best) {
          best = delta;
          closest = n;
          touchDist = t;
          dist = d;
        }
      }
      
      const EPS = 3;
      if (closest) {
        if (dist <= touchDist + EPS) {
          const vx = x - closest.position.x;
          const vy = y - closest.position.y;
          const vlen = Math.hypot(vx, vy) || 1;
          x = closest.position.x + (vx / vlen) * touchDist;
          y = closest.position.y + (vy / vlen) * touchDist;
          setHoverTarget(closest.id);
          setSnappedTarget(closest.id);
        } else {
          setHoverTarget(null);
          setSnappedTarget(null);
        }
      } else {
        setHoverTarget(null);
        setSnappedTarget(null);
      }
      
      updateOperationPosition(dragging.id, { x, y });
    }

    function onUp() {
      if (!dragging) return;
      setDragging(null);
      setHoverTarget(null);
      setSnappedTarget(null);
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [dragging, operations, snappedTarget, scale]);

  // Handle parameter changes with real-time updates
  const handleParamChange = (param, value) => {
    const paramName = param?.target?.name || param;
    const paramValue = param?.target?.value ?? value;
    
    setCurrentParams(prev => {
      const newParams = {
        ...prev,
        [paramName]: paramValue
      };
      
      // Update operation immediately with new params
      if (selectedOperationId) {
        const op = operations.find(op => op.id === selectedOperationId);
        if (op) {
          const updatedParams = { ...op.params, [paramName]: paramValue };
          const code = generateCode({ ...op, params: updatedParams }, codeLanguage);
          updateOperation(selectedOperationId, {
            params: updatedParams,
            code
          });
        }
      }
      
      return newParams;
    });
    
    if (paramValue && missingParams[paramName]) {
      setMissingParams(prev => ({
        ...prev,
        [paramName]: false
      }));
    }
  };

  // Handle parameter check changes
  const handleParameterCheckChange = (paramName, field, value) => {
    setParameterChecks(prev => ({
      ...prev,
      [paramName]: {
        ...prev[paramName],
        [field]: value
      }
    }));
  };

  // Validate parameters
  const validateParameters = () => {
    const selectedOp = operations.find(op => op.id === selectedOperationId);
    if (!selectedOp) return;

    const template = dynamicOperationParams[selectedOp.type] || { fields: [] };
    const validationResults = {};
    let allValid = true;

    template.fields.forEach(field => {
      const value = currentParams[field.name];
      let isValid = true;
      let message = '';

      if (field.required && (!value || value.trim() === '')) {
        isValid = false;
        message = 'This field is required';
        allValid = false;
      } else if (field.type === 'number' && value && isNaN(Number(value))) {
        isValid = false;
        message = 'Must be a valid number';
        allValid = false;
      } else if (field.name === 'value' && value) {
        // Additional validation for value field
        const column = currentParams.column;
        if (column && dataPreview.before.length > 0) {
          const sampleValue = dataPreview.before[0][column];
          if (sampleValue !== undefined) {
            if (typeof sampleValue === 'number' && isNaN(Number(value))) {
              isValid = false;
              message = `Column "${column}" contains numbers, but value is not numeric`;
              allValid = false;
            }
          }
        }
      }

      validationResults[field.name] = {
        ...parameterChecks[field.name],
        status: isValid ? 'valid' : 'invalid',
        message: message
      };
    });

    setParameterChecks(validationResults);
    return allValid;
  };

  // Add a new operation - automatically connects to previous one
  const addOperation = (type) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    const lastOperation = operations[operations.length - 1];
    
    // Position new operation to the right of the last one, or in the center if first
    let x, y;
    if (lastOperation) {
      x = lastOperation.position.x + 200;
      y = lastOperation.position.y;
    } else {
      x = (rect?.width || 800) / (2 * scale);
      y = (rect?.height || 600) / (2 * scale);
    }

    const newOperation = {
      id: `op-${Date.now()}`,
      type,
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} Operation`,
      params: {},
      position: { x, y },
      code: '',
      missingParams: {},
      _pw: null,
      // Automatically connect to previous operation
      connectedTo: lastOperation ? lastOperation.id : null
    };
    
    // Initialize with default parameters
    const opTemplate = dynamicOperationParams[type];
    if (opTemplate && opTemplate.defaultParams) {
      newOperation.params = { ...opTemplate.defaultParams };
      // Generate initial code
      newOperation.code = generateCode(newOperation, codeLanguage);
    }
    
    setOperations(prev => {
      const updated = [...prev, newOperation];
      if (rect) {
        const adjusted = resolveOverlaps(
          updated.map(op => ({ ...op, x: op.position.x, y: op.position.y })),
          rect.width / scale,
          rect.height / scale,
          120
        );
        return updated.map((op, i) => ({
          ...op,
          position: { x: adjusted[i].x, y: adjusted[i].y }
        }));
      }
      return updated;
    });
    
    setSelectedOperationId(newOperation.id);
    setCurrentParams(newOperation.params || {});
    setMissingParams({});
  };

  // Update operation position only (for dragging)
  const updateOperationPosition = (id, position) => {
    setOperations(ops => 
      ops.map(op => op.id === id ? { ...op, position } : op)
    );
  };

  // Update operation with parameters and code
  const updateOperation = (id, updates) => {
    setOperations(ops => 
      ops.map(op => {
        if (op.id === id) {
          return { ...op, ...updates };
        }
        return op;
      })
    );
  };

  // Update data preview based on operations
  const updateDataPreview = () => {
    try {
      let processedData = [...dataPreview.before];

      operations.forEach(op => {
        if (!op.params || Object.keys(op.params).length === 0) return;

        switch (op.type) {
          case 'filter': {
            const { column, operator, value } = op.params;
            if (!column || !operator || value === undefined) return;
            processedData = processedData.filter(row => {
              const rowValue = row[column];
              // Attempt to convert both to numbers for numeric comparison if possible
              const filterValue = !isNaN(parseFloat(value)) && isFinite(value) ? parseFloat(value) : value;
              const rowValueNum = !isNaN(parseFloat(rowValue)) && isFinite(rowValue) ? parseFloat(rowValue) : rowValue;

              switch (operator) {
                case '=': return rowValueNum == filterValue;
                case '!=': return rowValueNum != filterValue;
                case '>': return rowValueNum > filterValue;
                case '<': return rowValueNum < filterValue;
                case '>=': return rowValueNum >= filterValue;
                case '<=': return rowValueNum <= filterValue;
                case 'contains': return String(rowValue).toLowerCase().includes(String(filterValue).toLowerCase());
                default: return true;
              }
            });
            break;
          }
          case 'transform': {
            const { column, transformation, newColumn } = op.params;
            if (!column || !transformation) return;
            processedData = processedData.map(row => {
              const newRow = { ...row };
              const targetColumn = newColumn || column;
              let originalValue = newRow[column];
              if (originalValue === undefined) return newRow;
              
              originalValue = String(originalValue);

              switch (transformation) {
                case 'Uppercase':
                  newRow[targetColumn] = originalValue.toUpperCase();
                  break;
                case 'Lowercase':
                  newRow[targetColumn] = originalValue.toLowerCase();
                  break;
                case 'Trim':
                  newRow[targetColumn] = originalValue.trim();
                  break;
                // Add more transformations if needed
                default:
                  break;
              }
              return newRow;
            });
            break;
          }
          case 'sort': {
            const { column, order } = op.params;
            if (!column || !order) return;
            // Create a shallow copy to sort
            processedData = [...processedData].sort((a, b) => {
              const valA = a[column];
              const valB = b[column];
              
              const numA = !isNaN(parseFloat(valA)) && isFinite(valA) ? parseFloat(valA) : valA;
              const numB = !isNaN(parseFloat(valB)) && isFinite(valB) ? parseFloat(valB) : valB;

              if (numA < numB) return order === 'ascending' ? -1 : 1;
              if (numA > numB) return order === 'ascending' ? 1 : -1;
              return 0;
            });
            break;
          }
          case 'aggregate': {
            const { groupBy, aggColumn, aggFunction } = op.params;
            if (!groupBy || !aggColumn || !aggFunction) return;

            const groups = {};
            processedData.forEach(row => {
              const groupKey = row[groupBy];
              if (!groups[groupKey]) {
                groups[groupKey] = [];
              }
              const value = parseFloat(row[aggColumn]);
              if (!isNaN(value)) {
                 groups[groupKey].push(value);
              }
            });

            processedData = Object.keys(groups).map(key => {
              const values = groups[key];
              if (values.length === 0) return { [groupBy]: key, [`${aggColumn}_${aggFunction}`]: 0 };
              
              let result;
              switch (aggFunction) {
                case 'sum':
                  result = values.reduce((acc, val) => acc + val, 0);
                  break;
                case 'mean':
                  result = values.reduce((acc, val) => acc + val, 0) / values.length;
                  break;
                case 'count':
                  result = values.length;
                  break;
                case 'min':
                  result = Math.min(...values);
                  break;
                case 'max':
                  result = Math.max(...values);
                  break;
                default:
                  result = 0;
              }
              const newRow = {};
              newRow[groupBy] = key;
              newRow[`${aggColumn}_${aggFunction}`] = result;
              return newRow;
            });
            break;
          }
          default:
            break;
        }
      });

      // Update the 'after' preview state
      setDataPreview(prev => ({
        ...prev,
        after: processedData,
        // Update columns for aggregate, as it changes the schema
        columns: processedData.length > 0 ? Object.keys(processedData[0]) : prev.columns
      }));

    } catch (error) {
      console.error('Error updating data preview:', error);
      // Optionally reset to a safe state
      setDataPreview(prev => ({ ...prev, after: [...prev.before] }));
    }
  };

  // Handle file upload and parsing
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      // Basic CSV to JSON parsing
      const rows = text.split('\n').filter(row => row.trim() !== '');
      const header = rows[0].split(',').map(h => h.trim().replace(/"/g, ''));
      const data = rows.slice(1).map(row => {
        const values = row.split(',').map(v => v.trim().replace(/"/g, ''));
        return header.reduce((obj, key, index) => {
          obj[key] = values[index];
          return obj;
        }, {});
      });

      // Update data preview
      setDataPreview({
        before: data,
        after: data, // Reset 'after' preview
        columns: header
      });

      // Update operation parameters with new columns
      const newOperationParams = JSON.parse(JSON.stringify(OPERATION_PARAMS));
      Object.keys(newOperationParams).forEach(opKey => {
        const op = newOperationParams[opKey];
        if (op.fields) {
          op.fields.forEach(field => {
            if (['column', 'groupBy', 'aggColumn'].includes(field.name)) {
              field.options = header;
            }
          });
        }
        if (op.defaultParams) {
          if (op.defaultParams.column) op.defaultParams.column = header[0] || '';
          if (op.defaultParams.groupBy) op.defaultParams.groupBy = header[0] || '';
          if (op.defaultParams.aggColumn) op.defaultParams.aggColumn = header[1] || header[0] || '';
        }
      });
      setDynamicOperationParams(newOperationParams);
      
      // Reset operations pipeline
      setOperations([]);
      setSelectedOperationId(null);
    };
    reader.readAsText(file);
  };

  // Start drag
  const startDrag = (e, operation) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const inv = 1 / scale;
    setDragging({
      id: operation.id,
      offsetX: (e.clientX - rect.left) * inv - operation.position.x,
      offsetY: (e.clientY - rect.top) * inv - operation.position.y
    });
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setSelectedOperationId(operation.id);
  };

  // Delete operation
  const deleteOperation = (id) => {
    setOperations(ops => {
      const updatedOps = ops.filter(op => op.id !== id);
      // Update connections for remaining operations
      return updatedOps.map((op, index) => ({
        ...op,
        connectedTo: index > 0 ? updatedOps[index - 1].id : null
      }));
    });
    if (selectedOperationId === id) {
      setSelectedOperationId(null);
    }
  };

  // Zoom handlers
  const zoomIn = () => setScale(s => Math.min(s + 0.1, 2));
  const zoomOut = () => setScale(s => Math.max(s - 0.1, 0.6));
  const zoomReset = () => setScale(1);

  // Handle wheel zoom
  useEffect(() => {
    const handleWheel = (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.1 : 0.1;
        setScale(s => Math.min(Math.max(s + delta, 0.6), 2));
      }
    };

    const canvas = canvasRef.current;
    if (canvas) {
      canvas.addEventListener('wheel', handleWheel, { passive: false });
      return () => canvas.removeEventListener('wheel', handleWheel);
    }
  }, []);

  // Connection path function
  const connectionPath = (from, to) => {
    const x1 = from.position.x;
    const y1 = from.position.y;
    const x2 = to.position.x;
    const y2 = to.position.y;
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const px = -dy / len;
    const py = dx / len;
    const o = 20;
    const cx = mx + px * o;
    const cy = my + py * o;
    
    return {
      d: `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`,
      labelX: mx + px * 14,
      labelY: my + py * 14
    };
  };

  // Render connections between nodes in sequence
  const renderConnections = () => {
    return operations.map((op, i) => {
      if (i === 0) return null; // Skip first node
      
      const prevOp = operations[i - 1];
      if (!prevOp) return null;
      
      const p = connectionPath(prevOp, op);
      
      return React.createElement(
        'g',
        { key: `${prevOp.id}-${op.id}` },
        [
          React.createElement('path', {
            d: p.d,
            fill: 'none',
            stroke: '#94a3b8',
            strokeWidth: '2',
            strokeLinecap: 'round'
          }),
          React.createElement('rect', {
            x: p.labelX - 44,
            y: p.labelY - 11,
            width: 88,
            height: 22,
            rx: 11,
            fill: '#fff',
            stroke: '#e2e8f0'
          }),
          React.createElement('text', {
            x: p.labelX,
            y: p.labelY + 5,
            fontSize: '12',
            textAnchor: 'middle',
            fill: '#0f172a'
          }, `Step ${i}`)
        ]
      );
    });
  };

  // Render operations with hexagon nodes
  const renderOperations = () => {
    return operations.map((op) => {
      const isHover = hoverTarget === op.id || (dragging && dragging.id === op.id && hoverTarget);
      const isSelected = selectedOperationId === op.id;
      const opType = operationTypes.find(ot => ot.id === op.type) || {};
      
      const polygon = React.createElement(
        'polygon', 
        { 
          points: hexPoints(HEX_SIZE, HEX_SIZE, HEX_SIZE), 
          fill: 'url(#grad)',
          stroke: isHover ? '#0284c7' : (isSelected ? '#0ea5e9' : '#e2e8f0'),
          strokeWidth: (isHover || isSelected) ? 3 : 1,
          style: { filter: 'drop-shadow(0 6px 12px rgba(15,23,42,.06))' }
        }
      );

      const defs = React.createElement(
        'defs',
        null,
        React.createElement(
          'linearGradient',
          { id: 'grad', x1: '0', x2: '1' },
          React.createElement('stop', { offset: '0%', stopColor: '#ffffff' }),
          React.createElement('stop', { offset: '100%', stopColor: '#f0f9ff' })
        )
      );

      const iconText = React.createElement(
        'text',
        { 
          x: HEX_SIZE, 
          y: HEX_SIZE + 4, 
          textAnchor: 'middle', 
          fontSize: '20', 
          fill: '#0f172a' 
        },
        opType.icon || '⚡'
      );

      const svg = React.createElement(
        'svg',
        { 
          width: HEX_SIZE * 2, 
          height: HEX_SIZE * 2, 
          onPointerDown: (ev) => startDrag(ev, op),
          onClick: () => setSelectedOperationId(op.id),
          style: { cursor: 'move' }
        },
        polygon,
        defs,
        iconText
      );

      const pill = React.createElement(
        'div',
        {
          ref: (el) => {
            if (!el) return;
            const w = el.offsetWidth;
            if (w && w !== op._pw) {
              updateOperation(op.id, { _pw: w });
            }
          },
          className: 'hj-pill',
          style: { 
            top: HEX_SIZE + PILL_MARGIN,
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)',
            whiteSpace: 'nowrap',
            background: '#fff',
            borderRadius: '8px',
            padding: '6px 10px',
            boxShadow: '0 1px 2px rgba(0,0,0,.06), 0 1px 1px rgba(0,0,0,.04)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            zIndex: 40,
            pointerEvents: 'auto'
          }
        },
        [
          React.createElement(
            'div', 
            { 
              key: 'text',
              className: 'hj-pill-text', 
              title: op.name,
              style: { 
                maxWidth: '260px',
                fontSize: '12px',
                color: '#374151',
                fontWeight: '600',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }
            }, 
            op.name
          ),
          React.createElement(
            'div', 
            { 
              key: 'actions',
              className: 'hj-pill-actions',
              style: {
                display: 'flex',
                gap: '4px'
              }
            },
            [
              React.createElement(
                'button',
                {
                  key: 'edit',
                  onClick: (e) => {
                    e.stopPropagation();
                    setSelectedOperationId(op.id);
                  },
                  style: {
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    padding: '2px 4px'
                  },
                  title: 'Edit'
                },
                '✎'
              ),
              React.createElement(
                'button',
                {
                  key: 'delete',
                  onClick: (e) => {
                    e.stopPropagation();
                    deleteOperation(op.id);
                  },
                  style: {
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    padding: '2px 4px'
                  },
                  title: 'Delete'
                },
                '🗑'
              )
            ]
          )
        ]
      );

      return React.createElement(
        'div',
        {
          key: op.id,
          className: `hj-node ${isSelected ? "selected" : ""}`,
          style: {
            position: 'absolute',
            left: op.position.x - HEX_SIZE,
            top: op.position.y - HEX_SIZE,
            userSelect: 'none',
            touchAction: 'none'
          }
        },
        svg,
        pill
      );
    });
  };

  // Auto adjust layout
  const autoAdjust = () => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      setOperations(prev => {
        const adjusted = resolveOverlaps(
          prev.map(op => ({ ...op, x: op.position.x, y: op.position.y })),
          rect.width / scale,
          rect.height / scale,
          160
        );
        return prev.map((op, i) => ({
          ...op,
          position: { x: adjusted[i].x, y: adjusted[i].y }
        }));
      });
    }
  };

  // Render parameter input field
  const renderParamField = (field) => {
    if (!field) return null;
    
    const isMissing = missingParams[field.name];
    const check = parameterChecks[field.name] || {};
    const value = currentParams[field.name] || '';
    
    // Handle non-select fields (text, number, etc.)
    if (field.type !== 'select' || !field.options) {
      return (
        <div key={field.name} className={`param-field ${isMissing ? 'missing' : ''}`}>
          <label>{field.label} {field.required && '*'}</label>
          <input
            type={field.type || 'text'}
            value={value}
            onChange={(e) => handleParamChange(field.name, e.target.value)}
            className={isMissing ? 'error' : ''}
            placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
          />
          {isMissing && <span className="error-message">This field is required</span>}
          {check.message && (
            <div style={{ 
              fontSize: '11px', 
              color: check.status === 'valid' ? '#10b981' : '#ef4444',
              marginTop: '4px'
            }}>
              {check.message}
            </div>
          )}
        </div>
      );
    }
    
    // Handle select fields
    return (
      <div key={field.name} className={`param-field ${isMissing ? 'missing' : ''}`}>
        <label>{field.label} {field.required && '*'}</label>
        <select
          value={value}
          onChange={(e) => handleParamChange(field.name, e.target.value)}
          className={isMissing ? 'error' : ''}
        >
          <option value="">Select {field.label}</option>
          {Array.isArray(field.options) && field.options.map(option => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {isMissing && <span className="error-message">This field is required</span>}
        {check.message && (
          <div style={{ 
            fontSize: '11px', 
            color: check.status === 'valid' ? '#10b981' : '#ef4444',
            marginTop: '4px'
          }}>
            {check.message}
          </div>
        )}
      </div>
    );
  };

  // Render operation parameters panel
  const renderParametersPanel = () => {
    const selectedOp = operations.find(op => op.id === selectedOperationId);
    
    if (!selectedOp) {
      return (
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          justifyContent: 'center',
          alignItems: 'center',
          height: '100%',
          color: '#6b7280',
          fontStyle: 'italic',
          textAlign: 'center',
          padding: '20px'
        }}>
          Select an operation to configure parameters
        </div>
      );
    }
    
    const template = dynamicOperationParams[selectedOp.type] || { fields: [] };
    const opType = operationTypes.find(ot => ot.id === selectedOp.type) || {};

    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '16px',
          paddingBottom: '12px',
          borderBottom: '1px solid #e5e7eb'
        }}>
          <div>
            <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: opType.color }}>{opType.icon}</span>
              {template.title || `${selectedOp.type} Operation`}
            </h4>
            <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#6b7280' }}>
              Configure the operation parameters
            </p>
          </div>
          <button 
            onClick={() => deleteOperation(selectedOp.id)}
            style={{
              padding: '6px 12px',
              background: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            Delete
          </button>
        </div>

        <div style={{ flex: 1, overflow: 'auto' }}>
          <div className="params-form">
            {Array.isArray(template.fields) && template.fields.length > 0 ? (
              template.fields.map((field, index) => (
                <React.Fragment key={field.name || `field-${index}`}>
                  {renderParamField(field)}
                </React.Fragment>
              ))
            ) : (
              <div style={{ 
                padding: '20px', 
                textAlign: 'center', 
                color: '#6b7280',
                fontStyle: 'italic'
              }}>
                No parameters to configure for this operation
              </div>
            )}
          </div>

          <div style={{ marginTop: '16px' }}>
            <button 
              onClick={validateParameters}
              style={{
                padding: '8px 16px',
                background: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '12px',
                width: '100%'
              }}
            >
              Validate Parameters
            </button>
          </div>

          {selectedOp.code && !selectedOp.code.startsWith('# Configure') && (
            <div style={{ 
              marginTop: '16px',
              padding: '12px',
              background: '#f0f9ff',
              borderRadius: '6px',
              border: '1px solid #e0f2fe'
            }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: '8px'
              }}>
                <strong style={{ fontSize: '12px', color: '#0369a1' }}>Operation Code</strong>
                <button 
                  onClick={() => navigator.clipboard.writeText(selectedOp.code)}
                  style={{
                    padding: '2px 6px',
                    background: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '10px'
                  }}
                >
                  Copy
                </button>
              </div>
              <pre style={{ 
                margin: 0,
                fontSize: '11px',
                color: '#1e40af',
                whiteSpace: 'pre-wrap',
                lineHeight: '1.4'
              }}>
                {selectedOp.code}
              </pre>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Render parameter validation panel
  const renderParameterValidationPanel = () => {
    const selectedOp = operations.find(op => op.id === selectedOperationId);
    const template = selectedOp ? (dynamicOperationParams[selectedOp.type] || { fields: [] }) : { fields: [] };
    const hasValidations = Object.keys(parameterChecks).length > 0;
    const validCount = Object.values(parameterChecks).filter(check => check && check.status === 'valid').length;
    const totalChecks = Math.max(Object.keys(parameterChecks).length, 1);

    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <h4 style={{ 
          margin: '0 0 16px 0',
          paddingBottom: '8px',
          borderBottom: '1px solid #e5e7eb',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span>Parameter Validation</span>
          {totalChecks > 0 && (
            <span style={{
              fontSize: '12px',
              background: validCount === totalChecks ? '#10b981' : '#6b7280',
              color: 'white',
              padding: '2px 8px',
              borderRadius: '12px'
            }}>
              {validCount}/{totalChecks} Valid
            </span>
          )}
        </h4>

        <div style={{ flex: 1, overflow: 'auto' }}>
          {!selectedOp ? (
            <div style={{ 
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              padding: '20px', 
              textAlign: 'center', 
              color: '#6b7280',
              fontStyle: 'italic'
            }}>
              <div style={{ marginBottom: '8px' }}>No operation selected</div>
              <div>Select an operation to see parameter validation</div>
            </div>
          ) : template.fields.length === 0 ? (
            <div style={{ 
              padding: '20px', 
              textAlign: 'center', 
              color: '#6b7280',
              fontStyle: 'italic'
            }}>
              No parameters to validate for this operation
            </div>
          ) : !hasValidations ? (
            <div style={{ 
              padding: '20px', 
              textAlign: 'center', 
              color: '#6b7280',
              fontStyle: 'italic'
            }}>
              Click "Validate Parameters" to check parameter validity
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {Array.isArray(template.fields) && template.fields.map(field => {
                const check = parameterChecks[field.name] || {};
                const value = currentParams[field.name] || 'Not set';
                
                return (
                  <div 
                    key={field.name}
                    style={{
                      padding: '12px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      background: check.status === 'valid' ? '#f0fdf4' : 
                                 check.status === 'invalid' ? '#fef2f2' : '#f8fafc'
                    }}
                  >
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      marginBottom: '8px'
                    }}>
                      <strong style={{ fontSize: '12px' }}>{field.label}</strong>
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: '12px',
                        fontSize: '10px',
                        background: check.status === 'valid' ? '#10b981' : 
                                   check.status === 'invalid' ? '#ef4444' : '#6b7280',
                        color: 'white'
                      }}>
                        {check.status === 'valid' ? 'Valid' : 
                         check.status === 'invalid' ? 'Invalid' : 'Not Checked'}
                      </span>
                    </div>
                    
                    <div style={{ fontSize: '11px', color: '#6b7280', marginBottom: '8px' }}>
                      Value: <strong>{value}</strong>
                    </div>
                    
                    {check.message && (
                      <div style={{ 
                        fontSize: '11px', 
                        color: check.status === 'valid' ? '#10b981' : '#ef4444',
                        fontStyle: 'italic'
                      }}>
                        {check.message}
                      </div>
                    )}
                    
                    <div style={{ marginTop: '8px', display: 'flex', gap: '8px' }}>
                      <label style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <input
                          type="checkbox"
                          checked={check.checked || false}
                          onChange={(e) => handleParameterCheckChange(field.name, 'checked', e.target.checked)}
                          style={{ width: '14px', height: '14px' }}
                        />
                        Verified
                      </label>
                      
                      <input
                        type="text"
                        placeholder="Add comment..."
                        value={check.comment || ''}
                        onChange={(e) => handleParameterCheckChange(field.name, 'comment', e.target.value)}
                        style={{
                          flex: 1,
                          padding: '4px 8px',
                          border: '1px solid #e5e7eb',
                          borderRadius: '4px',
                          fontSize: '11px'
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {totalChecks > 0 && (
          <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #e5e7eb' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
              <span>Validation Summary:</span>
              <span style={{ 
                color: validCount === totalChecks ? '#10b981' : '#ef4444',
                fontWeight: 'bold'
              }}>
                {validCount} / {totalChecks} Valid
              </span>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Render data preview panel with before/after tabs
  const renderDataPreviewPanel = () => {
    const currentData = previewTab === 'before' ? dataPreview.before : dataPreview.after;
    
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <h4 style={{ 
          margin: '0 0 16px 0',
          paddingBottom: '8px',
          borderBottom: '1px solid #e5e7eb'
        }}>
          Data Preview
        </h4>
        
        <div className="preview-tabs" style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
          <button 
            className={previewTab === 'before' ? 'active' : ''}
            onClick={() => setPreviewTab('before')}
            style={{
              padding: '8px 16px',
              border: '1px solid #e5e7eb',
              borderRadius: '6px',
              background: previewTab === 'before' ? '#3b82f6' : 'white',
              color: previewTab === 'before' ? 'white' : '#374151',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            Before
          </button>
          <button 
            className={previewTab === 'after' ? 'active' : ''}
            onClick={() => setPreviewTab('after')}
            style={{
              padding: '8px 16px',
              border: '1px solid #e5e7eb',
              borderRadius: '6px',
              background: previewTab === 'after' ? '#3b82f6' : 'white',
              color: previewTab === 'after' ? 'white' : '#374151',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            After
          </button>
        </div>

        <div style={{ flex: 1, overflow: 'auto' }}>
          {currentData.length > 0 ? (
            <div className="preview-table">
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f9fafb' }}>
                    {dataPreview.columns.map(col => (
                      <th key={col} style={{ 
                        padding: '8px 12px', 
                        textAlign: 'left',
                        borderBottom: '1px solid #e5e7eb',
                        fontSize: '12px',
                        fontWeight: 600,
                        color: '#4b5563'
                      }}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {currentData.map((row, i) => (
                    <tr key={i} style={{ 
                      borderBottom: i < currentData.length - 1 ? '1px solid #f3f4f6' : 'none' 
                    }}>
                      {dataPreview.columns.map(col => (
                        <td 
                          key={`${i}-${col}`}
                          style={{ 
                            padding: '8px 12px',
                            fontSize: '12px',
                            color: '#1f2937'
                          }}
                        >
                          {row[col] !== undefined ? String(row[col]) : 'null'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="no-data" style={{ 
              padding: '24px', 
              textAlign: 'center', 
              color: '#6b7280',
              fontStyle: 'italic'
            }}>
              No data available
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="dc-root" style={{ 
      padding: '24px', 
      background: 'linear-gradient(180deg,#f7fbff,#ffffff)', 
      minHeight: '100vh',
      height: '100vh',
      overflow: 'hidden'
    }}>
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        style={{ display: 'none' }} 
        accept=".csv"
      />
      {/* Header */}
      <div className="dc-header" style={{ 
        width: '100%', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        padding: '0 8px',
        position: 'relative',
        zIndex: 1000,
        marginBottom: '16px',
        flexShrink: 0
      }}>
        <h3 style={{ margin: 0, color: '#1f2937', fontWeight: '600' }}>Data Clean Pipeline</h3>
        <div className="dc-actions" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <div className="dc-header-actions" style={{ position: 'relative' }}>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setShowOperationsDropdown(!showOperationsDropdown);
              }}
              className="operations-button"
              style={{ 
                position: 'relative', 
                padding: '6px 12px', 
                border: '1px solid #7dd3fc', 
                borderRadius: '8px', 
                background: showOperationsDropdown ? '#bae6fd' : '#e0f2fe', 
                color: '#0369a1',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontWeight: '500',
                transition: 'all 0.2s ease',
                ':hover': {
                  background: '#bae6fd',
                  borderColor: '#38bdf8'
                }
              }}
            >
              Operations
              <span style={{ fontSize: '0.8em' }}>▼</span>
            </button>
            
            {showOperationsDropdown && (
              <div 
                className="operations-dropdown"
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 4px)',
                  left: 0,
                  background: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
                  zIndex: 9999,
                  minWidth: '220px',
                  maxHeight: '400px',
                  overflowY: 'auto',
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {operationTypes.map((op) => (
                  <div
                    key={op.id}
                    className="operation-item"
                    style={{
                      padding: '10px 16px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      borderBottom: '1px solid #f3f4f6',
                      transition: 'all 0.15s ease',
                      background: 'white',
                      color: '#1f2937',
                      fontSize: '14px',
                      whiteSpace: 'nowrap'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#f8fafc';
                      e.currentTarget.style.color = '#3b82f6';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'white';
                      e.currentTarget.style.color = '#1f2937';
                    }}
                    onClick={() => {
                      addOperation(op.id);
                      setShowOperationsDropdown(false);
                    }}
                  >
                    <span className="op-icon" style={{ 
                      color: op.color,
                      fontSize: '1.1em',
                      width: '24px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>{op.icon}</span>
                    {op.name}
                  </div>
                ))}
              </div>
            )}
          </div>
          <button 
            onClick={() => fileInputRef.current && fileInputRef.current.click()}
            style={{ 
              padding: '6px 12px', 
              border: '1px solid #3b82f6', 
              borderRadius: '8px', 
              background: '#3b82f6', 
              color: 'white', 
              cursor: 'pointer' 
            }}
          >
            Add Data Source
          </button>
          <div className="zoom-controls" style={{ display: 'flex', gap: '4px' }}>
            <button onClick={zoomOut} style={{ padding: '6px 12px', border: '1px solid #e5e7eb', borderRadius: '8px', background: '#fff', cursor: 'pointer' }}>−</button>
            <button onClick={zoomReset} style={{ padding: '6px 12px', border: '1px solid #e5e7eb', borderRadius: '8px', background: '#fff', cursor: 'pointer' }}>100%</button>
            <button onClick={zoomIn} style={{ padding: '6px 12px', border: '1px solid #e5e7eb', borderRadius: '8px', background: '#fff', cursor: 'pointer' }}>+</button>
          </div>
          <button 
            onClick={autoAdjust} 
            style={{ 
              padding: '6px 12px', 
              border: '1px solid #e5e7eb', 
              borderRadius: '8px', 
              background: '#fff', 
              cursor: 'pointer' 
            }}
          >
            Auto Adjust
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '1fr 400px', 
        gap: '16px', 
        height: 'calc(100vh - 120px)',
        overflow: 'hidden',
        gridTemplateRows: '1fr',
        position: 'relative'
      }}>
        {/* Left Column - Canvas and Code */}
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '16px',
          height: '100%',
          overflow: 'hidden'
        }}>
          {/* Canvas */}
          <div style={{ 
            flex: '0 0 45%',
            minHeight: '300px',
            background: 'white',
            borderRadius: '12px',
            border: '1px solid #e5e7eb',
            overflow: 'hidden'
          }}>
            <div 
              className="hj-canvas"
              ref={canvasRef}
              style={{
                width: '100%',
                height: '100%',
                position: 'relative',
                overflow: 'hidden'
              }}
              onClick={(e) => {
              // Only deselect if clicking directly on the canvas background
              if (e.target === e.currentTarget) {
                setSelectedOperationId(null);
              }
            }}
            >
              <div 
                ref={zoomWrapRef}
                style={{
                  transform: `scale(${scale})`,
                  transformOrigin: 'top left',
                  width: `${100 / scale}%`,
                  height: `${100 / scale}%`,
                  position: 'relative'
                }}
              >
                <svg className="hj-svg" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
                  {renderConnections()}
                </svg>
                {renderOperations()}
              </div>
            </div>
          </div>
          
          {/* Generated Code Panel */}
          <div style={{
            flex: '1',
            minHeight: '300px',
            background: 'white',
            borderRadius: '12px',
            border: '1px solid #e5e7eb',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}>
            <div style={{
              padding: '12px 16px',
              borderBottom: '1px solid #e5e7eb',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: '#f9fafb',
              flexShrink: 0
            }}>
              <h4 style={{ margin: 0, fontSize: '14px', color: '#1f2937' }}>Generated Code</h4>
              <div className="code-tabs" style={{ display: 'flex', gap: '8px' }}>
                {['python', 'pyspark', 'jupyter'].map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setCodeLanguage(lang)}
                    style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      border: '1px solid #e5e7eb',
                      background: codeLanguage === lang ? '#3b82f6' : 'white',
                      color: codeLanguage === lang ? 'white' : '#1f2937',
                      cursor: 'pointer',
                      fontSize: '12px',
                      textTransform: 'capitalize'
                    }}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Scrollable Code Content */}
            <div style={{
              flex: 1,
              overflow: 'auto',
              padding: '16px',
              background: '#f8fafc'
            }}>
              <pre style={{
                margin: 0,
                padding: '16px',
                fontSize: '13px',
                lineHeight: 1.5,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
                background: 'white',
                borderRadius: '8px',
                border: '1px solid #e5e7eb',
                minHeight: '100%',
                boxSizing: 'border-box'
              }}>
                {generatePipelineCode(operations, codeLanguage)}
              </pre>
            </div>
          </div>
        </div>

        {/* Right Column - Parameters, Validation, and Preview */}
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '16px',
          height: '100%',
          overflow: 'hidden auto',
          paddingRight: '4px'
        }}>
          {/* Parameters Panel */}
          <div style={{
            flex: '0 0 auto',
            minHeight: '200px',
            maxHeight: '300px',
            background: 'white',
            borderRadius: '12px',
            border: '1px solid #e5e7eb',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'auto',
            padding: '16px'
          }}>
            {renderParametersPanel()}
          </div>

          {/* Parameter Validation Panel */}
          <div style={{
            flex: '0 0 auto',
            minHeight: '200px',
            maxHeight: '300px',
            background: 'white',
            borderRadius: '12px',
            border: '1px solid #e5e7eb',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'auto',
            padding: '16px'
          }}>
            {renderParameterValidationPanel()}
          </div>

          {/* Data Preview Panel */}
          <div style={{
            flex: '1',
            minHeight: '300px',
            background: 'white',
            borderRadius: '12px',
            border: '1px solid #e5e7eb',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            padding: '16px'
          }}>
            {renderDataPreviewPanel()}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DataClean;