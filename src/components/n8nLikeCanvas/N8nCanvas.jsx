import React, { useState, useRef, useEffect, useCallback } from 'react';
import './N8nCanvas.css';

// Constants
const HEX_SIZE = 56;
const PILL_HEIGHT = 36;
const PILL_MARGIN = 18;

// Layout constants
const NODE_SPACING_X = 180;
const NODE_SPACING_Y = 120;
const ROW_CAPACITY = 5;
const ROW_START_X = 120;
const ROW_START_Y = 100;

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
      { name: 'transformation', label: 'Transformation', type: 'select', options: ['uppercase', 'lowercase', 'trim', 'titlecase', 'round', 'abs', 'sqrt'], required: true },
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
      transformation: 'uppercase',
      column: Object.keys(DEFAULT_DATASET[0])[0],
      newColumn: ''
    }
  },
  sort: {
    title: 'Sort Data',
    fields: [
      {
        name: 'columns',
        label: 'Columns',
        type: 'multiselect',
        options: DEFAULT_DATASET.length > 0 ? Object.keys(DEFAULT_DATASET[0]) : [],
        required: true
      },
      { name: 'ascending', label: 'Order', type: 'select', options: ['true', 'false'], required: true },
    ],
    defaultParams: {
      columns: [Object.keys(DEFAULT_DATASET[0])[0]],
      ascending: 'true'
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
  },
  handle_missing: {
    title: 'Handle Missing Data',
    fields: [
      {
        name: 'column',
        label: 'Column',
        type: 'select',
        options: DEFAULT_DATASET.length > 0 ? Object.keys(DEFAULT_DATASET[0]) : [],
        required: false
      },
      {
        name: 'method',
        label: 'Method',
        type: 'select',
        options: ['drop', 'mean', 'median', 'mode', 'ffill', 'bfill', 'custom'],
        required: true
      },
      {
        name: 'customValue',
        label: 'Custom Value',
        type: 'text',
        required: false,
        showIf: (params) => params.method === 'custom'
      }
    ],
    defaultParams: {
      column: '',
      method: 'mean',
      customValue: ''
    }
  },
  convert_types: {
    title: 'Convert Data Types',
    fields: [
      {
        name: 'column',
        label: 'Column',
        type: 'select',
        options: DEFAULT_DATASET.length > 0 ? Object.keys(DEFAULT_DATASET[0]) : [],
        required: true
      },
      {
        name: 'targetType',
        label: 'Convert To',
        type: 'select',
        options: ['string', 'number', 'integer', 'float', 'boolean', 'date'],
        required: true
      },
      {
        name: 'dateFormat',
        label: 'Date Format',
        type: 'text',
        required: false,
        placeholder: 'e.g., YYYY-MM-DD',
        showIf: (params) => params.targetType === 'date'
      }
    ],
    defaultParams: {
      column: Object.keys(DEFAULT_DATASET[0])[0],
      targetType: 'string',
      dateFormat: 'YYYY-MM-DD'
    }
  },
  remove_duplicates: {
    title: 'Remove Duplicates',
    fields: [
      {
        name: 'subset',
        label: 'Columns to Check',
        type: 'multiselect',
        options: DEFAULT_DATASET.length > 0 ? Object.keys(DEFAULT_DATASET[0]) : [],
        required: false,
        placeholder: 'Leave empty to check all columns'
      },
      {
        name: 'keep',
        label: 'Keep',
        type: 'select',
        options: [
          { value: 'first', label: 'First occurrence' },
          { value: 'last', label: 'Last occurrence' },
          { value: false, label: 'Remove all duplicates' }
        ],
        required: true
      }
    ],
    defaultParams: {
      subset: [],
      keep: 'first'
    }
  },
  handle_outliers: {
    title: 'Handle Outliers',
    fields: [
      {
        name: 'column',
        label: 'Column',
        type: 'select',
        options: DEFAULT_DATASET.length > 0 ? Object.keys(DEFAULT_DATASET[0]) : [],
        required: true
      },
      {
        name: 'method',
        label: 'Method',
        type: 'select',
        options: ['clip', 'remove', 'impute'],
        required: true
      },
      {
        name: 'threshold',
        label: 'Threshold (IQR multiplier)',
        type: 'number',
        required: true,
        min: 0,
        step: 0.1,
        defaultValue: 1.5
      }
    ],
    defaultParams: {
      column: Object.keys(DEFAULT_DATASET[0])[0],
      method: 'clip',
      threshold: 1.5
    }
  },
  clean_text: {
    title: 'Clean Text Data',
    fields: [
      {
        name: 'column',
        label: 'Column',
        type: 'select',
        options: DEFAULT_DATASET.length > 0 ? Object.keys(DEFAULT_DATASET[0]) : [],
        required: true
      },
      {
        name: 'operations',
        label: 'Operations',
        type: 'multiselect',
        options: [
          { value: 'lowercase', label: 'Convert to lowercase' },
          { value: 'uppercase', label: 'Convert to uppercase' },
          { value: 'trim', label: 'Trim whitespace' },
          { value: 'remove_special', label: 'Remove special chars' },
          { value: 'remove_numbers', label: 'Remove numbers' },
          { value: 'remove_extra_spaces', label: 'Remove extra spaces' }
        ],
        required: true
      },
      {
        name: 'custom_regex',
        label: 'Custom Regex',
        type: 'text',
        required: false,
        placeholder: 'e.g., [^a-zA-Z0-9 ]'
      }
    ],
    defaultParams: {
      column: Object.keys(DEFAULT_DATASET[0])[0],
      operations: ['trim'],
      custom_regex: ''
    }
  },
  normalize: {
    title: 'Normalize Data',
    fields: [
      {
        name: 'columns',
        label: 'Columns',
        type: 'multiselect',
        options: DEFAULT_DATASET.length > 0 ? Object.keys(DEFAULT_DATASET[0]) : [],
        required: true
      },
      {
        name: 'method',
        label: 'Method',
        type: 'select',
        options: [
          { value: 'minmax', label: 'Min-Max Scaling (0-1)' },
          { value: 'zscore', label: 'Z-Score Normalization' },
          { value: 'maxabs', label: 'Max Absolute Scaling' },
          { value: 'robust', label: 'Robust Scaling' }
        ],
        required: true
      },
      {
        name: 'suffix',
        label: 'Suffix for New Columns',
        type: 'text',
        required: false,
        placeholder: 'e.g., _normalized',
        defaultValue: '_norm'
      }
    ],
    defaultParams: {
      columns: [Object.keys(DEFAULT_DATASET[0])[0]],
      method: 'minmax',
      suffix: '_norm'
    }
  },
  encode_categorical: {
    title: 'Encode Categorical Data',
    fields: [
      {
        name: 'column',
        label: 'Column',
        type: 'select',
        options: DEFAULT_DATASET.length > 0 ? Object.keys(DEFAULT_DATASET[0]) : [],
        required: true
      },
      {
        name: 'method',
        label: 'Encoding Method',
        type: 'select',
        options: [
          { value: 'onehot', label: 'One-Hot Encoding' },
          { value: 'label', label: 'Label Encoding' },
          { value: 'ordinal', label: 'Ordinal Encoding' },
          { value: 'binary', label: 'Binary Encoding' }
        ],
        required: true
      },
      {
        name: 'dropFirst',
        label: 'Drop First',
        type: 'checkbox',
        description: 'Drop first category (for one-hot encoding)'
      }
    ],
    defaultParams: {
      column: Object.keys(DEFAULT_DATASET[0])[0],
      method: 'onehot',
      dropFirst: false
    }
  },
  date_processing: {
    title: 'Date/Time Processing',
    fields: [
      {
        name: 'column',
        label: 'Date Column',
        type: 'select',
        options: DEFAULT_DATASET.length > 0 ? Object.keys(DEFAULT_DATASET[0]) : [],
        required: true
      },
      {
        name: 'operations',
        label: 'Extract',
        type: 'multiselect',
        options: [
          { value: 'year', label: 'Year' },
          { value: 'month', label: 'Month' },
          { value: 'day', label: 'Day' },
          { value: 'hour', label: 'Hour' },
          { value: 'minute', label: 'Minute' },
          { value: 'second', label: 'Second' },
          { value: 'dayofweek', label: 'Day of Week' },
          { value: 'quarter', label: 'Quarter' },
          { value: 'is_weekend', label: 'Is Weekend' },
          { value: 'is_holiday', label: 'Is Holiday' }
        ],
        required: true
      },
      {
        name: 'format',
        label: 'Date Format',
        type: 'text',
        placeholder: 'e.g., YYYY-MM-DD',
        required: false
      }
    ],
    defaultParams: {
      column: Object.keys(DEFAULT_DATASET[0])[0],
      operations: [],
      format: 'auto-detect'
    }
  }
};

