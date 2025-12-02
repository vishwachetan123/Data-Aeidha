// src/utils/codeGenerator.js

/**
 * Generate Python (Pandas) code for the data cleaning operations
 */
export const generatePythonCode = (source, operations) => {
  let code = `# Data Cleaning Pipeline\n`;
  code += `# Generated on ${new Date().toLocaleDateString()}\n\n`;
  
  // Import statements
  code += `import pandas as pd\n`;
  code += `import numpy as np\n\n`;
  
  // Load data
  if (source) {
    if (source.type === 'file') {
      const fileExt = source.name.split('.').pop().toLowerCase();
      if (fileExt === 'csv') {
        code += `# Load data from CSV file\n`;
        code += `df = pd.read_csv('${source.name}')\n\n`;
      } else if (fileExt === 'xlsx' || fileExt === 'xls') {
        code += `# Load data from Excel file\n`;
        code += `df = pd.read_excel('${source.name}')\n\n`;
      } else if (fileExt === 'parquet') {
        code += `# Load data from Parquet file\n`;
        code += `df = pd.read_parquet('${source.name}')\n\n`;
      } else {
        code += `# Unsupported file format: ${fileExt}\n`;
        code += `# Please convert your file to CSV, Excel, or Parquet format\n`;
        code += `df = pd.DataFrame()\n\n`;
      }
    } else if (source.type === 'sample') {
      code += `# Load sample data\n`;
      code += `df = pd.DataFrame(${JSON.stringify(source.sampleData, null, 2)})\n\n`;
    } else {
      code += `# Unsupported data source type: ${source.type}\n`;
      code += `df = pd.DataFrame()\n\n`;
    }
  } else {
    code += `# No data source selected\n`;
    code += `df = pd.DataFrame()\n\n`;
  }
  
  // Apply operations
  if (operations && operations.length > 0) {
    code += `# Data Cleaning Operations\n`;
    
    operations.forEach((op, index) => {
      code += `\n# Operation ${index + 1}: ${op.name || 'Unnamed Operation'}\n`;
      if (op.description) {
        code += `# ${op.description}\n`;
      }
      
      switch (op.type) {
        case 'filter':
          if (op.parameters.column && op.parameters.operator && op.parameters.value) {
            let filterValue = op.parameters.value;
            // Handle string values
            if (typeof filterValue === 'string' && !isNaN(filterValue) && filterValue.trim() !== '') {
              // If it's a numeric string, don't add quotes
              filterValue = filterValue.trim();
            } else if (typeof filterValue === 'string') {
              // Escape single quotes in the value
              filterValue = `'${filterValue.replace(/'/g, "\\'")}'`;
            }
            
            if (op.parameters.operator === 'contains') {
              code += `df = df[df['${op.parameters.column}'].str.contains(${filterValue}, na=False)]\n`;
            } else if (op.parameters.operator === 'startsWith') {
              code += `df = df[df['${op.parameters.column}'].str.startswith(${filterValue}, na=False)]\n`;
            } else if (op.parameters.operator === 'endsWith') {
              code += `df = df[df['${op.parameters.column}'].str.endswith(${filterValue}, na=False)]\n`;
            } else {
              code += `df = df[df['${op.parameters.column}'] ${op.parameters.operator} ${filterValue}]\n`;
            }
            code += `df = df.reset_index(drop=True)\n`;
          }
          break;
          
        case 'transform':
          if (op.parameters.column && op.parameters.operation) {
            const col = op.parameters.column;
            const newCol = op.parameters.newColumnName || col;
            
            switch (op.parameters.operation) {
              case 'uppercase':
                code += `df['${newCol}'] = df['${col}'].str.upper()\n`;
                break;
              case 'lowercase':
                code += `df['${newCol}'] = df['${col}'].str.lower()\n`;
                break;
              case 'trim':
                code += `df['${newCol}'] = df['${col}'].str.strip()\n`;
                break;
              case 'round':
                code += `df['${newCol}'] = df['${col}'].round()\n`;
                break;
              case 'abs':
                code += `df['${newCol}'] = df['${col}'].abs()\n`;
                break;
              case 'sqrt':
                code += `df['${newCol}'] = np.sqrt(df['${col}'])\n`;
                break;
              default:
                code += `# Unsupported transform operation: ${op.parameters.operation}\n`;
            }
          }
          break;
          
        case 'aggregate':
          if (op.parameters.groupBy && op.parameters.groupBy.length > 0) {
            const groupBy = op.parameters.groupBy.map(g => `'${g}'`).join(', ');
            code += `# Group by: ${groupBy}\n`;
            
            // Simple aggregation - in a real app, this would be more configurable
            code += `df_agg = df.groupby([${groupBy}]).agg({\n`;
            const numericCols = source.sampleData && source.sampleData[0] ? 
              Object.entries(source.sampleData[0])
                .filter(([_, v]) => typeof v === 'number')
                .map(([k, _]) => k) : [];
            
            if (numericCols.length > 0) {
              numericCols.forEach((col, i) => {
                code += `    '${col}': ['sum', 'mean', 'min', 'max']${i < numericCols.length - 1 ? ',' : ''}\n`;
              });
            } else {
              code += `    # No numeric columns found for aggregation\n`;
            }
            
            code += `})\n`;
            code += `# Flatten multi-index columns\n`;
            code += `df_agg.columns = ['_'.join(col).strip() for col in df_agg.columns.values]\n`;
            code += `df_agg = df_agg.reset_index()\n`;
            code += `df = df_agg\n`;
          }
          break;
          
        case 'sort':
          if (op.parameters.columns && op.parameters.columns.length > 0) {
            const sortCols = op.parameters.columns
              .map(col => `'${col.column}'` + (col.desc ? ': False' : ''))
              .join(', ');
            code += `df = df.sort_values(by=[${sortCols}], ascending=True)\n`;
            code += `df = df.reset_index(drop=True)\n`;
          }
          break;
          
        case 'join':
          if (op.parameters.rightTable && op.parameters.on) {
            code += `# Join with ${op.parameters.rightTable} on ${op.parameters.on}\n`;
            code += `# Note: You'll need to load the right table first\n`;
            code += `# right_df = pd.read_...\n`;
            code += `# df = df.merge(right_df, on='${op.parameters.on}', how='${op.parameters.how || 'inner'}')\n`;
          }
          break;
          
        default:
          code += `# Unsupported operation type: ${op.type}\n`;
      }
    });
  } else {
    code += `# No operations defined\n`;
  }
  
  // Add a final display of the resulting DataFrame
  code += `\n# Display the resulting DataFrame\n`;
  code += `print(f\"Final DataFrame shape: {df.shape}\")\n`;
  code += `df.head()\n`;
  
  return code;
};

