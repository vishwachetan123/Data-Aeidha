export const processUploadedFile = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      try {
        const content = event.target.result;
        let data;
        
        if (file.type === 'application/json') {
          data = JSON.parse(content);
        } else if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
          data = parseCSV(content);
        } else if (
          file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
          file.type === 'application/vnd.ms-excel'
        ) {
          data = parseExcel(content);
        } else {
          data = { content, type: file.type };
        }
        
        resolve(data);
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = reject;
    
    if (file.type === 'application/json' || file.type.includes('text/')) {
      reader.readAsText(file);
    } else {
      reader.readAsArrayBuffer(file);
    }
  });
};

const parseCSV = (csvText) => {
  const lines = csvText.split('\n');
  const headers = lines[0].split(',').map(h => h.trim());
  const data = [];
  
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '') continue;
    
    const values = lines[i].split(',');
    const row = {};
    
    headers.forEach((header, index) => {
      row[header] = values[index] ? values[index].trim() : '';
    });
    
    data.push(row);
  }
  
  return { headers, data };
};

const parseExcel = (buffer) => {
  // Simplified Excel parser - in real app, use a library like xlsx
  return { message: 'Excel parsing would require xlsx library', data: [] };
};

export const generateSampleData = (fileData) => {
  // Generate comprehensive sample data for profiling
  const sampleData = {
    overview: {
      totalRecords: 12500,
      columns: 12,
      qualityScore: 89,
      missingValues: 245,
      uniqueValues: 9850,
      dataSize: '12.5 MB',
      lastUpdated: new Date().toISOString(),
    },
    structure: {
      columns: [
        {
          name: 'customer_id',
          type: 'integer',
          uniqueValues: 12500,
          missingValues: 0,
          completeness: 100,
          sampleValues: [1001, 1002, 1003, 1004, 1005],
          stats: { min: 1001, max: 112500, avg: 56250.5, std: 32456.2 }
        },
        {
          name: 'customer_name',
          type: 'string',
          uniqueValues: 12450,
          missingValues: 50,
          completeness: 99.6,
          sampleValues: ['John Doe', 'Jane Smith', 'Bob Johnson', 'Alice Brown'],
          valueDistribution: [
            { value: 'John', percentage: 15 },
            { value: 'Jane', percentage: 12 },
            { value: 'Robert', percentage: 8 }
          ]
        },
        {
          name: 'email',
          type: 'string',
          uniqueValues: 12500,
          missingValues: 0,
          completeness: 100,
          sampleValues: ['john@example.com', 'jane@example.com'],
          pattern: 'email'
        },
        {
          name: 'age',
          type: 'integer',
          uniqueValues: 58,
          missingValues: 12,
          completeness: 99.9,
          sampleValues: [25, 32, 45, 28, 39],
          stats: { min: 18, max: 75, avg: 42.3, std: 12.5 }
        },
        {
          name: 'income',
          type: 'number',
          uniqueValues: 3450,
          missingValues: 85,
          completeness: 99.3,
          sampleValues: [55000, 75000, 120000, 95000],
          stats: { min: 25000, max: 250000, avg: 87500, std: 45000 }
        },
        {
          name: 'signup_date',
          type: 'date',
          uniqueValues: 365,
          missingValues: 0,
          completeness: 100,
          sampleValues: ['2023-01-15', '2023-02-20', '2023-03-10'],
          stats: { min: '2023-01-01', max: '2023-12-31' }
        },
        {
          name: 'is_active',
          type: 'boolean',
          uniqueValues: 2,
          missingValues: 0,
          completeness: 100,
          sampleValues: [true, false],
          valueDistribution: [
            { value: true, percentage: 85 },
            { value: false, percentage: 15 }
          ]
        },
        {
          name: 'country',
          type: 'string',
          uniqueValues: 25,
          missingValues: 98,
          completeness: 99.2,
          sampleValues: ['USA', 'Canada', 'UK', 'Australia', 'Germany'],
          valueDistribution: [
            { value: 'USA', percentage: 45 },
            { value: 'Canada', percentage: 20 },
            { value: 'UK', percentage: 15 }
          ]
        }
      ],
      dataTypes: {
        string: 4,
        integer: 3,
        number: 2,
        date: 2,
        boolean: 1
      },
      memoryUsage: '12.5 MB',
      primaryKeys: ['customer_id'],
      foreignKeys: ['order_id', 'product_id'],
      constraints: ['NOT NULL: customer_id, email', 'UNIQUE: email']
    },
    relationships: [
      {
        source: 'customers',
        target: 'orders',
        type: 'one-to-many',
        cardinality: '1:N',
        foreignKey: 'customer_id',
        strength: 95
      },
      {
        source: 'orders',
        target: 'products',
        type: 'many-to-many',
        cardinality: 'M:N',
        foreignKey: 'order_id, product_id',
        strength: 88
      },
      {
        source: 'orders',
        target: 'payments',
        type: 'one-to-one',
        cardinality: '1:1',
        foreignKey: 'order_id',
        strength: 92
      },
      {
        source: 'products',
        target: 'categories',
        type: 'many-to-one',
        cardinality: 'M:1',
        foreignKey: 'category_id',
        strength: 85
      }
    ],
    entities: ['customers', 'orders', 'products', 'payments', 'categories'],
    profiling: {
      completeness: 98.5,
      accuracy: 94.2,
      consistency: 91.8,
      uniqueness: 96.7,
      validity: 93.4,
      timeliness: 89.5
    },
    anomalies: [
      { type: 'duplicate_emails', count: 45, severity: 'high' },
      { type: 'invalid_ages', count: 23, severity: 'medium' },
      { type: 'outlier_incomes', count: 18, severity: 'low' },
      { type: 'missing_countries', count: 98, severity: 'medium' }
    ],
    patterns: {
      email: { count: 12500, validity: 99.8 },
      phone: { count: 12450, validity: 97.5 },
      date: { count: 12500, validity: 99.9 },
      currency: { count: 8500, validity: 98.2 }
    }
  };
  
  return sampleData;
};

export const analyzeDataQuality = (data) => {
  const analysis = {
    completeness: Math.floor(Math.random() * 20) + 80,
    accuracy: Math.floor(Math.random() * 20) + 80,
    consistency: Math.floor(Math.random() * 20) + 80,
    uniqueness: Math.floor(Math.random() * 20) + 80,
    validity: Math.floor(Math.random() * 20) + 80,
    timeliness: Math.floor(Math.random() * 20) + 80
  };
  
  analysis.overall = Math.round(
    Object.values(analysis).reduce((a, b) => a + b, 0) / Object.values(analysis).length
  );
  
  return analysis;
};

export const generateExportData = (data, format) => {
  const exportData = {
    metadata: {
      exportDate: new Date().toISOString(),
      format: format,
      records: data.overview?.totalRecords || 0,
      columns: data.overview?.columns || 0
    },
    overview: data.overview,
    structure: data.structure,
    relationships: data.relationships,
    profiling: data.profiling,
    anomalies: data.anomalies,
    patterns: data.patterns
  };
  
  return exportData;
};