// src/pages/PreModelling.js
import './pre_modelling.css';
import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Statistic, 
  Timeline, 
  Alert, 
  Form, 
  Input, 
  Select, 
  DatePicker, 
  Button, 
  message, 
  Space, 
  Steps, 
  Progress, 
  Table, 
  Tag, 
  Modal, 
  Typography,
  Tabs,
  Divider,
  Spin
} from 'antd';
import {
  DashboardOutlined,
  SettingOutlined,
  PlayCircleOutlined,
  CheckCircleOutlined,
  FileTextOutlined,
  StopOutlined,
  ReloadOutlined,
  DownloadOutlined,
  EyeOutlined,
  ExclamationCircleOutlined,
  ClockCircleOutlined,
  DatabaseOutlined,
  LineChartOutlined,
  CloudOutlined,
  WarningOutlined
} from '@ant-design/icons';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts';
import moment from 'moment';

const { Option } = Select;
const { Step } = Steps;
const { Text, Title } = Typography;
const { TabPane } = Tabs;

const PreModelling = () => {
  // State Management
  const [form] = Form.useForm();
  const [currentPipelineId, setCurrentPipelineId] = useState(null);
  const [previewModal, setPreviewModal] = useState({ visible: false, data: null });
  const [activeTab, setActiveTab] = useState('1');
  const [isLoading, setIsLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  // Mock Configuration Data
  const mockConfig = {
    bucket_name: "dev-amer-restricted-analyt-smartp-data-bkt",
    datal_project_id: "dev-amer-analyt-datal-svc-06",
    project_id: "",
    smartp: "dev-amer-analyt-smartp-svc-80",
    min_modeling_date: "2019-12-31",
    countries: ["CO", "CL", "EC"],
    business_unit: "WACAM"
  };

  const mockEnvironments = {
    buckets: [
      "dev-amer-restricted-analyt-smartp-data-bkt",
      "qa-amer-restricted-analyt-smartp-data-bkt",
      "prd-amer-restricted-analyt-smartp-data-bkt"
    ],
    datal_project_ids: [
      "dev-amer-analyt-datal-svc-06",
      "qa-amer-analyt-datal-svc-bd",
      "prd-amer-analyt-datal-svc-80"
    ],
    smartp_services: [
      "dev-amer-analyt-smartp-svc-80",
      "qa-amer-analyt-smartp-svc-80",
      "prd-amer-analyt-smartp-svc-80"
    ]
  };

  const mockPipelineHistory = [
    {
      pipeline_id: "abc123def456",
      status: "completed",
      created_at: "2024-01-15T10:30:00Z",
      total_records: 1234567,
      version: "v3"
    },
    {
      pipeline_id: "def456ghi789",
      status: "completed",
      created_at: "2024-01-14T09:15:00Z",
      total_records: 1198432,
      version: "v2"
    },
    {
      pipeline_id: "ghi789jkl012",
      status: "failed",
      created_at: "2024-01-13T14:45:00Z",
      total_records: null,
      version: "v1"
    },
    {
      pipeline_id: "jkl012mno345",
      status: "completed",
      created_at: "2024-01-12T16:20:00Z",
      total_records: 1156789,
      version: "v1"
    }
  ];

  const mockMetrics = {
    total_records: 1234567,
    date_range: { start: "2020-01-01", end: "2024-12-31" },
    unique_products: 456,
    market_distribution: { CO: 45.0, CL: 35.0, EC: 20.0 },
    null_counts: {
      AvgPriceperUnitCalculated: 12345,
      PricePerUnit_Computed: 8901,
      PricePerVolume_Computed: 5678
    },
    price_validation: {
      before_fill: { null_avg_prices: 12345, null_unit_prices: 8901 },
      after_fill: { remaining_nulls: 234, fill_success_rate: 98.1 }
    }
  };

  const mockTrendData = [
    { month: 'Jan', records: 95000, quality: 96.5 },
    { month: 'Feb', records: 102000, quality: 97.2 },
    { month: 'Mar', records: 108000, quality: 98.1 },
    { month: 'Apr', records: 115000, quality: 97.8 },
    { month: 'May', records: 123000, quality: 98.5 },
    { month: 'Jun', records: 118000, quality: 98.9 }
  ];

  const mockNullAnalysis = {
    columns: [
      { name: "AvgPriceperUnitCalculated", null_count: 12345, null_percentage: 1.0 },
      { name: "PricePerUnit_Computed", null_count: 8901, null_percentage: 0.7 },
      { name: "PricePerVolume_Computed", null_count: 5678, null_percentage: 0.5 },
      { name: "weighted_distribution_out_of_stock", null_count: 3456, null_percentage: 0.3 },
      { name: "selling_weighted_distribution", null_count: 2345, null_percentage: 0.2 }
    ]
  };

  const mockFiles = [
    {
      file_name: "ADS_Intermediate_AXCXP_For_RollUp.csv",
      file_path: "gs://bucket/de/WACAM/intermediate/v3/",
      file_size: 52428800,
      created_at: "2024-01-15T10:30:00Z",
      status: "completed"
    },
    {
      file_name: "RolledUp_ADS_CxP_Level.csv",
      file_path: "gs://bucket/de/WACAM/rolledup/v3/",
      file_size: 31457280,
      created_at: "2024-01-15T10:30:00Z",
      status: "completed"
    },
    {
      file_name: "NullAvgPriceData_AXCXP.csv",
      file_path: "gs://bucket/de/WACAM/intermediate/v3/",
      file_size: 1048576,
      created_at: "2024-01-15T10:30:00Z",
      status: "completed"
    }
  ];

  const mockPipelineStatus = currentPipelineId ? {
    pipeline_id: currentPipelineId,
    status: "running",
    steps: [
      { 
        step_name: "Data Extraction", 
        status: "completed", 
        progress: 100, 
        message: "Successfully extracted 1.2M records" 
      },
      { 
        step_name: "Data Transformation", 
        status: "running", 
        progress: 65, 
        message: "Processing price calculations..." 
      },
      { 
        step_name: "Quality Checks", 
        status: "pending", 
        progress: 0, 
        message: "Waiting for transformation" 
      },
      { 
        step_name: "Output Generation", 
        status: "pending", 
        progress: 0, 
        message: "Waiting for quality checks" 
      }
    ],
    created_at: new Date().toISOString(),
    total_records: 1234567,
    version: "v4"
  } : null;

  // Event Handlers
  const onFinish = (values) => {
    setIsLoading(true);
    setTimeout(() => {
      message.success('Configuration updated successfully');
      setIsLoading(false);
    }, 1500);
  };

  const loadDefaults = () => {
    form.setFieldsValue({
      ...mockConfig,
      min_modeling_date: moment(mockConfig.min_modeling_date),
    });
    message.success('Default configuration loaded');
  };

  const startPipeline = () => {
    const newPipelineId = 'pipeline_' + Date.now();
    setCurrentPipelineId(newPipelineId);
    setActiveTab('2');
    message.success('Pipeline started successfully');
  };

  const stopPipeline = () => {
    setCurrentPipelineId(null);
    message.warning('Pipeline stopped');
  };

  const downloadFile = (fileName) => {
    message.info(`Downloading ${fileName}...`);
    const link = document.createElement('a');
    link.href = '#';
    link.download = fileName;
    link.click();
  };

  const previewFile = (fileName) => {
    const mockPreviewData = {
      columns: ['Business_Unit', 'Market', 'Channel_Retailer', 'Date', 'Dependent', 'AvgPriceperUnitCalculated'],
      data: [
        ['WACAM', 'CO', 'Traditional', '2024-01-01', 1000.0, 15.50],
        ['WACAM', 'CL', 'Traditional', '2024-01-01', 1500.0, 18.75],
        ['WACAM', 'EC', 'Traditional', '2024-01-01', 1200.0, 16.25],
        ['WACAM', 'CO', 'Modern', '2024-01-01', 800.0, 17.00],
        ['WACAM', 'CL', 'Modern', '2024-01-01', 950.0, 19.50]
      ],
      total_rows: 1234567
    };
    setPreviewModal({ visible: true, data: mockPreviewData });
  };

  const downloadNullReport = () => {
    message.info('Downloading null price report...');
    const link = document.createElement('a');
    link.href = '#';
    link.download = 'null_price_report.csv';
    link.click();
  };

  const refetch = () => {
    setPageLoading(true);
    setTimeout(() => {
      setPageLoading(false);
      message.info('Data refreshed successfully');
    }, 1000);
  };

  // Utility Functions
  const getStepStatus = (status) => {
    const statusMap = {
      'completed': 'finish',
      'running': 'process',
      'failed': 'error'
    };
    return statusMap[status] || 'wait';
  };

  const getStatusColor = (status) => {
    const colorMap = {
      'completed': 'success',
      'running': 'processing',
      'failed': 'error'
    };
    return colorMap[status] || 'default';
  };

  const getStatusIcon = (status) => {
    const iconMap = {
      'completed': <CheckCircleOutlined />,
      'running': <ClockCircleOutlined />,
      'failed': <ExclamationCircleOutlined />
    };
    return iconMap[status] || <ClockCircleOutlined />;
  };

  // Data Processing
  const recentPipelines = mockPipelineHistory.slice(0, 5);
  const lastPipeline = mockPipelineHistory[0];
  const marketData = Object.entries(mockMetrics.market_distribution).map(([key, value]) => ({
    name: key,
    value: value,
  }));

  const successRate = mockPipelineHistory.length ? 
    (mockPipelineHistory.filter(p => p.status === 'completed').length / mockPipelineHistory.length * 100) : 0;

  // Table Column Definitions
  const historyColumns = [
    {
      title: 'Pipeline ID',
      dataIndex: 'pipeline_id',
      key: 'pipeline_id',
      width: 120,
      render: (text) => (
        <Text code className="pipeline-id">
          {text.substring(0, 8)}...
        </Text>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => (
        <Tag 
          color={getStatusColor(status)} 
          icon={getStatusIcon(status)}
          className="status-tag"
        >
          {status.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Created At',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 150,
      render: (date) => (
        <Text className="date-text">
          {new Date(date).toLocaleDateString()}
        </Text>
      ),
    },
    {
      title: 'Records',
      dataIndex: 'total_records',
      key: 'total_records',
      width: 100,
      render: (records) => (
        <Text strong className="records-text">
          {records ? (records / 1000000).toFixed(1) + 'M' : '-'}
        </Text>
      ),
    },
    {
      title: 'Version',
      dataIndex: 'version',
      key: 'version',
      width: 80,
      render: (version) => (
        <Tag color="purple" className="version-tag">
          {version}
        </Tag>
      ),
    },
  ];

  const nullColumns = [
    {
      title: 'Column Name',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      render: (name) => <Text code>{name}</Text>,
    },
    {
      title: 'Null Count',
      dataIndex: 'null_count',
      key: 'null_count',
      width: 120,
      render: (count) => (
        <Text strong style={{ color: count > 10000 ? '#ff4d4f' : '#9c27b0' }}>
          {count.toLocaleString()}
        </Text>
      ),
    },
    {
      title: 'Null %',
      dataIndex: 'null_percentage',
      key: 'null_percentage',
      width: 150,
      render: (percentage) => (
        <Progress 
          percent={percentage} 
          size="small" 
          status={percentage > 5 ? 'exception' : percentage > 2 ? 'active' : 'success'}
          strokeColor={percentage > 5 ? '#ff4d4f' : percentage > 2 ? '#faad14' : '#9c27b0'}
        />
      ),
    },
  ];

  const fileColumns = [
    {
      title: 'File Name',
      dataIndex: 'file_name',
      key: 'file_name',
      width: 250,
      render: (name) => (
        <Text strong className="file-name">
          <FileTextOutlined style={{ marginRight: 8, color: '#9c27b0' }} />
          {name}
        </Text>
      ),
    },
    {
      title: 'Size',
      dataIndex: 'file_size',
      key: 'file_size',
      width: 80,
      render: (size) => (
        <Text className="file-size">
          {(size / 1024 / 1024).toFixed(1)} MB
        </Text>
      ),
    },
    {
      title: 'Created',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 120,
      render: (date) => (
        <Text className="date-text">
          {new Date(date).toLocaleDateString()}
        </Text>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => (
        <Tag 
          color={status === 'completed' ? 'success' : 'processing'}
          icon={getStatusIcon(status)}
        >
          {status.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 150,
      render: (_, record) => (
        <Space size="small">
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => previewFile(record.file_name)}
            className="action-btn preview-btn"
          >
            Preview
          </Button>
          <Button
            size="small"
            type="primary"
            icon={<DownloadOutlined />}
            onClick={() => downloadFile(record.file_name)}
            className="action-btn download-btn"
          >
            Download
          </Button>
        </Space>
      ),
    },
  ];

  const previewColumns = previewModal.data?.columns?.map(col => ({
    title: col,
    dataIndex: col,
    key: col,
    render: (text) => <Text>{text}</Text>
  })) || [];

  const previewData = previewModal.data?.data?.map((row, index) => {
    const obj = { key: index };
    previewModal.data.columns.forEach((col, colIndex) => {
      obj[col] = row[colIndex];
    });
    return obj;
  }) || [];

  // Color Palette - Purple Theme
  const COLORS = ['#9c27b0', '#673ab7', '#3f51b5', '#2196f3', '#00bcd4'];

  // Effects
  useEffect(() => {
    form.setFieldsValue({
      ...mockConfig,
      min_modeling_date: moment(mockConfig.min_modeling_date),
    });
    
    // Simulate initial loading
    setTimeout(() => {
      setPageLoading(false);
    }, 1000);
  }, [form]);

  // Loading State
  if (pageLoading) {
    return (
      <div className="loading-container">
        <Spin size="large" />
        <p>Loading Control Center...</p>
      </div>
    );
  }

  // Main Render
  return (
    <div className="pre-modelling-container">
      {/* Header Section */}
      <div className="page-header">
        <Title level={1} className="page-title">
          <DatabaseOutlined className="title-icon" />
          Data Processing Control Center
        </Title>
        <Text className="page-subtitle">
          Manage and monitor your pipeline operations
        </Text>
      </div>

      {/* KPI Statistics Section */}
      <div className="kpi-section">
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={6}>
            <Card className="kpi-card kpi-primary" hoverable>
              <Statistic
                title="Total Records"
                value={mockMetrics.total_records}
                formatter={(value) => (value / 1000000).toFixed(1) + 'M'}
                prefix={<DatabaseOutlined />}
                valueStyle={{ color: '#9c27b0', fontSize: '24px' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card className="kpi-card kpi-success" hoverable>
              <Statistic
                title="Runs Today"
                value={mockPipelineHistory.filter(p => 
                  new Date(p.created_at).toDateString() === new Date().toDateString()
                ).length}
                prefix={<PlayCircleOutlined />}
                valueStyle={{ color: '#673ab7', fontSize: '24px' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card className="kpi-card kpi-warning" hoverable>
              <Statistic
                title="Success Rate"
                value={successRate}
                suffix="%"
                precision={1}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: '#3f51b5', fontSize: '24px' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card className="kpi-card kpi-info" hoverable>
              <Statistic
                title="Quality Score"
                value={mockMetrics.price_validation.after_fill.fill_success_rate}
                suffix="%"
                precision={1}
                prefix={<LineChartOutlined />}
                valueStyle={{ color: '#2196f3', fontSize: '24px' }}
              />
            </Card>
          </Col>
        </Row>
      </div>

      {/* Main Content Area */}
      <div className="content-wrapper">
        <Tabs 
          activeKey={activeTab} 
          onChange={setActiveTab} 
          size="large"
          className="main-tabs"
          type="card"
        >
          
          {/* Dashboard Tab */}
          <TabPane 
            tab={
              <span className="tab-label">
                <DashboardOutlined />
                Dashboard
              </span>
            } 
            key="1"
          >
            <div className="tab-content-area">
              <Row gutter={[20, 20]}>
                <Col xs={24} xl={12}>
                  <Card 
                    title={
                      <span className="card-title">
                        <CheckCircleOutlined />
                        System Status
                      </span>
                    } 
                    className="dashboard-card"
                    extra={
                      <Button 
                        type="text" 
                        icon={<ReloadOutlined />} 
                        onClick={refetch}
                        className="refresh-btn"
                      />
                    }
                  >
                    {lastPipeline && (
                      <Alert
                        message={`Last Pipeline: ${lastPipeline.status.toUpperCase()}`}
                        description={`Executed at ${new Date(lastPipeline.created_at).toLocaleString()}`}
                        type={lastPipeline.status === 'completed' ? 'success' : 
                              lastPipeline.status === 'failed' ? 'error' : 'info'}
                        className="status-alert"
                        showIcon
                      />
                    )}
                    
                    <Divider />
                    
                    <div className="system-info">
                      <Title level={5} className="section-title">System Information</Title>
                      <div className="info-list">
                        <div className="info-item">
                          <Text strong>Markets:</Text>
                          <Text>CO, CL, EC</Text>
                        </div>
                        <div className="info-item">
                          <Text strong>Business Unit:</Text>
                          <Text>WACAM</Text>
                        </div>
                        <div className="info-item">
                          <Text strong>Data Range:</Text>
                          <Text>{mockMetrics.date_range.start} to {mockMetrics.date_range.end}</Text>
                        </div>
                        <div className="info-item">
                          <Text strong>Products:</Text>
                          <Text>{mockMetrics.unique_products}</Text>
                        </div>
                      </div>
                    </div>
                  </Card>
                </Col>
                
                <Col xs={24} xl={12}>
                  <Card 
                    title={
                      <span className="card-title">
                        <ClockCircleOutlined />
                        Recent Activity
                      </span>
                    } 
                    className="dashboard-card"
                  >
                    <Timeline className="activity-timeline">
                      {recentPipelines.map((pipeline, index) => (
                        <Timeline.Item
                          key={pipeline.pipeline_id}
                          dot={
                            <div className={`timeline-dot ${pipeline.status}`}>
                              {getStatusIcon(pipeline.status)}
                            </div>
                          }
                          color={pipeline.status === 'completed' ? '#9c27b0' : 
                                 pipeline.status === 'failed' ? '#f44336' : '#673ab7'}
                        >
                          <div className="timeline-content">
                            <Text strong>Pipeline {pipeline.pipeline_id.substring(0, 8)}...</Text>
                            <div className="timeline-meta">
                              <Text type="secondary">
                                {new Date(pipeline.created_at).toLocaleDateString()}
                              </Text>
                              <Tag color={getStatusColor(pipeline.status)} size="small">
                                {pipeline.status}
                              </Tag>
                            </div>
                            {pipeline.total_records && (
                              <Text type="secondary">
                                {(pipeline.total_records / 1000000).toFixed(1)}M records
                              </Text>
                            )}
                          </div>
                        </Timeline.Item>
                      ))}
                    </Timeline>
                  </Card>
                </Col>
              </Row>

              <Row gutter={[20, 20]} style={{ marginTop: 20 }}>
                <Col xs={24}>
                  <Card 
                    title={
                      <span className="card-title">
                        <LineChartOutlined />
                        Performance Trends
                      </span>
                    } 
                    className="dashboard-card chart-card"
                  >
                    <ResponsiveContainer width="100%" height={280}>
                      <AreaChart data={mockTrendData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis yAxisId="left" />
                        <YAxis yAxisId="right" orientation="right" />
                        <Tooltip />
                        <Area 
                          yAxisId="left"
                          type="monotone" 
                          dataKey="records" 
                          stroke="#9c27b0" 
                          fill="#9c27b0" 
                          fillOpacity={0.3}
                        />
                        <Line 
                          yAxisId="right"
                          type="monotone" 
                          dataKey="quality" 
                          stroke="#673ab7" 
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </Card>
                </Col>
              </Row>
            </div>
          </TabPane>

          {/* Pipeline Tab */}
          <TabPane 
            tab={
              <span className="tab-label">
                <PlayCircleOutlined />
                Pipeline
              </span>
            } 
            key="2"
          >
            <div className="tab-content-area">
              <Card 
                title={
                  <span className="card-title">
                    <PlayCircleOutlined />
                    Pipeline Control
                  </span>
                } 
                className="control-card"
              >
                <div className="control-section">
                  <Space size="middle" className="control-buttons">
                    <Button
                      type="primary"
                      size="large"
                      icon={<PlayCircleOutlined />}
                      onClick={startPipeline}
                      loading={isLoading}
                      disabled={mockPipelineStatus?.status === 'running'}
                      className="control-btn start-btn"
                    >
                      Start Pipeline
                    </Button>
                    <Button
                      danger
                      size="large"
                      icon={<StopOutlined />}
                      onClick={stopPipeline}
                      disabled={!currentPipelineId || mockPipelineStatus?.status !== 'running'}
                      className="control-btn stop-btn"
                    >
                      Stop Pipeline
                    </Button>
                    <Button
                      size="large"
                      icon={<ReloadOutlined />}
                      onClick={refetch}
                      className="control-btn refresh-btn"
                    >
                      Refresh
                    </Button>
                  </Space>
                </div>
              </Card>

              {mockPipelineStatus && (
                <Card 
                  title={
                    <span className="card-title">
                      <ClockCircleOutlined />
                      Current Pipeline Status
                    </span>
                  } 
                  className="status-card"
                >
                  <Alert
                    message={`Pipeline ${mockPipelineStatus.pipeline_id.substring(0, 8)}... is ${mockPipelineStatus.status}`}
                    type={mockPipelineStatus.status === 'completed' ? 'success' : 
                          mockPipelineStatus.status === 'failed' ? 'error' : 'info'}
                    className="pipeline-status-alert"
                    showIcon
                  />
                  
                  <div className="pipeline-progress">
                    <Steps 
                      current={mockPipelineStatus.steps.findIndex(step => step.status === 'running')}
                      className="pipeline-steps"
                      size="small"
                    >
                      {mockPipelineStatus.steps.map((step, index) => (
                        <Step
                          key={index}
                          title={step.step_name}
                          status={getStepStatus(step.status)}
                          description={step.message}
                          icon={step.status === 'running' ? <Spin size="small" /> : undefined}
                        />
                      ))}
                    </Steps>
                  </div>

                  <div className="pipeline-metadata">
                    <Row gutter={[16, 16]}>
                      <Col span={8}>
                        <Statistic
                          title="Total Records"
                          value={mockPipelineStatus.total_records}
                          formatter={(value) => (value / 1000000).toFixed(1) + 'M'}
                        />
                      </Col>
                      <Col span={8}>
                        <Statistic
                          title="Version"
                          value={mockPipelineStatus.version}
                        />
                      </Col>
                      <Col span={8}>
                        <Statistic
                          title="Started"
                          value={new Date(mockPipelineStatus.created_at).toLocaleTimeString()}
                        />
                      </Col>
                    </Row>
                  </div>
                </Card>
              )}

              <Card 
                title={
                  <span className="card-title">
                    <FileTextOutlined />
                    Pipeline History
                  </span>
                } 
                className="history-card"
              >
                <div className="table-container">
                  <Table
                    dataSource={mockPipelineHistory}
                    columns={historyColumns}
                    rowKey="pipeline_id"
                    pagination={{ 
                      pageSize: 8,
                      showSizeChanger: false,
                      showQuickJumper: false,
                      showTotal: (total, range) => `${range[0]}-${range[1]} of ${total}`
                    }}
                    size="small"
                    scroll={{ x: 600 }}
                  />
                </div>
              </Card>
            </div>
          </TabPane>

          {/* Configuration Tab */}
          <TabPane 
            tab={
              <span className="tab-label">
                <SettingOutlined />
                Configuration
              </span>
            } 
            key="3"
          >
            <div className="tab-content-area">
              <Card 
                title={
                  <span className="card-title">
                    <SettingOutlined />
                    Environment Settings
                  </span>
                } 
                className="config-card"
              >
                <Form
                  form={form}
                  layout="vertical"
                  onFinish={onFinish}
                  className="config-form"
                  size="large"
                >
                  <Row gutter={[20, 0]}>
                    <Col xs={24} lg={12}>
                      <Form.Item
                        name="bucket_name"
                        label="Bucket Name"
                        rules={[{ required: true, message: 'Please select bucket name' }]}
                      >
                        <Select placeholder="Select bucket" className="form-select">
                          {mockEnvironments.buckets.map(bucket => (
                            <Option key={bucket} value={bucket}>{bucket}</Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col xs={24} lg={12}>
                      <Form.Item
                        name="datal_project_id"
                        label="Data Project ID"
                        rules={[{ required: true, message: 'Please select data project ID' }]}
                      >
                        <Select placeholder="Select data project ID" className="form-select">
                          {mockEnvironments.datal_project_ids.map(id => (
                            <Option key={id} value={id}>{id}</Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                  </Row>

                  <Row gutter={[20, 0]}>
                    <Col xs={24} lg={12}>
                      <Form.Item
                        name="project_id"
                        label="Project ID"
                      >
                        <Input placeholder="Enter project ID" className="form-input" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} lg={12}>
                      <Form.Item
                        name="smartp"
                        label="SmartP Service"
                        rules={[{ required: true, message: 'Please select SmartP service' }]}
                      >
                        <Select placeholder="Select SmartP service" className="form-select">
                          {mockEnvironments.smartp_services.map(service => (
                            <Option key={service} value={service}>{service}</Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                  </Row>

                  <Row gutter={[20, 0]}>
                    <Col xs={24} lg={12}>
                      <Form.Item
                        name="min_modeling_date"
                        label="Minimum Modeling Date"
                        rules={[{ required: true, message: 'Please select minimum modeling date' }]}
                      >
                        <DatePicker 
                          style={{ width: '100%' }} 
                          className="form-datepicker"
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} lg={12}>
                      <Form.Item
                        name="business_unit"
                        label="Business Unit"
                        rules={[{ required: true, message: 'Please enter business unit' }]}
                      >
                        <Input placeholder="Enter business unit" className="form-input" />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Form.Item
                    name="countries"
                    label="Countries"
                    rules={[{ required: true, message: 'Please select countries' }]}
                  >
                    <Select 
                      mode="multiple" 
                      placeholder="Select countries"
                      className="form-select"
                    >
                      <Option value="CO">Colombia</Option>
                      <Option value="CL">Chile</Option>
                      <Option value="EC">Ecuador</Option>
                    </Select>
                  </Form.Item>

                  <Divider />

                  <Form.Item className="form-actions">
                    <Space size="middle">
                      <Button 
                        type="primary" 
                        htmlType="submit"
                        loading={isLoading}
                        size="large"
                        className="action-btn primary-btn"
                      >
                        Save Configuration
                      </Button>
                      <Button 
                        onClick={loadDefaults}
                        size="large"
                        className="action-btn secondary-btn"
                      >
                        Load Defaults
                      </Button>
                    </Space>
                  </Form.Item>
                </Form>
              </Card>
            </div>
          </TabPane>

          {/* Data Quality Tab */}
          <TabPane 
            tab={
              <span className="tab-label">
                <CheckCircleOutlined />
                Data Quality
              </span>
            } 
            key="4"
          >
            <div className="tab-content-area">
              <Row gutter={[20, 20]}>
                <Col xs={24} lg={12}>
                  <Card 
                    title={
                      <span className="card-title">
                        <LineChartOutlined />
                        Market Distribution
                      </span>
                    } 
                    className="chart-card"
                  >
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart>
                        <Pie
                          data={marketData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {marketData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </Card>
                </Col>
                
                <Col xs={24} lg={12}>
                  <Card 
                    title={
                      <span className="card-title">
                        <CheckCircleOutlined />
                        Price Data Quality
                      </span>
                    } 
                    className="quality-card"
                  >
                    <div className="quality-stats">
                      <Row gutter={[16, 16]}>
                        <Col span={12}>
                          <div className="quality-stat-item">
                            <Text type="secondary">Before Fill</Text>
                            <div className="stat-value error">
                              {(mockMetrics.price_validation.before_fill.null_avg_prices / 1000).toFixed(0)}K
                            </div>
                          </div>
                        </Col>
                        <Col span={12}>
                          <div className="quality-stat-item">
                            <Text type="secondary">After Fill</Text>
                            <div className="stat-value success">
                              {mockMetrics.price_validation.after_fill.remaining_nulls.toLocaleString()}
                            </div>
                          </div>
                        </Col>
                      </Row>
                      
                      <Divider />
                      
                      <div className="quality-progress">
                        <Text strong>Fill Success Rate</Text>
                        <Progress 
                          percent={mockMetrics.price_validation.after_fill.fill_success_rate} 
                          strokeColor="#9c27b0"
                          size="default"
                        />
                      </div>
                    </div>
                    
                    <Button
                      type="primary"
                      icon={<DownloadOutlined />}
                      onClick={downloadNullReport}
                      className="download-report-btn"
                      block
                    >
                      Download Report
                    </Button>
                  </Card>
                </Col>
              </Row>

              <Card 
                title={
                  <span className="card-title">
                    <WarningOutlined />
                    Null Value Analysis
                  </span>
                } 
                className="analysis-card"
                style={{ marginTop: 20 }}
              >
                <div className="table-container">
                  <Table
                    dataSource={mockNullAnalysis.columns}
                    columns={nullColumns}
                    pagination={false}
                    size="small"
                    scroll={{ x: 500 }}
                  />
                </div>
              </Card>
            </div>
          </TabPane>

          {/* Outputs Tab */}
          <TabPane 
            tab={
              <span className="tab-label">
                <FileTextOutlined />
                Outputs
              </span>
            } 
            key="5"
          >
            <div className="tab-content-area">
              <Card 
                title={
                  <span className="card-title">
                    <FileTextOutlined />
                    Generated Files
                  </span>
                } 
                className="outputs-card"
              >
                <div className="table-container">
                  <Table
                    dataSource={mockFiles}
                    columns={fileColumns}
                    rowKey="file_name"
                    pagination={{ 
                      pageSize: 8,
                      showSizeChanger: false,
                      showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} files`
                    }}
                    size="small"
                    scroll={{ x: 800 }}
                  />
                </div>
              </Card>
            </div>
          </TabPane>
        </Tabs>
      </div>

      {/* File Preview Modal */}
      <Modal
        title={
          <span className="modal-title">
            <EyeOutlined />
            File Preview
          </span>
        }
        visible={previewModal.visible}
        onCancel={() => setPreviewModal({ visible: false, data: null })}
        width="85%"
        footer={null}
        className="preview-modal"
      >
        {previewModal.data && (
          <div className="preview-content">
            <div className="preview-header">
              <Text type="secondary">
                Showing first 5 rows of {previewModal.data.total_rows.toLocaleString()} total records
              </Text>
            </div>
            <div className="preview-table-container">
              <Table
                dataSource={previewData}
                columns={previewColumns}
                pagination={false}
                scroll={{ x: true, y: 350 }}
                size="small"
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PreModelling;