/**
 * Generate PySpark code for the data cleaning operations
 */
export const generatePySparkCode = (source, operations) => {
  let code = `# PySpark Data Cleaning Pipeline\n`;
  code += `# Generated on ${new Date().toLocaleDateString()}\n\n`;
  
  // Import statements
  code += `from pyspark.sql import SparkSession\n`;
  code += `from pyspark.sql import functions as F\n`;
  code += `from pyspark.sql.types import *\n\n`;
  
  // Initialize Spark session
  code += `# Initialize Spark session\n`;
  code += `spark = SparkSession.builder \\\n`;
  code += `    .appName("DataCleaning") \\\n`;
  code += `    .getOrCreate()\n\n`;
  
  // Load data
  if (source) {
    if (source.type === 'file') {
      const fileExt = source.name.split('.').pop().toLowerCase();
      code += `# Load data from ${fileExt.toUpperCase()} file\n`;
      
      if (fileExt === 'csv') {
        code += `df = spark.read \\\n`;
        code += `    .option(\"header\", \"true\") \\\n`;
        code += `    .option(\"inferSchema\", \"true\") \\\n`;
        code += `    .csv(\"${source.name}\")\n\n`;
      } else if (fileExt === 'parquet') {
        code += `df = spark.read.parquet(\"${source.name}\")\n\n`;
      } else {
        code += `# Unsupported file format: ${fileExt}\n`;
        code += `# Please convert your file to CSV or Parquet format for PySpark\n`;
        code += `df = spark.createDataFrame([], StructType([]))\n\n`;
      }
    } else if (source.type === 'sample') {
      code += `# Create DataFrame from sample data\n`;
      code += `from pyspark.sql import Row\n`;
      code += `data = ${JSON.stringify(source.sampleData, null, 2)}\n`;
      code += `df = spark.createDataFrame([Row(**item) for item in data])\n\n`;
    } else {
      code += `# Unsupported data source type: ${source.type}\n`;
      code += `df = spark.createDataFrame([], StructType([]))\n\n`;
    }
  } else {
    code += `# No data source selected\n`;
    code += `df = spark.createDataFrame([], StructType([]))\n\n`;
  }
  
  // Apply operations
  if (operations && operations.length > 0) {
    code += `# Data Cleaning Operations\n`;
    
    operations.forEach((op, index) => {
      code += `\n# Operation ${index + 1}: ${op.name || 'Unnamed Operation'}\n`;
      if (op.description) {
        code += `# ${op.description}\n`;
      }
      
      switch (op.type) {
        case 'filter':
          if (op.parameters.column && op.parameters.operator && op.parameters.value) {
            let filterValue = op.parameters.value;
            // Handle string values
            if (typeof filterValue === 'string' && !isNaN(filterValue) && filterValue.trim() !== '') {
              // If it's a numeric string, convert to number
              if (filterValue.includes('.')) {
                filterValue = parseFloat(filterValue);
              } else {
                filterValue = parseInt(filterValue, 10);
              }
            }
            
            if (op.parameters.operator === 'contains') {
              code += `df = df.filter(F.col('${op.parameters.column}').contains('${op.parameters.value}'))\n`;
            } else if (op.parameters.operator === 'startsWith') {
              code += `df = df.filter(F.col('${op.parameters.column}').startswith('${op.parameters.value}'))\n`;
            } else if (op.parameters.operator === 'endsWith') {
              code += `df = df.filter(F.col('${op.parameters.column}').endswith('${op.parameters.value}'))\n`;
            } else {
              code += `df = df.filter(F.col('${op.parameters.column}') ${op.parameters.operator} ${JSON.stringify(filterValue)})\n`;
            }
          }
          break;
          
        case 'transform':
          if (op.parameters.column && op.parameters.operation) {
            const col = op.parameters.column;
            const newCol = op.parameters.newColumnName || col;
            
            code += `# Transform column: ${col} -> ${newCol}\n`;
            switch (op.parameters.operation) {
              case 'uppercase':
                code += `df = df.withColumn('${newCol}', F.upper(F.col('${col}')))\n`;
                break;
              case 'lowercase':
                code += `df = df.withColumn('${newCol}', F.lower(F.col('${col}')))\n`;
                break;
              case 'trim':
                code += `df = df.withColumn('${newCol}', F.trim(F.col('${col}')))\n`;
                break;
              case 'round':
                code += `df = df.withColumn('${newCol}', F.round(F.col('${col}')))\n`;
                break;
              case 'abs':
                code += `df = df.withColumn('${newCol}', F.abs(F.col('${col}')))\n`;
                break;
              case 'sqrt':
                code += `df = df.withColumn('${newCol}', F.sqrt(F.col('${col}')))\n`;
                break;
              default:
                code += `# Unsupported transform operation: ${op.parameters.operation}\n`;
            }
          }
          break;
          
        case 'aggregate':
          if (op.parameters.groupBy && op.parameters.groupBy.length > 0) {
            const groupBy = op.parameters.groupBy.map(g => `'${g}'`).join(', ');
            code += `# Group by: ${groupBy}\n`;
            
            // Simple aggregation - in a real app, this would be more configurable
            code += `from pyspark.sql import functions as F\n`;
            code += `agg_exprs = []\n`;
            
            // Get numeric columns for aggregation
            if (source.sampleData && source.sampleData[0]) {
              const numericCols = Object.entries(source.sampleData[0])
                .filter(([_, v]) => typeof v === 'number')
                .map(([k, _]) => k);
              
              if (numericCols.length > 0) {
                numericCols.forEach(col => {
                  code += `agg_exprs.extend([\n`;
                  code += `    F.sum('${col}').alias('${col}_sum'),\n`;
                  code += `    F.avg('${col}').alias('${col}_avg'),\n`;
                  code += `    F.min('${col}').alias('${col}_min'),\n`;
                  code += `    F.max('${col}').alias('${col}_max')\n`;
                  code += `])\n\n`;
                });
              }
            }
            
            code += `if agg_exprs:\n`;
            code += `    df = df.groupBy([${groupBy}]).agg(*agg_exprs)\n`;
            code += `else:\n`;
            code += `    df = df.groupBy([${groupBy}]).count()\n`;
          }
          break;
          
        case 'sort':
          if (op.parameters.columns && op.parameters.columns.length > 0) {
            const sortCols = op.parameters.columns
              .map(col => `F.${col.desc ? 'desc' : 'asc'}('${col.column}')`)
              .join(', ');
            code += `df = df.orderBy(${sortCols})\n`;
          }
          break;
          
        case 'join':
          if (op.parameters.rightTable && op.parameters.on) {
            code += `# Join with ${op.parameters.rightTable} on ${op.parameters.on}\n`;
            code += `# Note: You'll need to load the right table first\n`;
            code += `# right_df = spark.read...\n`;
            code += `# df = df.join(right_df, on='${op.parameters.on}', how='${op.parameters.how || 'inner'}')\n`;
          }
          break;
          
        default:
          code += `# Unsupported operation type: ${op.type}\n`;
      }
    });
  } else {
    code += `# No operations defined\n`;
  }
  
  // Add a final display of the resulting DataFrame
  code += `\n# Display the resulting DataFrame\n`;
  code += `print(f\"Final DataFrame count: {df.count()}\")\n`;
  code += `df.show(5, truncate=False)\n`;
  
  return code;
};