// Operation types for the dropdown
const operationTypes = [
  { id: 'filter', name: 'Filter', icon: '🔍', color: '#4CAF50' },
  { id: 'transform', name: 'Transform', icon: '🔄', color: '#2196F3' },
  { id: 'sort', name: 'Sort', icon: '🔢', color: '#9C27B0' },
  { id: 'aggregate', name: 'Aggregate', icon: '📊', color: '#FF9800' },
  { id: 'handle_missing', name: 'Handle Missing', icon: '❓', color: '#607D8B' },
  { id: 'convert_types', name: 'Convert Types', icon: '🔄', color: '#00BCD4' },
  { id: 'remove_duplicates', name: 'Remove Dups', icon: '♻️', color: '#8BC34A' },
  { id: 'handle_outliers', name: 'Handle Outliers', icon: '📉', color: '#F44336' },
  { id: 'clean_text', name: 'Clean Text', icon: '✂️', color: '#9C27B0' },
  { id: 'normalize', name: 'Normalize', icon: '📏', color: '#795548' },
  { id: 'encode_categorical', name: 'Encode', icon: '🔣', color: '#3F51B5' },
  { id: 'date_processing', name: 'Date Processing', icon: '📅', color: '#FF5722' }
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

  // Common code templates
  const templates = {
    filter: {
      python: `# Filter data\nfiltered_df = df[df['${params.column}'] ${params.operator || '='} '${escapePythonString(params.value)}']`,
      pyspark: `# Filter data\nfiltered_df = df.filter(col('${params.column}') ${params.operator || '='} '${escapePythonString(params.value)}')`,
      jupyter: `# Filter data\nfiltered_df = df[df['${params.column}'] ${params.operator || '='} '${escapePythonString(params.value)}']\nfiltered_df.head()`
    },
    transform: {
      python: `# Transform data\ndf['${params.newColumn || params.column}'] = df['${params.column}'].${params.transformation === 'uppercase' || params.transformation === 'lowercase' || params.transformation === 'trim' ? 'str.' + params.transformation : params.transformation}()`,
      pyspark: `# Transform data\nfrom pyspark.sql.functions import ${params.transformation === 'titlecase' ? 'initcap' : params.transformation}\ndf = df.withColumn('${params.newColumn || params.column}', ${params.transformation === 'titlecase' ? 'initcap' : params.transformation}('${params.column}'))`,
      jupyter: `# Transform data\ndf['${params.newColumn || params.column}'] = df['${params.column}'].${params.transformation === 'uppercase' || params.transformation === 'lowercase' || params.transformation === 'trim' ? 'str.' + params.transformation : params.transformation}()\ndf[['${params.column}'${params.newColumn ? `, '${params.newColumn}'` : ''}]].head()`
    },
    sort: {
      python: `# Sort data\ndf = df.sort_values(by=${JSON.stringify(params.columns || [])}, ascending=${params.ascending === 'true'})`,
      pyspark: `# Sort data\ndf = df.orderBy(${(params.columns || []).map(col => `'${col}'`).join(', ')}, ascending=${params.ascending === 'true'})`,
      jupyter: `# Sort data\ndf = df.sort_values(by=${JSON.stringify(params.columns || [])}, ascending=${params.ascending === 'true'})\ndf.head()`
    },
    aggregate: {
      python: `# Aggregate data\nagg_df = df.groupby('${params.groupBy}')['${params.aggColumn}'].${params.aggFunction}().reset_index()`,
      pyspark: `# Aggregate data\nagg_df = df.groupBy('${params.groupBy}').agg(${params.aggFunction}('${params.aggColumn}').alias('${params.aggColumn}_${params.aggFunction}'))`,
      jupyter: `# Aggregate data\nagg_df = df.groupby('${params.groupBy}')['${params.aggColumn}'].${params.aggFunction}().reset_index()\nagg_df.head()`
    },
    handle_missing: {
      python: `# Handle missing values\n${params.column ? `df['${params.column}'].fillna(${params.method === 'custom' ? `'${escapePythonString(params.customValue)}'` : params.method === 'drop' ? 'method="drop"' : params.method}, inplace=True)` : `df.fillna(${params.method === 'custom' ? `'${escapePythonString(params.customValue)}'` : params.method}, inplace=True)`}`,
      pyspark: `# Handle missing values\n${params.column ? `df = df.fillna(${params.method === 'custom' ? `'${escapePythonString(params.customValue)}'` : '0'}, subset=['${params.column}'])` : `df = df.fillna(${params.method === 'custom' ? `'${escapePythonString(params.customValue)}'` : '0'})`}`,
      jupyter: `# Handle missing values\n${params.column ? `df['${params.column}'].fillna(${params.method === 'custom' ? `'${escapePythonString(params.customValue)}'` : params.method === 'drop' ? 'method="drop"' : params.method}, inplace=True)` : `df.fillna(${params.method === 'custom' ? `'${escapePythonString(params.customValue)}'` : params.method}, inplace=True)`}\ndf.head()`
    },
    convert_types: {
      python: `# Convert data types\ndf['${params.column}'] = df['${params.column}'].astype('${params.targetType}')${params.targetType === 'date' ? `.apply(pd.to_datetime, format='${params.dateFormat || 'YYYY-MM-DD'}')` : ''}`,
      pyspark: `# Convert data types\ndf = df.withColumn('${params.column}', col('${params.column}').cast('${params.targetType}'))`,
      jupyter: `# Convert data types\ndf['${params.column}'] = df['${params.column}'].astype('${params.targetType}')${params.targetType === 'date' ? `.apply(pd.to_datetime, format='${params.dateFormat || 'YYYY-MM-DD'}')` : ''}\ndf[['${params.column}']].head()`
    },
    remove_duplicates: {
      python: `# Remove duplicate rows\n${params.subset && params.subset.length > 0 ? `df = df.drop_duplicates(subset=${JSON.stringify(params.subset)}, keep='${params.keep || 'first'}')` : `df = df.drop_duplicates(keep='${params.keep || 'first'}')`}`,
      pyspark: `# Remove duplicate rows\n${params.subset && params.subset.length > 0 ? `df = df.dropDuplicates(${JSON.stringify(params.subset)})` : 'df = df.dropDuplicates()'}`,
      jupyter: `# Remove duplicate rows\n${params.subset && params.subset.length > 0 ? `df = df.drop_duplicates(subset=${JSON.stringify(params.subset)}, keep='${params.keep || 'first'}')` : `df = df.drop_duplicates(keep='${params.keep || 'first'}')`}\ndf.head()`
    },
    handle_outliers: {
      python: `# Handle outliers\nQ1 = df['${params.column}'].quantile(0.25)\nQ3 = df['${params.column}'].quantile(0.75)\nIQR = Q3 - Q1\nlower_bound = Q1 - ${params.threshold} * IQR\nupper_bound = Q3 + ${params.threshold} * IQR\nif '${params.method}' == 'clip':\n    df['${params.column}'] = df['${params.column}'].clip(lower_bound, upper_bound)\nelif '${params.method}' == 'remove':\n    df = df[(df['${params.column}'] >= lower_bound) & (df['${params.column}'] <= upper_bound)]`,
      pyspark: `# Handle outliers\nfrom pyspark.sql.functions import percentile_approx\nQ1 = df.approxQuantile('${params.column}', [0.25], 0.01)[0]\nQ3 = df.approxQuantile('${params.column}', [0.75], 0.01)[0]\nIQR = Q3 - Q1\nlower_bound = Q1 - ${params.threshold} * IQR\nupper_bound = Q3 + ${params.threshold} * IQR\nif '${params.method}' == 'clip':\n    df = df.withColumn('${params.column}', when(col('${params.column}') < lower_bound, lower_bound).when(col('${params.column}') > upper_bound, upper_bound).otherwise(col('${params.column}')))\nelif '${params.method}' == 'remove':\n    df = df.filter((col('${params.column}') >= lower_bound) & (col('${params.column}') <= upper_bound))`,
      jupyter: `# Handle outliers\nQ1 = df['${params.column}'].quantile(0.25)\nQ3 = df['${params.column}'].quantile(0.75)\nIQR = Q3 - Q1\nlower_bound = Q1 - ${params.threshold} * IQR\nupper_bound = Q3 + ${params.threshold} * IQR\nprint(f'Lower bound: {lower_bound}, Upper bound: {upper_bound}')\nif '${params.method}' == 'clip':\n    df['${params.column}'] = df['${params.column}'].clip(lower_bound, upper_bound)\nelif '${params.method}' == 'remove':\n    df = df[(df['${params.column}'] >= lower_bound) & (df['${params.column}'] <= upper_bound)]\ndf[['${params.column}']].head()`
    },
    clean_text: {
      python: `# Clean text data\ndef clean_text(text):\n    if pd.isna(text):\n        return text\n    text = str(text)\n    ${(params.operations || []).includes('lowercase') ? 'text = text.lower()' : ''}\n    ${(params.operations || []).includes('uppercase') ? 'text = text.upper()' : ''}\n    ${(params.operations || []).includes('trim') ? 'text = text.strip()' : ''}\n    ${(params.operations || []).includes('remove_special') ? `text = re.sub(r'[^a-zA-Z0-9\\s]', '', text)` : ''}\n    ${(params.operations || []).includes('remove_numbers') ? 'text = re.sub(r"\\d+", "", text)' : ''}\n    ${(params.operations || []).includes('remove_extra_spaces') ? 'text = re.sub(r"\\s+", " ", text)' : ''}\n    ${params.custom_regex ? `text = re.sub(r'${params.custom_regex}', '', text)` : ''}\n    return text\n\nimport re\ndf['${params.column}'] = df['${params.column}'].apply(clean_text)`,
      pyspark: `# Clean text data\nfrom pyspark.sql.functions import udf\nfrom pyspark.sql.types import StringType\nimport re\n\ndef clean_text(text):\n    if text is None:\n        return None\n    text = str(text)\n    ${(params.operations || []).includes('lowercase') ? 'text = text.lower()' : ''}\n    ${(params.operations || []).includes('uppercase') ? 'text = text.upper()' : ''}\n    ${(params.operations || []).includes('trim') ? 'text = text.strip()' : ''}\n    ${(params.operations || []).includes('remove_special') ? `text = re.sub(r'[^a-zA-Z0-9\\s]', '', text)` : ''}\n    ${(params.operations || []).includes('remove_numbers') ? 'text = re.sub(r"\\d+", "", text)' : ''}\n    ${(params.operations || []).includes('remove_extra_spaces') ? 'text = re.sub(r"\\s+", " ", text)' : ''}\n    ${params.custom_regex ? `text = re.sub(r'${params.custom_regex}', '', text)` : ''}\n    return text\n\nclean_text_udf = udf(clean_text, StringType())\ndf = df.withColumn('${params.column}', clean_text_udf(col('${params.column}')))`,
      jupyter: `# Clean text data\nimport re\ndef clean_text(text):\n    if pd.isna(text):\n        return text\n    text = str(text)\n    ${(params.operations || []).includes('lowercase') ? 'text = text.lower()' : ''}\n    ${(params.operations || []).includes('uppercase') ? 'text = text.upper()' : ''}\n    ${(params.operations || []).includes('trim') ? 'text = text.strip()' : ''}\n    ${(params.operations || []).includes('remove_special') ? `text = re.sub(r'[^a-zA-Z0-9\\s]', '', text)` : ''}\n    ${(params.operations || []).includes('remove_numbers') ? 'text = re.sub(r"\\d+", "", text)' : ''}\n    ${(params.operations || []).includes('remove_extra_spaces') ? 'text = re.sub(r"\\s+", " ", text)' : ''}\n    ${params.custom_regex ? `text = re.sub(r'${params.custom_regex}', '', text)` : ''}\n    return text\n\ndf['${params.column}'] = df['${params.column}'].apply(clean_text)\ndf[['${params.column}']].head()`
    },
    normalize: {
      python: `# Normalize data\nfrom sklearn.preprocessing import MinMaxScaler, StandardScaler, MaxAbsScaler, RobustScaler\n\n${(params.columns || []).map(col => `scaler_${col} = ${params.method === 'minmax' ? 'MinMaxScaler()' : params.method === 'zscore' ? 'StandardScaler()' : params.method === 'maxabs' ? 'MaxAbsScaler()' : 'RobustScaler()'}`).join('\n')}\n${(params.columns || []).map(col => `df['${col}${params.suffix}'] = scaler_${col}.fit_transform(df[['${col}']])`).join('\n')}`,
      pyspark: `# Normalize data\nfrom pyspark.ml.feature import MinMaxScaler, StandardScaler, VectorAssembler\nfrom pyspark.ml import Pipeline\n\n${(params.columns || []).map(col => {
        return `vec_assembler_${col} = VectorAssembler(inputCols=['${col}'], outputCol='${col}_vec')\nscaler_${col} = ${params.method === 'minmax' ? 'MinMaxScaler' : 'StandardScaler'}(inputCol='${col}_vec', outputCol='${col}${params.suffix}')\n`;
      }).join('\n')}\n${(params.columns || []).map(col => `df = Pipeline(stages=[vec_assembler_${col}, scaler_${col}]).fit(df).transform(df)`).join('\n')}`,
      jupyter: `# Normalize data\nfrom sklearn.preprocessing import MinMaxScaler, StandardScaler, MaxAbsScaler, RobustScaler\n\n${(params.columns || []).map(col => `scaler_${col} = ${params.method === 'minmax' ? 'MinMaxScaler()' : params.method === 'zscore' ? 'StandardScaler()' : params.method === 'maxabs' ? 'MaxAbsScaler()' : 'RobustScaler()'}`).join('\n')}\n${(params.columns || []).map(col => `df['${col}${params.suffix}'] = scaler_${col}.fit_transform(df[['${col}']])`).join('\n')}\ndf[${(params.columns || []).map(col => `'${col}${params.suffix}'`).join(', ')}].head()`
    },
    encode_categorical: {
      python: `# Encode categorical data\n${params.method === 'onehot' ? `df = pd.get_dummies(df, columns=['${params.column}'], prefix=['${params.column}'], drop_first=${params.dropFirst})` : params.method === 'label' ? `from sklearn.preprocessing import LabelEncoder\nle = LabelEncoder()\ndf['${params.column}_encoded'] = le.fit_transform(df['${params.column}'])` : params.method === 'ordinal' ? `from sklearn.preprocessing import OrdinalEncoder\nencoder = OrdinalEncoder()\ndf['${params.column}_encoded'] = encoder.fit_transform(df[['${params.column}']])` : `import category_encoders as ce\nencoder = ce.BinaryEncoder(cols=['${params.column}'])\ndf = encoder.fit_transform(df)`}`,
      pyspark: `# Encode categorical data\n${params.method === 'onehot' ? `from pyspark.ml.feature import OneHotEncoder\nencoder = OneHotEncoder(inputCol='${params.column}', outputCol='${params.column}_encoded')\ndf = encoder.fit(df).transform(df)` : params.method === 'label' ? `from pyspark.ml.feature import StringIndexer\nindexer = StringIndexer(inputCol='${params.column}', outputCol='${params.column}_encoded')\ndf = indexer.fit(df).transform(df)` : `# Ordinal and Binary encoding require custom implementation in PySpark`}`,
      jupyter: `# Encode categorical data\n${params.method === 'onehot' ? `df = pd.get_dummies(df, columns=['${params.column}'], prefix=['${params.column}'], drop_first=${params.dropFirst})\ndf.head()` : params.method === 'label' ? `from sklearn.preprocessing import LabelEncoder\nle = LabelEncoder()\ndf['${params.column}_encoded'] = le.fit_transform(df['${params.column}'])\ndf[['${params.column}', '${params.column}_encoded']].head()` : params.method === 'ordinal' ? `from sklearn.preprocessing import OrdinalEncoder\nencoder = OrdinalEncoder()\ndf['${params.column}_encoded'] = encoder.fit_transform(df[['${params.column}']])\ndf[['${params.column}', '${params.column}_encoded']].head()` : `import category_encoders as ce\nencoder = ce.BinaryEncoder(cols=['${params.column}'])\ndf = encoder.fit_transform(df)\ndf.head()`}`
    },
    date_processing: {
      python: `# Date processing\n${(params.operations || []).includes('year') ? `df['${params.column}_year'] = pd.to_datetime(df['${params.column}'], format='${params.format || 'auto'}').dt.year` : ''}\n${(params.operations || []).includes('month') ? `df['${params.column}_month'] = pd.to_datetime(df['${params.column}'], format='${params.format || 'auto'}').dt.month` : ''}\n${(params.operations || []).includes('day') ? `df['${params.column}_day'] = pd.to_datetime(df['${params.column}'], format='${params.format || 'auto'}').dt.day` : ''}\n${(params.operations || []).includes('hour') ? `df['${params.column}_hour'] = pd.to_datetime(df['${params.column}'], format='${params.format || 'auto'}').dt.hour` : ''}\n${(params.operations || []).includes('minute') ? `df['${params.column}_minute'] = pd.to_datetime(df['${params.column}'], format='${params.format || 'auto'}').dt.minute` : ''}\n${(params.operations || []).includes('second') ? `df['${params.column}_second'] = pd.to_datetime(df['${params.column}'], format='${params.format || 'auto'}').dt.second` : ''}\n${(params.operations || []).includes('dayofweek') ? `df['${params.column}_dayofweek'] = pd.to_datetime(df['${params.column}'], format='${params.format || 'auto'}').dt.dayofweek` : ''}\n${(params.operations || []).includes('quarter') ? `df['${params.column}_quarter'] = pd.to_datetime(df['${params.column}'], format='${params.format || 'auto'}').dt.quarter` : ''}\n${(params.operations || []).includes('is_weekend') ? `df['${params.column}_is_weekend'] = pd.to_datetime(df['${params.column}'], format='${params.format || 'auto'}').dt.dayofweek.isin([5, 6])` : ''}\n${(params.operations || []).includes('is_holiday') ? `# Add your holiday logic here\ndf['${params.column}_is_holiday'] = False` : ''}`,
      pyspark: `# Date processing\n${(params.operations || []).includes('year') ? `df = df.withColumn('${params.column}_year', year('${params.column}'))` : ''}\n${(params.operations || []).includes('month') ? `df = df.withColumn('${params.column}_month', month('${params.column}'))` : ''}\n${(params.operations || []).includes('day') ? `df = df.withColumn('${params.column}_day', dayofmonth('${params.column}'))` : ''}\n${(params.operations || []).includes('hour') ? `df = df.withColumn('${params.column}_hour', hour('${params.column}'))` : ''}\n${(params.operations || []).includes('minute') ? `df = df.withColumn('${params.column}_minute', minute('${params.column}'))` : ''}\n${(params.operations || []).includes('second') ? `df = df.withColumn('${params.column}_second', second('${params.column}'))` : ''}\n${(params.operations || []).includes('dayofweek') ? `df = df.withColumn('${params.column}_dayofweek', dayofweek('${params.column}'))` : ''}\n${(params.operations || []).includes('quarter') ? `df = df.withColumn('${params.column}_quarter', quarter('${params.column}'))` : ''}\n${(params.operations || []).includes('is_weekend') ? `df = df.withColumn('${params.column}_is_weekend', when(dayofweek('${params.column}').isin([5, 6]), 1).otherwise(0))` : ''}\n${(params.operations || []).includes('is_holiday') ? `# Add your holiday logic here\ndf = df.withColumn('${params.column}_is_holiday', lit(False))` : ''}`,
      jupyter: `# Date processing\ndf['${params.column}'] = pd.to_datetime(df['${params.column}'], format='${params.format || 'auto'}')\n${(params.operations || []).includes('year') ? `df['${params.column}_year'] = df['${params.column}'].dt.year` : ''}\n${(params.operations || []).includes('month') ? `df['${params.column}_month'] = df['${params.column}'].dt.month` : ''}\n${(params.operations || []).includes('day') ? `df['${params.column}_day'] = df['${params.column}'].dt.day` : ''}\n${(params.operations || []).includes('hour') ? `df['${params.column}_hour'] = df['${params.column}'].dt.hour` : ''}\n${(params.operations || []).includes('minute') ? `df['${params.column}_minute'] = df['${params.column}'].dt.minute` : ''}\n${(params.operations || []).includes('second') ? `df['${params.column}_second'] = df['${params.column}'].dt.second` : ''}\n${(params.operations || []).includes('dayofweek') ? `df['${params.column}_dayofweek'] = df['${params.column}'].dt.dayofweek` : ''}\n${(params.operations || []).includes('quarter') ? `df['${params.column}_quarter'] = df['${params.column}'].dt.quarter` : ''}\n${(params.operations || []).includes('is_weekend') ? `df['${params.column}_is_weekend'] = df['${params.column}'].dt.dayofweek.isin([5, 6])` : ''}\n${(params.operations || []).includes('is_holiday') ? `# Add your holiday logic here\ndf['${params.column}_is_holiday'] = False` : ''}\ndf[['${params.column}'${(params.operations || []).map(op => `, '${params.column}_${op}'`).join('')}]].head()`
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
    console.error('Error generating code:', error);
    return `# Error generating code: ${error.message}`;
  }
};

const generatePipelineCode = (operations, language = 'python') => {
  if (!operations || operations.length === 0) {
    return '# Add operations to generate pipeline code';
  }

  let code = `# Data Cleaning Pipeline\n# Generated automatically\n\n`;

  if (language === 'python' || language === 'jupyter') {
    code += `import pandas as pd\n`;
    // Add imports for specific operations
    const imports = new Set();
    operations.forEach(op => {
      if (op.type === 'clean_text') imports.add('import re');
      if (op.type === 'normalize') imports.add('from sklearn.preprocessing import MinMaxScaler, StandardScaler, MaxAbsScaler, RobustScaler');
      if (op.type === 'encode_categorical' && op.params?.method === 'label') imports.add('from sklearn.preprocessing import LabelEncoder');
      if (op.type === 'encode_categorical' && op.params?.method === 'ordinal') imports.add('from sklearn.preprocessing import OrdinalEncoder');
      if (op.type === 'encode_categorical' && op.params?.method === 'binary') imports.add('import category_encoders as ce');
    });
    Array.from(imports).forEach(imp => code += imp + '\n');
    code += `\n# Load your data\n# df = pd.read_csv('your_data.csv')\n\n`;
  } else if (language === 'pyspark') {
    code += `from pyspark.sql import SparkSession\nfrom pyspark.sql.functions import *\n`;
    const imports = new Set();
    operations.forEach(op => {
      if (op.type === 'normalize') imports.add('from pyspark.ml.feature import MinMaxScaler, StandardScaler, VectorAssembler');
      if (op.type === 'normalize') imports.add('from pyspark.ml import Pipeline');
      if (op.type === 'encode_categorical' && op.params?.method === 'onehot') imports.add('from pyspark.ml.feature import OneHotEncoder');
      if (op.type === 'encode_categorical' && op.params?.method === 'label') imports.add('from pyspark.ml.feature import StringIndexer');
    });
    Array.from(imports).forEach(imp => code += imp + '\n');
    code += `\n# Initialize Spark session\nspark = SparkSession.builder.appName("DataCleaning").getOrCreate()\n\n`;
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
        operationCode = operationCode.replace(/df.fillna/g, `${currentDf}.fillna`);
        operationCode = operationCode.replace(/df.sort_values/g, `${currentDf}.sort_values`);
        operationCode = operationCode.replace(/df.groupby/g, `${currentDf}.groupby`);
        operationCode = operationCode.replace(/df\.groupBy/g, `${currentDf}.groupBy`);
        operationCode = operationCode.replace(/df\.drop_duplicates/g, `${currentDf}.drop_duplicates`);
        operationCode = operationCode.replace(/df\.dropDuplicates/g, `${currentDf}.dropDuplicates`);
        operationCode = operationCode.replace(/df\.orderBy/g, `${currentDf}.orderBy`);
        operationCode = operationCode.replace(/df\.withColumn/g, `${currentDf}.withColumn`);
        operationCode = operationCode.replace(/df\.clip/g, `${currentDf}.clip`);
        operationCode = operationCode.replace(/df\.apply/g, `${currentDf}.apply`);
        operationCode = operationCode.replace(/pd\.get_dummies/g, `pd.get_dummies`);

        // For operations that create new dataframes
        if (operationCode.includes('filtered_df') || operationCode.includes('agg_df')) {
          currentDf = `df_step_${index + 1}`;
          operationCode = operationCode.replace(/filtered_df/g, currentDf);
          operationCode = operationCode.replace(/agg_df/g, currentDf);
        } else if (operationCode.startsWith(`${currentDf} =`)) {
          // Already assigning to current dataframe
        } else if (operationCode.includes(`${currentDf} =`)) {
          // Already assigning to current dataframe
        } else {
          // Assign result to current dataframe
          operationCode = `${currentDf} = ${operationCode}`;
        }
      } else {
        // For first operation, ensure result is assigned to df
        if (!operationCode.includes('df = ') && !operationCode.includes('df[') && operationCode.includes('filtered_df')) {
          currentDf = 'df';
          operationCode = operationCode.replace(/filtered_df/g, currentDf);
        } else if (!operationCode.includes('df = ') && !operationCode.includes('df[') && operationCode.includes('agg_df')) {
          currentDf = 'df';
          operationCode = operationCode.replace(/agg_df/g, currentDf);
        }
      }

      code += `${operationCode}\n\n`;
    }
  });

  // Add final output
  code += `# Final output\nprint("Pipeline execution completed!")\nprint(f"Final dataset shape: {${currentDf}.shape if 'pandas' in str(type(${currentDf})) else ${currentDf}.count()}")\n`;

  return code;
};

