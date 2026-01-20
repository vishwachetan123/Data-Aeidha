export const sampleDataset = {
  overview: {
    totalRecords: 12500,
    columns: 12,
    qualityScore: 89,
    missingValues: 245,
    uniqueValues: 9850,
    dataSize: '12.5 MB',
    lastUpdated: '2024-01-15T10:30:00Z',
    processedAt: '2024-01-15T10:35:00Z'
  },
  structure: {
    columns: [
      {
        name: 'id',
        type: 'integer',
        uniqueValues: 12500,
        missingValues: 0,
        completeness: 100,
        sampleValues: [1, 2, 3, 4, 5],
        stats: { min: 1, max: 12500, avg: 6250.5, std: 3608.2 },
        description: 'Primary key identifier'
      },
      {
        name: 'name',
        type: 'string',
        uniqueValues: 12450,
        missingValues: 50,
        completeness: 99.6,
        sampleValues: ['John Smith', 'Emma Johnson', 'Michael Brown', 'Sarah Davis'],
        valueDistribution: [
          { value: 'John', percentage: 8.5 },
          { value: 'Michael', percentage: 6.2 },
          { value: 'David', percentage: 5.8 },
          { value: 'Sarah', percentage: 4.9 },
          { value: 'Emma', percentage: 4.7 }
        ],
        description: 'Customer full name'
      },
      {
        name: 'email',
        type: 'string',
        uniqueValues: 12500,
        missingValues: 0,
        completeness: 100,
        sampleValues: ['john.smith@email.com', 'emma.johnson@email.com'],
        pattern: 'email',
        description: 'Email address'
      },
      {
        name: 'phone',
        type: 'string',
        uniqueValues: 12480,
        missingValues: 20,
        completeness: 99.8,
        sampleValues: ['+1-555-0100', '+1-555-0101'],
        pattern: 'phone',
        description: 'Phone number'
      },
      {
        name: 'age',
        type: 'integer',
        uniqueValues: 58,
        missingValues: 12,
        completeness: 99.9,
        sampleValues: [25, 32, 45, 28, 39],
        stats: { min: 18, max: 75, avg: 42.3, std: 12.5 },
        description: 'Age in years'
      },
      {
        name: 'gender',
        type: 'string',
        uniqueValues: 3,
        missingValues: 45,
        completeness: 99.6,
        sampleValues: ['Male', 'Female', 'Other'],
        valueDistribution: [
          { value: 'Male', percentage: 52 },
          { value: 'Female', percentage: 46 },
          { value: 'Other', percentage: 2 }
        ],
        description: 'Gender identity'
      },
      {
        name: 'salary',
        type: 'number',
        uniqueValues: 3450,
        missingValues: 85,
        completeness: 99.3,
        sampleValues: [55000.50, 75000.00, 120000.75, 95000.25],
        stats: { min: 25000, max: 250000, avg: 87500.5, std: 45000.2 },
        description: 'Annual salary in USD'
      },
      {
        name: 'signup_date',
        type: 'date',
        uniqueValues: 365,
        missingValues: 0,
        completeness: 100,
        sampleValues: ['2023-01-15', '2023-02-20', '2023-03-10'],
        stats: { min: '2023-01-01', max: '2023-12-31' },
        description: 'Account creation date'
      },
      {
        name: 'last_login',
        type: 'datetime',
        uniqueValues: 12480,
        missingValues: 20,
        completeness: 99.8,
        sampleValues: ['2024-01-15T10:30:00Z', '2024-01-14T15:45:00Z'],
        description: 'Last login timestamp'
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
        ],
        description: 'Active account status'
      },
      {
        name: 'country',
        type: 'string',
        uniqueValues: 25,
        missingValues: 98,
        completeness: 99.2,
        sampleValues: ['United States', 'Canada', 'United Kingdom', 'Australia', 'Germany'],
        valueDistribution: [
          { value: 'United States', percentage: 45 },
          { value: 'Canada', percentage: 20 },
          { value: 'United Kingdom', percentage: 15 },
          { value: 'Australia', percentage: 8 },
          { value: 'Germany', percentage: 5 }
        ],
        description: 'Country of residence'
      },
      {
        name: 'preferences',
        type: 'object',
        uniqueValues: 12450,
        missingValues: 50,
        completeness: 99.6,
        sampleValues: ['{"theme": "dark", "notifications": true}', '{"theme": "light", "language": "en"}'],
        description: 'User preferences JSON'
      }
    ],
    dataTypes: {
      string: 5,
      integer: 3,
      number: 1,
      date: 1,
      datetime: 1,
      boolean: 1,
      object: 1
    },
    memoryUsage: '12.5 MB',
    primaryKeys: ['id'],
    foreignKeys: ['customer_id', 'order_id', 'product_id'],
    constraints: [
      'NOT NULL: id, email',
      'UNIQUE: id, email',
      'CHECK: age >= 18',
      'FOREIGN KEY: customer_id REFERENCES customers(id)'
    ],
    indexes: ['id', 'email', 'country']
  },
  relationships: [
    {
      source: 'customers',
      target: 'orders',
      type: 'one-to-many',
      cardinality: '1:N',
      foreignKey: 'customer_id',
      strength: 95,
      description: 'Customer can have multiple orders'
    },
    {
      source: 'orders',
      target: 'order_items',
      type: 'one-to-many',
      cardinality: '1:N',
      foreignKey: 'order_id',
      strength: 98,
      description: 'Order contains multiple items'
    },
    {
      source: 'products',
      target: 'order_items',
      type: 'one-to-many',
      cardinality: '1:N',
      foreignKey: 'product_id',
      strength: 92,
      description: 'Product appears in multiple order items'
    },
    {
      source: 'orders',
      target: 'payments',
      type: 'one-to-one',
      cardinality: '1:1',
      foreignKey: 'order_id',
      strength: 96,
      description: 'Each order has one payment'
    },
    {
      source: 'customers',
      target: 'addresses',
      type: 'one-to-many',
      cardinality: '1:N',
      foreignKey: 'customer_id',
      strength: 88,
      description: 'Customer can have multiple addresses'
    },
    {
      source: 'products',
      target: 'categories',
      type: 'many-to-one',
      cardinality: 'M:1',
      foreignKey: 'category_id',
      strength: 85,
      description: 'Products belong to categories'
    },
    {
      source: 'categories',
      target: 'departments',
      type: 'many-to-one',
      cardinality: 'M:1',
      foreignKey: 'department_id',
      strength: 90,
      description: 'Categories belong to departments'
    }
  ],
  entities: [
    'customers',
    'orders',
    'order_items',
    'products',
    'payments',
    'addresses',
    'categories',
    'departments',
    'reviews',
    'inventory'
  ],
  profiling: {
    completeness: 98.5,
    accuracy: 94.2,
    consistency: 91.8,
    uniqueness: 96.7,
    validity: 93.4,
    timeliness: 89.5,
    overall: 94.0
  },
  anomalies: [
    {
      type: 'duplicate_emails',
      count: 45,
      severity: 'high',
      description: 'Multiple customers sharing same email',
      impact: 'Data integrity compromised',
      resolution: 'Merge duplicate records'
    },
    {
      type: 'invalid_ages',
      count: 23,
      severity: 'medium',
      description: 'Age values outside valid range (18-120)',
      impact: 'Analytics accuracy affected',
      resolution: 'Validate and correct age values'
    },
    {
      type: 'outlier_incomes',
      count: 18,
      severity: 'low',
      description: 'Extreme salary values detected',
      impact: 'Statistical analysis skewed',
      resolution: 'Review and flag outliers'
    },
    {
      type: 'missing_countries',
      count: 98,
      severity: 'medium',
      description: 'Country field empty for some records',
      impact: 'Geographic analysis incomplete',
      resolution: 'Impute missing values'
    },
    {
      type: 'format_issues',
      count: 12,
      severity: 'low',
      description: 'Inconsistent date formats',
      impact: 'Date parsing errors',
      resolution: 'Standardize date formats'
    }
  ],
  patterns: {
    email: {
      count: 12500,
      validity: 99.8,
      format: 'RFC 5322',
      examples: ['user@domain.com', 'first.last@company.co.uk']
    },
    phone: {
      count: 12450,
      validity: 97.5,
      format: 'E.164',
      examples: ['+15551234567', '+441234567890']
    },
    date: {
      count: 12500,
      validity: 99.9,
      format: 'ISO 8601',
      examples: ['2024-01-15', '2024-01-15T10:30:00Z']
    },
    currency: {
      count: 8500,
      validity: 98.2,
      format: 'USD',
      examples: ['$1,234.56', 'USD 1234.56']
    },
    url: {
      count: 4500,
      validity: 96.8,
      format: 'RFC 3986',
      examples: ['https://example.com', 'http://sub.domain.co.uk/path']
    },
    postal_code: {
      count: 12400,
      validity: 95.4,
      format: 'Various',
      examples: ['90210', 'M5V 2T6', 'SW1A 1AA']
    }
  },
  statistics: {
    numeric_stats: {
      age: { mean: 42.3, median: 41, mode: 38, std_dev: 12.5, variance: 156.25 },
      salary: { mean: 87500, median: 82000, mode: 75000, std_dev: 45000, variance: 2025000000 }
    },
    categorical_stats: {
      country: {
        top_values: [
          { value: 'United States', count: 5625, percentage: 45 },
          { value: 'Canada', count: 2500, percentage: 20 },
          { value: 'United Kingdom', count: 1875, percentage: 15 }
        ],
        entropy: 2.15,
        gini: 0.28
      }
    },
    temporal_stats: {
      signup_date: {
        earliest: '2023-01-01',
        latest: '2023-12-31',
        frequency: 'daily',
        trend: 'increasing'
      }
    }
  }
};