/**
 * Generate a Jupyter Notebook with the data cleaning operations
 */
export const generateJupyterNotebook = (source, operations) => {
  // Generate the Python code first
  const pythonCode = generatePythonCode(source, operations);
  
  // Split the code into cells
  const cells = [];
  let currentCell = { cell_type: 'markdown', source: [] };
  
  // Add a title cell
  currentCell.source.push('# Data Cleaning Pipeline\\n');
  currentCell.source.push(`*Generated on ${new Date().toLocaleDateString()}*\\n\\n`);
  currentCell.source.push('This notebook contains the data cleaning pipeline for your dataset.');
  cells.push(JSON.parse(JSON.stringify(currentCell)));
  
  // Reset current cell
  currentCell = { cell_type: 'code', source: [], metadata: { collapsed: false } };
  
  // Process the Python code line by line
  const lines = pythonCode.split('\\n');
  let inCommentBlock = false;
  
  for (const line of lines) {
    // Check for section comments that should be markdown
    if (line.startsWith('# ') && line.length > 2 && line[2] !== ' ') {
      // If we have code in the current cell, add it before starting a new markdown cell
      if (currentCell.source.length > 0 && currentCell.cell_type === 'code') {
        cells.push(JSON.parse(JSON.stringify(currentCell)));
        currentCell = { cell_type: 'markdown', source: [] };
      }
      
      // Add the line as markdown (without the leading #)
      currentCell.source.push(line.substring(2) + '\\n');
      inCommentBlock = true;
    } 
    // Check for continuation of markdown block
    else if (inCommentBlock && (line.startsWith('#') || line.trim() === '')) {
      if (line.startsWith('#')) {
        currentCell.source.push(line.substring(1).trim() ? line.substring(1) + '\\n' : '\\n');
      } else {
        currentCell.source.push('\\n');
      }
    } 
    // Handle code blocks
    else {
      // If we were in a markdown block, add it to cells and start a new code cell
      if (currentCell.cell_type === 'markdown' && currentCell.source.length > 0) {
        cells.push(JSON.parse(JSON.stringify(currentCell)));
        currentCell = { cell_type: 'code', source: [], metadata: { collapsed: false } };
      }
      inCommentBlock = false;
      
      // Add the line to the current code cell
      currentCell.source.push(line + '\\n');
    }
  }
  
  // Add the last cell if it's not empty
  if (currentCell.source.length > 0) {
    cells.push(currentCell);
  }
  
  // Create the notebook structure
  const notebook = {
    cells: cells.map(cell => ({
      cell_type: cell.cell_type,
      metadata: cell.metadata || {},
      source: cell.cell_type === 'code' ? cell.source.join('') : cell.source,
      ...(cell.cell_type === 'code' ? { outputs: [], execution_count: null } : {})
    })),
    metadata: {
      kernelspec: {
        display_name: 'Python 3',
        language: 'python',
        name: 'python3'
      },
      language_info: {
        codemirror_mode: {
          name: 'ipython',
          version: 3
        },
        file_extension: '.py',
        mimetype: 'text/x-python',
        name: 'python',
        nbconvert_exporter: 'python',
        pygments_lexer: 'ipython3',
        version: '3.8.0'
      }
    },
    nbformat: 4,
    nbformat_minor: 4
  };
  
  return JSON.stringify(notebook, null, 2);
};

// Helper function to get the appropriate code generator based on language
export const getCodeGenerator = (language) => {
  switch (language) {
    case 'python':
      return generatePythonCode;
    case 'pyspark':
      return generatePySparkCode;
    case 'jupyter':
      return generateJupyterNotebook;
    default:
      return generatePythonCode;
  }
};