const DataClean2 = () => {
  const fileInputRef = useRef(null);
  // State management
  const [operations, setOperations] = useState([]);
  const [showOperationsDropdown, setShowOperationsDropdown] = useState(false);
  const [selectedOperationId, setSelectedOperationId] = useState(null);
  const [scale, setScale] = useState(1);
  const [canvasPosition, setCanvasPosition] = useState({ x: 0, y: 0 });
  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [contextMenu, setContextMenu] = useState(null);
  const [connectionMode, setConnectionMode] = useState(null);
  const [hoveredPort, setHoveredPort] = useState(null);
  
  // Connection states
  const [tempConnection, setTempConnection] = useState(null);
  const [connections, setConnections] = useState([]);

  // Rest of existing states...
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

  // Refs
  const canvasRef = useRef(null);
  const zoomWrapRef = useRef(null);

  // Calculate node position in grid layout (like n8n)
  const calculateNodePosition = useCallback((index) => {
    const NODE_WIDTH = 280;
    const NODE_HEIGHT = 180;
    const GRID_X = 300;
    const GRID_Y = 200;
    
    const row = Math.floor(index / 3);
    const col = index % 3;
    
    return {
      x: canvasPosition.x + 100 + col * GRID_X,
      y: canvasPosition.y + 100 + row * GRID_Y
    };
  }, [canvasPosition]);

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
      setConnections([]);
      setSelectedOperationId(null);
      setCanvasPosition({ x: 0, y: 0 });
    };
    reader.readAsText(file);
  };

  // Add a new operation with n8n-style node
  const addOperation = (type) => {
    const opType = operationTypes.find(ot => ot.id === type);
    const newOperation = {
      id: `op-${Date.now()}`,
      type,
      name: `${opType.name} Operation`,
      params: {},
      position: calculateNodePosition(operations.length),
      code: '',
      missingParams: {},
      status: 'pending',
      // n8n-specific properties
      ports: {
        input: `input-${Date.now()}`,
        output: `output-${Date.now()}`
      }
    };

    // Initialize with default parameters
    const opTemplate = dynamicOperationParams[type];
    if (opTemplate && opTemplate.defaultParams) {
      newOperation.params = { ...opTemplate.defaultParams };
      newOperation.code = generateCode(newOperation, codeLanguage);
    }

    // If there's a previous operation, create a connection
    if (operations.length > 0) {
      const lastOp = operations[operations.length - 1];
      const newConnection = {
        id: `conn-${Date.now()}`,
        source: lastOp.id,
        sourcePort: lastOp.ports.output,
        target: newOperation.id,
        targetPort: newOperation.ports.input,
        type: 'data'
      };
      setConnections(prev => [...prev, newConnection]);
    }

    setOperations(prev => [...prev, newOperation]);
    setSelectedOperationId(newOperation.id);
    setCurrentParams(newOperation.params || {});
    setMissingParams({});
    setShowOperationsDropdown(false);
  };

  // Start node drag
  const startNodeDrag = useCallback((e, operation) => {
    e.stopPropagation();
    e.preventDefault();
    
    const rect = canvasRef.current.getBoundingClientRect();
    const startX = (e.clientX - rect.left) / scale;
    const startY = (e.clientY - rect.top) / scale;
    
    const dragState = {
      nodeId: operation.id,
      startX,
      startY,
      nodeStartX: operation.position.x,
      nodeStartY: operation.position.y
    };
    
    const onMove = (moveEvent) => {
      const currentX = (moveEvent.clientX - rect.left) / scale;
      const currentY = (moveEvent.clientY - rect.top) / scale;
      
      const deltaX = currentX - dragState.startX;
      const deltaY = currentY - dragState.startY;
      
      const newX = dragState.nodeStartX + deltaX;
      const newY = dragState.nodeStartY + deltaY;
      
      updateOperation(operation.id, { position: { x: newX, y: newY } });
    };
    
    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    
    setSelectedOperationId(operation.id);
  }, [scale]);

  // Start canvas drag
  const startCanvasDrag = useCallback((e) => {
    if (e.target !== canvasRef.current) return;
    
    setIsDraggingCanvas(true);
    setDragStart({
      x: e.clientX - canvasPosition.x,
      y: e.clientY - canvasPosition.y
    });
    
    e.preventDefault();
  }, [canvasPosition]);

  // Handle canvas drag
  useEffect(() => {
    if (!isDraggingCanvas) return;
    
    const onMove = (e) => {
      setCanvasPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    };
    
    const onUp = () => {
      setIsDraggingCanvas(false);
    };
    
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    
    return () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
  }, [isDraggingCanvas, dragStart]);

  // Handle context menu
  const handleContextMenu = useCallback((e) => {
    e.preventDefault();
    if (e.target.closest('.n8n-node')) return;
    
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      position: {
        x: (e.clientX - canvasRef.current.getBoundingClientRect().left) / scale - canvasPosition.x,
        y: (e.clientY - canvasRef.current.getBoundingClientRect().top) / scale - canvasPosition.y
      }
    });
  }, [scale, canvasPosition]);

  // Start connection from port
  const startConnection = useCallback((e, nodeId, portId, isOutput) => {
    e.stopPropagation();
    
    const node = operations.find(n => n.id === nodeId);
    if (!node) return;
    
    setConnectionMode({
      type: isOutput ? 'from' : 'to',
      nodeId,
      portId,
      startPosition: getPortPosition(node, portId, isOutput)
    });
    
    setTempConnection({
      start: getPortPosition(node, portId, isOutput),
      end: getPortPosition(node, portId, isOutput)
    });
  }, [operations]);

  // Get port position with offset for hexagon shape
  const getPortPosition = useCallback((node, portId, isOutput) => {
    const NODE_WIDTH = 280;
    const NODE_HEIGHT = 180;
    const HEX_OFFSET = NODE_WIDTH * 0.05; // 5% of node width for the hexagon point
    
    return {
      x: node.position.x + (isOutput ? NODE_WIDTH - HEX_OFFSET : HEX_OFFSET),
      y: node.position.y + NODE_HEIGHT / 2
    };
  }, []);

  // Update temp connection during drag
  useEffect(() => {
    if (!connectionMode || !tempConnection) return;
    
    const onMove = (e) => {
      const rect = canvasRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left) / scale;
      const y = (e.clientY - rect.top) / scale;
      
      setTempConnection(prev => ({
        ...prev,
        end: { x, y }
      }));
    };
    
    const onUp = (e) => {
      // Find if we're hovering over a port
      if (hoveredPort) {
        // Complete the connection
        const newConnection = {
          id: `conn-${Date.now()}`,
          source: connectionMode.type === 'from' ? connectionMode.nodeId : hoveredPort.nodeId,
          sourcePort: connectionMode.type === 'from' ? connectionMode.portId : hoveredPort.portId,
          target: connectionMode.type === 'from' ? hoveredPort.nodeId : connectionMode.nodeId,
          targetPort: connectionMode.type === 'from' ? hoveredPort.portId : connectionMode.portId,
          type: 'data'
        };
        
        setConnections(prev => [...prev, newConnection]);
      }
      
      setConnectionMode(null);
      setTempConnection(null);
      setHoveredPort(null);
    };
    
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    
    return () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
  }, [connectionMode, tempConnection, hoveredPort, scale]);

  // Render connections
  const renderConnections = useCallback(() => {
    const allConnections = [...connections];
    if (tempConnection) {
      allConnections.push({
        id: 'temp',
        ...tempConnection
      });
    }
    
    return allConnections.map((conn) => {
      const isTemp = conn.id === 'temp';
      const sourceNode = operations.find(op => op.id === conn.source);
      const targetNode = operations.find(op => op.id === conn.target);
      
      if (!sourceNode || !targetNode) return null;
      
      const start = getPortPosition(sourceNode, conn.sourcePort, true);
      const end = getPortPosition(targetNode, conn.targetPort, false);
      
      // Calculate control points for a smooth curve
      const dx = Math.abs(end.x - start.x) * 0.5;
      const cp1x = start.x + dx;
      const cp2x = end.x - dx;
      
      // Create a smooth bezier curve
      const d = `M ${start.x} ${start.y} C ${cp1x} ${start.y}, ${cp2x} ${end.y}, ${end.x} ${end.y}`;
      
      const isSelected = conn.target === selectedOperationId || conn.source === selectedOperationId;
      
      return (
        <g key={conn.id} className={`n8n-connection ${isSelected ? 'selected' : ''}`}>
          <path 
            d={d}
            fill="none"
            stroke={isTemp ? '#94a3b8' : '#4f46e5'}
            strokeWidth={isSelected ? 3 : 2}
            strokeLinecap="round"
          />
          {!isTemp && (
            <path 
              d={`M ${end.x - 10} ${end.y - 5} L ${end.x} ${end.y} L ${end.x - 10} ${end.y + 5} Z`}
              fill="#4f46e5"
              stroke="white"
              strokeWidth="1.5"
              className="n8n-connection-arrow"
            />
          )}
        </g>
      );
    });
  }, [connections, tempConnection, operations, selectedOperationId, getPortPosition]);

  // Render nodes
  const renderNodes = useCallback(() => {
    return operations.map((operation) => {
      const opType = operationTypes.find(ot => ot.id === operation.type) || {};
      const isSelected = selectedOperationId === operation.id;
      
      return (
        <div
          key={operation.id}
          className={`n8n-node ${isSelected ? 'selected' : ''}`}
          style={{
            left: operation.position.x,
            top: operation.position.y,
            transform: `scale(${scale})`,
            width: '112px',
            height: '112px',
            padding: 0,
            border: 'none',
            background: 'none',
            boxShadow: 'none'
          }}
          onMouseDown={(e) => startNodeDrag(e, operation)}
          onClick={() => setSelectedOperationId(operation.id)}
        >
          <div style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <svg 
              width="112" 
              height="112" 
              viewBox="0 0 112 112" 
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                zIndex: 1
              }}
            >
              <defs>
                <linearGradient id="nodeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f0f9ff" />
                  <stop offset="100%" stopColor="#e0f2fe" />
                </linearGradient>
              </defs>
              <polygon 
                points="104.5,28 104.5,84 56,112 7.5,84 7.5,28 56,0" 
                fill="url(#nodeGradient)" 
                stroke="#0ea5e9" 
                strokeWidth="3"
                style={{
                  filter: 'drop-shadow(0 6px 12px rgba(15, 23, 42, 0.06))',
                  transition: 'all 0.2s ease'
                }}
                className={isSelected ? 'selected' : ''}
              />
            </svg>
            
            <div style={{
              position: 'absolute',
              bottom: '5px',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 2,
              textAlign: 'center',
              width: '100%',
              padding: '0 10px',
              boxSizing: 'border-box'
            }}>
              <div style={{
                fontSize: '12px',
                fontWeight: 500,
                color: '#0f172a',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: '100px'
              }}>
                {operation.name}
              </div>
            </div>
            
            {/* Ports */}
            <div className="n8n-node-ports">
              {/* Input Port */}
              <div
                className="n8n-port input"
                onMouseDown={(e) => startConnection(e, operation.id, operation.ports.input, false)}
                onMouseEnter={() => setHoveredPort({ nodeId: operation.id, portId: operation.ports.input })}
                onMouseLeave={() => setHoveredPort(null)}
              />
              
              {/* Output Port */}
              <div
                className="n8n-port output"
                onMouseDown={(e) => startConnection(e, operation.id, operation.ports.output, true)}
                onMouseEnter={() => setHoveredPort({ nodeId: operation.id, portId: operation.ports.output })}
                onMouseLeave={() => setHoveredPort(null)}
              />
            </div>
          </div>
        </div>
      );
    });
  }, [operations, selectedOperationId, scale, startNodeDrag, startConnection]);

  // Update operation
  const updateOperation = (id, updates) => {
    setOperations(ops =>
      ops.map(op => {
        if (op.id === id) {
          const updatedOp = { ...op, ...updates };
          // Update code if params changed
          if (updates.params && !updates.code) {
            updatedOp.code = generateCode(updatedOp, codeLanguage);
          }
          return updatedOp;
        }
        return op;
      })
    );
  };

  // Delete operation
  const deleteOperation = (id) => {
    // Remove connections involving this node
    setConnections(prev => prev.filter(conn => 
      conn.source !== id && conn.target !== id
    ));
    
    // Remove the node
    setOperations(prev => prev.filter(op => op.id !== id));
    
    if (selectedOperationId === id) {
      setSelectedOperationId(null);
    }
  };

  // Handle parameter changes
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

      if (field.required && (!value || (Array.isArray(value) && value.length === 0))) {
        isValid = false;
        message = 'This field is required';
        allValid = false;
      } else if (field.type === 'number' && value && isNaN(Number(value))) {
        isValid = false;
        message = 'Must be a valid number';
        allValid = false;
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

  // Update data preview based on operations
  const updateDataPreview = useCallback(() => {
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
              let val = newRow[column];
              if (val === undefined || val === null) return newRow;

              switch (transformation) {
                case 'uppercase': val = String(val).toUpperCase(); break;
                case 'lowercase': val = String(val).toLowerCase(); break;
                case 'trim': val = String(val).trim(); break;
                case 'titlecase': val = String(val).replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()); break;
                case 'round': val = Math.round(parseFloat(val)); break;
                case 'abs': val = Math.abs(parseFloat(val)); break;
                case 'sqrt': val = Math.sqrt(Math.abs(parseFloat(val))); break;
                default: break;
              }
              newRow[targetColumn] = val;
              return newRow;
            });
            break;
          }
          case 'sort': {
            const { columns, ascending } = op.params;
            if (!columns || columns.length === 0) return;
            // Create a shallow copy to sort
            const isAsc = ascending === 'true' || ascending === true;

            processedData = [...processedData].sort((a, b) => {
              for (const col of columns) {
                const valA = a[col];
                const valB = b[col];

                if (valA === valB) continue;

                const numA = !isNaN(parseFloat(valA)) && isFinite(valA) ? parseFloat(valA) : valA;
                const numB = !isNaN(parseFloat(valB)) && isFinite(valB) ? parseFloat(valB) : valB;

                if (numA < numB) return isAsc ? -1 : 1;
                if (numA > numB) return isAsc ? 1 : -1;
              }
              return 0;
            });
            break;
          }
          case 'aggregate': {
            const { groupBy, aggColumn, aggFunction } = op.params;
            if (!groupBy || !aggColumn || !aggFunction) return;
            
            const grouped = {};
            processedData.forEach(row => {
              const key = row[groupBy];
              if (!grouped[key]) {
                grouped[key] = [];
              }
              const val = parseFloat(row[aggColumn]);
              if (!isNaN(val)) {
                grouped[key].push(val);
              }
            });
            
            processedData = Object.entries(grouped).map(([key, values]) => {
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
          case 'handle_missing': {
            const { column, method, customValue } = op.params;
            if (!method) return;
            
            if (method === 'drop') {
              if (column) {
                processedData = processedData.filter(row => row[column] !== null && row[column] !== undefined && row[column] !== '');
              } else {
                processedData = processedData.filter(row => {
                  return Object.values(row).every(val => val !== null && val !== undefined && val !== '');
                });
              }
            } else {
              // Fill missing values
              const fillValue = customValue || (method === 'mean' ? 0 : method === 'median' ? 0 : '');
              processedData = processedData.map(row => {
                const newRow = { ...row };
                if (column) {
                  if (newRow[column] === null || newRow[column] === undefined || newRow[column] === '') {
                    newRow[column] = fillValue;
                  }
                } else {
                  // Apply to all columns
                  Object.keys(newRow).forEach(key => {
                    if (newRow[key] === null || newRow[key] === undefined || newRow[key] === '') {
                      newRow[key] = fillValue;
                    }
                  });
                }
                return newRow;
              });
            }
            break;
          }
          case 'remove_duplicates': {
            const { subset, keep } = op.params;
            if (subset && subset.length > 0) {
              const seen = new Set();
              processedData = processedData.filter(row => {
                const key = subset.map(col => row[col]).join('|');
                if (seen.has(key)) {
                  return keep === 'last';
                }
                seen.add(key);
                return true;
              });
            } else {
              const seen = new Set();
              processedData = processedData.filter(row => {
                const key = JSON.stringify(row);
                if (seen.has(key)) {
                  return keep === 'last';
                }
                seen.add(key);
                return true;
              });
            }
            break;
          }
          default:
            break;
        }
      });

      setDataPreview(prev => ({
        ...prev,
        after: processedData,
        columns: processedData.length > 0 ? Object.keys(processedData[0]) : prev.columns
      }));

    } catch (error) {
      console.error('Error processing data preview:', error);
    }
  }, [dataPreview.before, operations]);

  // Update data preview when operations change
  useEffect(() => {
    updateDataPreview();
  }, [operations, updateDataPreview]);

  // Zoom controls
  const zoomIn = () => setScale(s => Math.min(s + 0.1, 2));
  const zoomOut = () => setScale(s => Math.max(s - 0.1, 0.6));
  const zoomReset = () => setScale(1);

  // Auto arrange nodes
  const autoArrange = () => {
    const arrangedOperations = operations.map((op, index) => ({
      ...op,
      position: calculateNodePosition(index)
    }));
    setOperations(arrangedOperations);
  };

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

  // Close context menu
  useEffect(() => {
    const handleClick = () => setContextMenu(null);
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  // Render parameter input field
  const renderParamField = (field) => {
    if (!field) return null;

    const isMissing = missingParams[field.name];
    const check = parameterChecks[field.name] || {};
    const value = currentParams[field.name] || '';

    // Handle non-select fields (text, number, etc.)
    if (field.type !== 'select' && field.type !== 'multiselect' && field.type !== 'checkbox') {
      return (
        <div key={field.name} className={`param-field ${isMissing ? 'missing' : ''}`} style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', marginBottom: '4px', fontSize: '12px', fontWeight: '500', color: '#374151' }}>
            {field.label} {field.required && '*'}
          </label>
          <input
            type={field.type || 'text'}
            name={field.name}
            value={value}
            onChange={handleParamChange}
            style={{
              width: '100%',
              padding: '6px 8px',
              border: `1px solid ${isMissing ? '#ef4444' : '#d1d5db'}`,
              borderRadius: '4px',
              fontSize: '12px'
            }}
            placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
          />
          {isMissing && <span style={{ fontSize: '11px', color: '#ef4444', marginTop: '2px', display: 'block' }}>This field is required</span>}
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

    // Handle checkbox fields
    if (field.type === 'checkbox') {
      return (
        <div key={field.name} className={`param-field ${isMissing ? 'missing' : ''}`} style={{ marginBottom: '12px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#374151' }}>
            <input
              type="checkbox"
              name={field.name}
              checked={value || false}
              onChange={handleParamChange}
              style={{ width: '14px', height: '14px' }}
            />
            {field.label} {field.required && '*'}
          </label>
          {field.description && (
            <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '4px' }}>
              {field.description}
            </div>
          )}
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

    // Handle multiselect fields
    if (field.type === 'multiselect') {
      const options = Array.isArray(field.options) ? field.options : [];
      const selectedValues = Array.isArray(value) ? value : [];

      return (
        <div key={field.name} className={`param-field ${isMissing ? 'missing' : ''}`} style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', marginBottom: '4px', fontSize: '12px', fontWeight: '500', color: '#374151' }}>
            {field.label} {field.required && '*'}
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '8px' }}>
            {options.map((option, index) => {
              const optionValue = typeof option === 'object' ? option.value : option;
              const optionLabel = typeof option === 'object' ? option.label : option;
              const isSelected = selectedValues.includes(optionValue);

              return (
                <label
                  key={`${field.name}-${optionValue}-${index}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px 8px',
                    background: isSelected ? '#3b82f6' : '#f3f4f6',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={(e) => {
                      const newValues = e.target.checked
                        ? [...selectedValues, optionValue]
                        : selectedValues.filter(v => v !== optionValue);
                      handleParamChange(field.name, newValues);
                    }}
                    style={{ display: 'none' }}
                  />
                  <span style={{ color: isSelected ? 'white' : '#374151' }}>
                    {optionLabel}
                  </span>
                </label>
              );
            })}
          </div>
          {isMissing && <span style={{ fontSize: '11px', color: '#ef4444', marginTop: '2px', display: 'block' }}>This field is required</span>}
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
      <div key={field.name} className={`param-field ${isMissing ? 'missing' : ''}`} style={{ marginBottom: '12px' }}>
        <label style={{ display: 'block', marginBottom: '4px', fontSize: '12px', fontWeight: '500', color: '#374151' }}>
          {field.label} {field.required && '*'}
        </label>
        <select
          name={field.name}
          value={value}
          onChange={handleParamChange}
          style={{
            width: '100%',
            padding: '6px 8px',
            border: `1px solid ${isMissing ? '#ef4444' : '#d1d5db'}`,
            borderRadius: '4px',
            fontSize: '12px',
            background: 'white'
          }}
        >
          <option value="">Select {field.label}</option>
          {Array.isArray(field.options) && field.options.map((option, index) => {
            const optionValue = typeof option === 'object' ? option.value : option;
            const optionLabel = typeof option === 'object' ? option.label : option;
            
            return (
              <option key={`${field.name}-${optionValue}-${index}`} value={optionValue}>
                {optionLabel}
              </option>
            );
          })}
        </select>
        {isMissing && <span style={{ fontSize: '11px', color: '#ef4444', marginTop: '2px', display: 'block' }}>This field is required</span>}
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

  // Render parameters panel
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
          <div style={{ marginBottom: '8px', fontSize: '20px' }}>⚙️</div>
          <div>Select a node to configure parameters</div>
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
            <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
              <span style={{ color: opType.color }}>{opType.icon}</span>
              {template.title || `${selectedOp.type} Operation`}
            </h4>
            <p style={{ margin: '4px 0 0 0', fontSize: '11px', color: '#6b7280' }}>
              Configure the operation parameters
            </p>
          </div>
          <button
            onClick={() => deleteOperation(selectedOp.id)}
            style={{
              padding: '4px 8px',
              background: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '11px'
            }}
          >
            Delete
          </button>
        </div>

        <div style={{ flex: 1, overflow: 'auto' }}>
          <div style={{ padding: '4px' }}>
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
                padding: '6px 12px',
                background: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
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
                lineHeight: '1.4',
                fontFamily: 'ui-monospace, monospace',
                maxHeight: '100px',
                overflow: 'auto'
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
          alignItems: 'center',
          fontSize: '14px'
        }}>
          <span>Parameter Validation</span>
          {totalChecks > 0 && (
            <span style={{
              fontSize: '11px',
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
              <div style={{ marginBottom: '8px', fontSize: '20px' }}>✅</div>
              <div>Select a node to see parameter validation</div>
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {Array.isArray(template.fields) && template.fields.map(field => {
                const check = parameterChecks[field.name] || {};
                const value = currentParams[field.name] || 'Not set';

                return (
                  <div
                    key={field.name}
                    style={{
                      padding: '8px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '6px',
                      background: check.status === 'valid' ? '#f0fdf4' :
                        check.status === 'invalid' ? '#fef2f2' : '#f8fafc'
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '6px'
                    }}>
                      <strong style={{ fontSize: '12px' }}>{field.label}</strong>
                      <span style={{
                        padding: '2px 6px',
                        borderRadius: '10px',
                        fontSize: '10px',
                        background: check.status === 'valid' ? '#10b981' :
                          check.status === 'invalid' ? '#ef4444' : '#6b7280',
                        color: 'white'
                      }}>
                        {check.status === 'valid' ? 'Valid' :
                          check.status === 'invalid' ? 'Invalid' : 'Not Checked'}
                      </span>
                    </div>

                    <div style={{ fontSize: '11px', color: '#6b7280', marginBottom: '6px' }}>
                      Value: <strong>{Array.isArray(value) ? value.join(', ') : String(value)}</strong>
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

                    <div style={{ marginTop: '6px', display: 'flex', gap: '6px' }}>
                      <label style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <input
                          type="checkbox"
                          checked={check.checked || false}
                          onChange={(e) => handleParameterCheckChange(field.name, 'checked', e.target.checked)}
                          style={{ width: '12px', height: '12px' }}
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
                          padding: '2px 6px',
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

  // Render data preview panel
  const renderDataPreviewPanel = () => {
    const currentData = previewTab === 'before' ? dataPreview.before : dataPreview.after;
    const currentColumns = currentData.length > 0 ? Object.keys(currentData[0]) : dataPreview.columns;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <h4 style={{
          margin: '0 0 16px 0',
          paddingBottom: '8px',
          borderBottom: '1px solid #e5e7eb',
          fontSize: '14px'
        }}>
          Data Preview
        </h4>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
          <button
            className={previewTab === 'before' ? 'active' : ''}
            onClick={() => setPreviewTab('before')}
            style={{
              padding: '6px 12px',
              border: '1px solid #e5e7eb',
              borderRadius: '4px',
              background: previewTab === 'before' ? '#3b82f6' : 'white',
              color: previewTab === 'before' ? 'white' : '#374151',
              cursor: 'pointer',
              fontSize: '12px',
              flex: 1
            }}
          >
            Before ({dataPreview.before.length} rows)
          </button>
          <button
            className={previewTab === 'after' ? 'active' : ''}
            onClick={() => setPreviewTab('after')}
            style={{
              padding: '6px 12px',
              border: '1px solid #e5e7eb',
              borderRadius: '4px',
              background: previewTab === 'after' ? '#3b82f6' : 'white',
              color: previewTab === 'after' ? 'white' : '#374151',
              cursor: 'pointer',
              fontSize: '12px',
              flex: 1
            }}
          >
            After ({dataPreview.after.length} rows)
          </button>
        </div>

        <div style={{ flex: 1, overflow: 'auto' }}>
          {currentData.length > 0 ? (
            <div style={{ border: '1px solid #e5e7eb', borderRadius: '6px', overflow: 'hidden' }}>
              <div style={{ overflow: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '100%' }}>
                  <thead>
                    <tr style={{ background: '#f9fafb' }}>
                      {currentColumns.map(col => (
                        <th key={col} style={{
                          padding: '8px 12px',
                          textAlign: 'left',
                          borderBottom: '1px solid #e5e7eb',
                          fontSize: '11px',
                          fontWeight: 600,
                          color: '#4b5563',
                          whiteSpace: 'nowrap'
                        }}>
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {currentData.slice(0, 10).map((row, i) => (
                      <tr key={i} style={{
                        borderBottom: i < Math.min(currentData.length, 10) - 1 ? '1px solid #f3f4f6' : 'none'
                      }}>
                        {currentColumns.map(col => (
                          <td
                            key={`${i}-${col}`}
                            style={{
                              padding: '8px 12px',
                              fontSize: '11px',
                              color: '#1f2937',
                              whiteSpace: 'nowrap'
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
              {currentData.length > 10 && (
                <div style={{
                  padding: '8px',
                  textAlign: 'center',
                  fontSize: '11px',
                  color: '#6b7280',
                  borderTop: '1px solid #e5e7eb',
                  background: '#f9fafb'
                }}>
                  Showing 10 of {currentData.length} rows
                </div>
              )}
            </div>
          ) : (
            <div style={{
              padding: '24px',
              textAlign: 'center',
              color: '#6b7280',
              fontStyle: 'italic',
              border: '1px dashed #e5e7eb',
              borderRadius: '6px',
              background: '#f9fafb'
            }}>
              No data available. Import a CSV file to get started.
            </div>
          )}
        </div>
      </div>
    );
  };

  // Render context menu
  const renderContextMenu = () => {
    if (!contextMenu) return null;

    return (
      <div 
        className="n8n-context-menu"
        style={{
          left: contextMenu.x,
          top: contextMenu.y
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="n8n-context-menu-header" style={{ padding: '12px 16px', borderBottom: '1px solid #e0e0e0' }}>
          <div style={{ fontSize: '12px', color: '#666', fontWeight: '600' }}>Add Operation</div>
        </div>
        {operationTypes.map((op) => (
          <div
            key={op.id}
            className="n8n-context-menu-item"
            onClick={() => {
              const newOp = {
                id: `op-${Date.now()}`,
                type: op.id,
                name: `${op.name} Operation`,
                params: {},
                position: contextMenu.position,
                code: '',
                status: 'pending',
                ports: {
                  input: `input-${Date.now()}`,
                  output: `output-${Date.now()}`
                }
              };

              // Initialize with default parameters
              const opTemplate = dynamicOperationParams[op.id];
              if (opTemplate && opTemplate.defaultParams) {
                newOp.params = { ...opTemplate.defaultParams };
                newOp.code = generateCode(newOp, codeLanguage);
              }

              setOperations(prev => [...prev, newOp]);
              setSelectedOperationId(newOp.id);
              setCurrentParams(newOp.params || {});
              setContextMenu(null);
            }}
          >
            <div className="n8n-context-menu-item-icon" style={{ background: op.color }}>
              {op.icon}
            </div>
            <div className="n8n-context-menu-item-label">{op.name}</div>
          </div>
        ))}
      </div>
    );
  };

  // Render canvas controls
  const renderCanvasControls = () => (
    <div className="n8n-canvas-controls">
      <button className="n8n-canvas-control-btn" onClick={zoomIn} title="Zoom In">
        +
      </button>
      <button className="n8n-canvas-control-btn" onClick={zoomReset} title="Reset Zoom">
        {Math.round(scale * 100)}%
      </button>
      <button className="n8n-canvas-control-btn" onClick={zoomOut} title="Zoom Out">
        −
      </button>
      <button className="n8n-canvas-control-btn" onClick={autoArrange} title="Auto Arrange">
        ↹
      </button>
    </div>
  );

  // Render operations dropdown
  const renderOperationsDropdown = () => (
    <div className="operations-dropdown-container" style={{ position: 'relative' }}>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setShowOperationsDropdown(!showOperationsDropdown);
        }}
        className="n8n-add-node-btn"
        style={{
          position: 'absolute',
          bottom: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          border: 'none',
          borderRadius: '50px',
          padding: '12px 24px',
          fontSize: '14px',
          fontWeight: '600',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          transition: 'all 0.3s ease',
          zIndex: 1000
        }}
      >
        <span>+</span>
        Add Operation
      </button>

      {showOperationsDropdown && (
        <div
          className="n8n-context-menu"
          style={{
            position: 'absolute',
            bottom: 'calc(100% + 8px)',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 10000
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="n8n-context-menu-header" style={{ padding: '12px 16px', borderBottom: '1px solid #e0e0e0' }}>
            <div style={{ fontSize: '12px', color: '#666', fontWeight: '600' }}>Select Operation Type</div>
          </div>
          {operationTypes.map((op) => (
            <div
              key={op.id}
              className="n8n-context-menu-item"
              onClick={() => addOperation(op.id)}
            >
              <div className="n8n-context-menu-item-icon" style={{ background: op.color }}>
                {op.icon}
              </div>
              <div className="n8n-context-menu-item-label">{op.name}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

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
          <div className="zoom-controls" style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
            <button onClick={zoomOut} style={{ padding: '6px 12px', border: '1px solid #e5e7eb', borderRadius: '8px', background: '#fff', cursor: 'pointer' }}>−</button>
            <button onClick={zoomReset} style={{ padding: '6px 12px', border: '1px solid #e5e7eb', borderRadius: '8px', background: '#fff', cursor: 'pointer' }}>100%</button>
            <button onClick={zoomIn} style={{ padding: '6px 12px', border: '1px solid #e5e7eb', borderRadius: '8px', background: '#fff', cursor: 'pointer' }}>+</button>
            <span style={{ minWidth: '50px', textAlign: 'center', fontSize: '14px', color: '#4b5563' }}>
              {Math.round(scale * 100)}%
            </span>
          </div>
          <button
            onClick={autoArrange}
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
              className="n8n-canvas"
              ref={canvasRef}
              style={{
                width: '100%',
                height: '100%',
                position: 'relative',
                overflow: 'auto'
              }}
              onClick={(e) => {
                // Only deselect if clicking directly on the canvas background
                if (e.target === e.currentTarget) {
                  setSelectedOperationId(null);
                }
              }}
              onMouseDown={startCanvasDrag}
              onContextMenu={handleContextMenu}
            >
              <div
                ref={zoomWrapRef}
                style={{
                  position: 'absolute',
                  left: canvasPosition.x,
                  top: canvasPosition.y,
                  width: `${100 / scale}%`,
                  height: `${100 / scale}%`,
                  transform: `scale(${scale})`,
                  transformOrigin: '0 0'
                }}
              >
                <svg className="hj-svg" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
                  {renderConnections()}
                </svg>
                {renderNodes()}
              </div>
              
              {/* Add Node Button */}
              {renderOperationsDropdown()}

              {/* Canvas Controls */}
              {renderCanvasControls()}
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
              padding: '16px 20px',
              borderBottom: '1px solid #e5e7eb',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              flexShrink: 0,
              position: 'relative'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: 'rgba(255, 255, 255, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backdropFilter: 'blur(10px)'
                }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
                  </svg>
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: '16px', color: 'white', fontWeight: '600' }}>Generated Code</h4>
                  <p style={{ margin: 0, fontSize: '12px', color: 'rgba(255, 255, 255, 0.8)', marginTop: '2px' }}>
                    {operations.length} {operations.length === 1 ? 'operation' : 'operations'} • {codeLanguage}
                  </p>
                </div>
              </div>
              <div className="code-tabs" style={{ display: 'flex', gap: '6px', background: 'rgba(255, 255, 255, 0.1)', padding: '4px', borderRadius: '8px' }}>
                {['python', 'pyspark', 'jupyter'].map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setCodeLanguage(lang)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '6px',
                      border: 'none',
                      background: codeLanguage === lang ? 'rgba(255, 255, 255, 0.9)' : 'transparent',
                      color: codeLanguage === lang ? '#764ba2' : 'white',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: codeLanguage === lang ? '600' : '400',
                      textTransform: 'capitalize',
                      transition: 'all 0.2s ease'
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
              background: '#1e293b',
              position: 'relative'
            }}>
              {/* Line Numbers */}
              <div style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: '50px',
                height: '100%',
                background: '#0f172a',
                borderRight: '1px solid #334155',
                padding: '20px 0',
                overflow: 'hidden',
                userSelect: 'none'
              }}>
                {(() => {
                  const code = generatePipelineCode(operations, codeLanguage);
                  const lines = typeof code === 'string' ? code.split('\n') : [];
                  return lines.map((_, index) => (
                    <div
                      key={`line-${index}`}
                      style={{
                        padding: '0 12px',
                        height: '20px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        fontSize: '12px',
                        color: '#64748b',
                        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
                        lineHeight: '20px'
                      }}
                    >
                      {index + 1}
                    </div>
                  ));
                })()}
              </div>
              
              {/* Code Content */}
              <div style={{
                marginLeft: '50px',
                padding: '20px',
                overflow: 'auto'
              }}>
                <pre style={{
                  margin: 0,
                  padding: 0,
                  fontSize: '14px',
                  lineHeight: '20px',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
                  background: 'transparent',
                  color: '#e2e8f0',
                  minHeight: '100%',
                  boxSizing: 'border-box',
                  tabSize: 4
                }}>
                  <code style={{
                    background: 'transparent',
                    color: 'inherit',
                    padding: 0,
                    fontSize: 'inherit',
                    fontFamily: 'inherit'
                  }}>
                    {(() => {
                      const code = generatePipelineCode(operations, codeLanguage);
                      if (typeof code !== 'string') return 'Error generating code';
                      
                      return code.split('\n').map((line, index) => {
                        // Basic syntax highlighting simulation
                        let highlightedLine = line;
                        
                        // Highlight comments
                        highlightedLine = highlightedLine.replace(/(#.*$)/gm, '<span style="color: #64748b; font-style: italic;">$1</span>');
                        
                        // Highlight strings
                        highlightedLine = highlightedLine.replace(/(['"`])((?:\\.|(?!\1)[^\\])*?)\1/g, '<span style="color: #10b981;">$&</span>');
                        
                        // Highlight keywords (basic Python keywords)
                        const keywords = ['import', 'from', 'as', 'def', 'return', 'if', 'elif', 'else', 'for', 'in', 'while', 'try', 'except', 'with', 'class', 'pass', 'break', 'continue', 'lambda', 'yield', 'and', 'or', 'not', 'is', 'None', 'True', 'False'];
                        keywords.forEach(keyword => {
                          const regex = new RegExp(`\\b${keyword}\\b`, 'g');
                          highlightedLine = highlightedLine.replace(regex, `<span style="color: #8b5cf6; font-weight: 500;">${keyword}</span>`);
                        });
                        
                        // Highlight function calls
                        highlightedLine = highlightedLine.replace(/(\w+)\s*\(/g, '<span style="color: #3b82f6;">$1</span>(');
                        
                        // Highlight numbers
                        highlightedLine = highlightedLine.replace(/\b(\d+\.?\d*)\b/g, '<span style="color: #f59e0b;">$1</span>');
                        
                        return (
                          <div key={`code-line-${index}`} dangerouslySetInnerHTML={{ __html: highlightedLine || '&nbsp;' }} />
                        );
                      });
                    })()}
                  </code>
                </pre>
              </div>
              
              {/* Copy Button */}
              <button
                onClick={() => {
                  const code = generatePipelineCode(operations, codeLanguage);
                  if (typeof code === 'string') {
                    navigator.clipboard.writeText(code);
                  }
                }}
                style={{
                  position: 'absolute',
                  top: '12px',
                  right: '12px',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  border: '1px solid #334155',
                  background: '#1e293b',
                  color: '#e2e8f0',
                  cursor: 'pointer',
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.2s ease',
                  opacity: 0.8
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.opacity = '1';
                  e.currentTarget.style.background = '#334155';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.opacity = '0.8';
                  e.currentTarget.style.background = '#1e293b';
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                  <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"></path>
                </svg>
                Copy
              </button>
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

      {/* Context Menu */}
      {renderContextMenu()}
    </div>
  );
};

export default DataClean2;