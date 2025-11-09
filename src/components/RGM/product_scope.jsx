import React, { useState, useMemo, useEffect } from 'react';
import './product_scope.css';
import axios from 'axios';

const ProductScoping = () => {
  console.log('ProductScoping component is rendering');
  
  useEffect(() => {
    console.log('ProductScoping component mounted');
    return () => {
      console.log('ProductScoping component unmounted');
    };
  }, []);
  
  const [dataType, setDataType] = useState([]);
  const [selloutSource, setSelloutSource] = useState([]);
  const [sellinSource, setSellinSource] = useState([]);
  const [selectedHierarchies, setSelectedHierarchies] = useState([]);
  const [dataLevel, setDataLevel] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [flagFilter, setFlagFilter] = useState([]);
  const [selectedKPI, setSelectedKPI] = useState('');
  const [threshold, setThreshold] = useState('');
  const [showDataTable, setShowDataTable] = useState(false);
  const [dataSet, setDataSet] = useState([]);
  const [editingCell, setEditingCell] = useState(null);
  const [productMasterSource, setProductMasterSource] = useState([]);
  const [customerMasterSource, setCustomerMasterSource] = useState([]);
  const [availableFileColumns, setAvailableFileColumns] = useState({});
  const [joinType, setJoinType] = useState('inner');

  // Master data operations states
  const [selectedOperation, setSelectedOperation] = useState('');
  const [joinColumns, setJoinColumns] = useState([]);
  const [fileJoinColumns, setFileJoinColumns] = useState({});
  const [selectedColumnsProduct, setSelectedColumnsProduct] = useState([]);
  const [selectedColumnsCustomer, setSelectedColumnsCustomer] = useState([]);
  const [filterByRowColumnsProduct, setFilterByRowColumnsProduct] = useState([]);
  const [filterByRowColumnsCustomer, setFilterByRowColumnsCustomer] = useState([]);
  const [selectedFilterColumnsProduct, setSelectedFilterColumnsProduct] = useState([]);
  const [selectedFilterColumnsCustomer, setSelectedFilterColumnsCustomer] = useState([]);
  const [columnFilterTypesProduct, setColumnFilterTypesProduct] = useState({});
  const [columnFilterTypesCustomer, setColumnFilterTypesCustomer] = useState({});
  const [columnFiltersProduct, setColumnFiltersProduct] = useState({});
  const [columnFiltersCustomer, setColumnFiltersCustomer] = useState({});
  const [showMasterDataTable, setShowMasterDataTable] = useState(false);

  // API data states
  const [availableProductFiles, setAvailableProductFiles] = useState([]);
  const [availableCustomerFiles, setAvailableCustomerFiles] = useState([]);
  const [availableProductColumns, setAvailableProductColumns] = useState([]);
  const [availableCustomerColumns, setAvailableCustomerColumns] = useState([]);
  const [loading, setLoading] = useState(false);

  // Editable data states for transactional data
  const [editableData, setEditableData] = useState([]);
  const [showEditableData, setShowEditableData] = useState(false);
  const [selectedJoinFiles, setSelectedJoinFiles] = useState([]);

  // NEW: Notebook states for transformation logic
  const [cells, setCells] = useState([{ code: '', output: '', result: null, error: false }]);
  const [sharedVariables, setSharedVariables] = useState({});

  // Dropdown visibility states
  const [dropdownStates, setDropdownStates] = useState({
    dataType: false,
    selloutSource: false,
    sellinSource: false,
    productMasterSource: false,
    customerMasterSource: false,
    hierarchy: false,
    flagFilter: false,
    joinColumns: false,
    filterColumnsProduct: false,
    filterColumnsCustomer: false,
    filterByRowColumnsProduct: false,
    filterByRowColumnsCustomer: false
  });

  // Dropdown options
  const dataTypeOptions = ['Sellout Data', 'Sellin Data', 'Product Master Data', 'Customer Master Data'];
  const hierarchyOptions = [
    'Brand Level',
    'Category Level', 
    'Sub-Category Level',
    'SKU Level',
    'Regional Level',
    'Store Level'
  ];
  const flagOptions = ['1s', '0s'];
  const kpiOptions = ['Value', 'Volume', 'Profit'];
  const selloutSourceOptions = ['Sellout Source 1', 'Sellout Source 2', 'Sellout Source 3', 'Sellout Source 4'];
  const sellinSourceOptions = ['Sellin Source 1', 'Sellin Source 2', 'Sellin Source 3', 'Sellin Source 4'];
  const operationOptions = [
    'Joining datasets',
    'Filter by column',
    'Filter by row',
    'Transformation logic'
  ];

  const filterTypeOptions = ['Equals', 'Not Equals', 'Contains', 'Starts With', 'Ends With', 'Greater Than', 'Less Than'];

  // Check data type selections
  const isSellinEnabled = dataType.includes('Sellin Data');
  const isSelloutEnabled = dataType.includes('Sellout Data');
  const isProductMasterEnabled = dataType.includes('Product Master Data');
  const isCustomerMasterEnabled = dataType.includes('Customer Master Data');
  
  const hasTransactionalData = dataType.includes('Sellin Data') || dataType.includes('Sellout Data');
  const hasMasterData = dataType.includes('Product Master Data') || dataType.includes('Customer Master Data');
  
  // Check if transactional data sources are selected
  const hasTransactionalSources = (selloutSource.length > 0 && isSelloutEnabled) || (sellinSource.length > 0 && isSellinEnabled);

  // NEW: Notebook functions for transformation logic
  const addCell = () => {
    setCells([...cells, { code: '', output: '', result: null, error: false }]);
  };

  const addCellAbove = (index) => {
    const newCells = [...cells];
    newCells.splice(index, 0, { code: '', output: '', result: null, error: false });
    setCells(newCells);
  };

  const addCellBelow = (index) => {
    const newCells = [...cells];
    newCells.splice(index + 1, 0, { code: '', output: '', result: null, error: false });
    setCells(newCells);
  };

  const deleteCell = (index) => {
    if (cells.length > 1) {
      const newCells = cells.filter((_, i) => i !== index);
      setCells(newCells);
    }
  };

  const updateCellCode = (index, code) => {
    const newCells = [...cells];
    newCells[index].code = code;
    setCells(newCells);
  };

  const runCell = async (index) => {
    const cell = cells[index];
    try {
      const response = await axios.post('http://localhost:8000/api/execute-code', {
        code: cell.code,
        variables: sharedVariables
      });
      
      const result = response.data;
      
      const newCells = [...cells];
      newCells[index].output = result.output || '';
      newCells[index].result = result.result;
      newCells[index].error = !result.success;
      setCells(newCells);
      
      if (result.variables) {
        setSharedVariables(result.variables);
      }
    } catch (error) {
      const newCells = [...cells];
      newCells[index].output = error.message;
      newCells[index].error = true;
      setCells(newCells);
    }
  };

  const runAllCells = async () => {
    for (let i = 0; i < cells.length; i++) {
      await runCell(i);
    }
  };

  const clearAllOutputs = () => {
    const newCells = cells.map(cell => ({
      ...cell,
      output: '',
      result: null,
      error: false
    }));
    setCells(newCells);
  };

  const resetNotebook = () => {
    setCells([{ code: '', output: '', result: null, error: false }]);
    setSharedVariables({});
  };

  const deleteVariable = (varName) => {
    const newVariables = { ...sharedVariables };
    delete newVariables[varName];
    setSharedVariables(newVariables);
  };

  const exportNotebook = () => {
    const codeLines = cells.map((cell, index) => 
      `# Cell ${index + 1}\n${cell.code}\n`
    ).join('\n');
    
    const blob = new Blob([codeLines], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'notebook_export.py';
    a.click();
  };

  const renderVariablePreview = (variable) => {
    if (Array.isArray(variable)) {
      return <div>Array with {variable.length} items</div>;
    } else if (typeof variable === 'object' && variable !== null) {
      return <div>Object with {Object.keys(variable).length} keys</div>;
    } else {
      return <div>{String(variable).substring(0, 100)}</div>;
    }
  };

  const renderResult = (result) => {
    if (Array.isArray(result)) {
      return (
        <table className="result-table">
          <tbody>
            {result.slice(0, 5).map((row, i) => (
              <tr key={i}>
                {Object.values(row).map((cell, j) => (
                  <td key={j}>{String(cell)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      );
    } else {
      return <pre>{JSON.stringify(result, null, 2)}</pre>;
    }
  };

  // Generate fake editable data with flag column
  const generateFakeData = () => {
    const fakeData = [];
    const products = ['Product A', 'Product B', 'Product C', 'Product D', 'Product E'];
    const regions = ['North', 'South', 'East', 'West', 'Central'];
    const stores = ['Store 1', 'Store 2', 'Store 3', 'Store 4', 'Store 5'];
    
    for (let i = 0; i < 20; i++) {
      fakeData.push({
        id: i + 1,
        product: products[Math.floor(Math.random() * products.length)],
        region: regions[Math.floor(Math.random() * regions.length)],
        store: stores[Math.floor(Math.random() * stores.length)],
        sales: Math.floor(Math.random() * 10000) + 1000,
        quantity: Math.floor(Math.random() * 100) + 10,
        flag: Math.random() > 0.5 ? 1 : 0,
        date: new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0]
      });
    }
    return fakeData;
  };

  // Initialize fake data
  useEffect(() => {
    setEditableData(generateFakeData());
  }, []);

  // API Functions
  const fetchMasterDataFiles = async (dataTypes) => {
    try {
      setLoading(true);
      console.log('Sending to backend:', { dataTypes: dataTypes });
      
      const response = await axios.post('http://localhost:8000/api/fetch-master-files', {
        dataTypes: dataTypes
      });
      
      console.log('Backend response:', response.data);
      
      if (response.data) {
        if (response.data.productFiles) {
          setAvailableProductFiles(response.data.productFiles);
        }
        if (response.data.customerFiles) {
          setAvailableCustomerFiles(response.data.customerFiles);
        }
      }
    } catch (error) {
      console.error('Error fetching master data files:', error);
      console.error('Error details:', error.response?.data);
      alert('Error fetching files from backend');
    } finally {
      setLoading(false);
    }
  };

  const sendOperationToBackend = async (operation, productFiles, customerFiles) => {
    try {
      setLoading(true);
      const response = await axios.post('http://localhost:8000/api/set-operation', {
        operation: operation,
        productMasterSource: productFiles || [],
        customerMasterSource: customerFiles || []
      });
      
      console.log('Operation sent successfully:', response.data);
    } catch (error) {
      console.error('Error sending operation to backend:', error);
      alert('Error sending operation to backend');
    } finally {
      setLoading(false);
    }
  };

  const fetchColumnsFromBackend = async (operation, productFiles, customerFiles) => {
    try {
      setLoading(true);
      const response = await axios.post('http://localhost:8000/api/fetch-columns', {
        operation: operation,
        productFiles: productFiles || [],
        customerFiles: customerFiles || []
      });
      
      if (response.data) {
        setAvailableProductColumns(response.data.productColumns || []);
        setAvailableCustomerColumns(response.data.customerColumns || []);
        
        // For filter by column, initialize all columns as selected
        if (operation === 'Filter by column') {
          setSelectedColumnsProduct(response.data.productColumns || []);
          setSelectedColumnsCustomer(response.data.customerColumns || []);
        }
        
        console.log('Product columns:', response.data.productColumns);
        console.log('Customer columns:', response.data.customerColumns);
      }
    } catch (error) {
      console.error('Error fetching columns from backend:', error);
      alert('Error fetching columns from backend');
    } finally {
      setLoading(false);
    }
  };

  // Add this function after fetchColumnsFromBackend function
  const fetchJoinColumnsFromBackend = async (selectedFiles) => {
    try {
      setLoading(true);
      const response = await axios.post('http://localhost:8000/api/fetch-join-columns', {
        selectedFiles: selectedFiles,
        operation: 'Joining datasets'
      });
      
      if (response.data && response.data.success) {
        // Store the file columns mapping
        setFileJoinColumns(prev => {
          const newFileJoinColumns = { ...prev };
          // Reset join columns for files that are no longer selected
          Object.keys(newFileJoinColumns).forEach(fileName => {
            if (!selectedFiles.includes(fileName)) {
              delete newFileJoinColumns[fileName];
            }
          });
          return newFileJoinColumns;
        });
        
        // Store available columns for each file
        setAvailableFileColumns(response.data.fileColumns);
        
        console.log('Join columns fetched:', response.data.fileColumns);
      }
    } catch (error) {
      console.error('Error fetching join columns:', error);
      alert('Error fetching columns for selected files');
    } finally {
      setLoading(false);
    }
  };

  // Handle Edit Data button
  const handleEditData = () => {
    setShowEditableData(true);
  };

  // Handle cell editing
  const handleCellEdit = (rowIndex, field, value) => {
    const updatedData = [...editableData];
    if (field === 'flag') {
      updatedData[rowIndex][field] = parseInt(value);
    } else {
      updatedData[rowIndex][field] = value;
    }
    setEditableData(updatedData);
  };

  // Reset function
  const handleReset = () => {
    setDataType([]);
    setSelloutSource([]);
    setSellinSource([]);
    setSelectedHierarchies([]);
    setDataLevel('');
    setStartDate('');
    setEndDate('');
    setFlagFilter([]);
    setSelectedKPI('');
    setThreshold('');
    setShowDataTable(false);
    setShowEditableData(false);
    setEditableData(generateFakeData());
    setProductMasterSource([]);
    setCustomerMasterSource([]);
    setSelectedOperation('');
    setJoinColumns([]);
    setFileJoinColumns({});
    setSelectedColumnsProduct([]);
    setSelectedColumnsCustomer([]);
    setSelectedFilterColumnsProduct([]);
    setSelectedFilterColumnsCustomer([]);
    setColumnFiltersProduct({});
    setColumnFiltersCustomer({});
    setColumnFilterTypesProduct({});
    setColumnFilterTypesCustomer({});
    setShowMasterDataTable(false);
    setAvailableProductColumns([]);
    setAvailableCustomerColumns([]);
    setSelectedJoinFiles([]);
    setJoinType('inner');
    // Reset notebook states
    setCells([{ code: '', output: '', result: null, error: false }]);
    setSharedVariables({});
  };

  const sendColumnFilterSelection = async () => {
    try {
      setLoading(true);
      // Only send if operation is Filter by column
      if (selectedOperation === 'Filter by column') {
        const payload = {
          operation: selectedOperation,
          productMasterSource,
          customerMasterSource,
          selectedColumnsProduct,
          selectedColumnsCustomer
        };
        await axios.post('http://localhost:8000/api/filter-by-column', payload);
        // Optionally handle response here
      }
    } catch (error) {
      console.error('Error sending filter by column selection:', error);
      alert('Error sending filter by column selection');
    } finally {
      setLoading(false);
    }
  };

  // Updated processData function with join logic integrated
  const processData = async () => {
    try {
      setLoading(true);
      
      // Handle different operations
      if (selectedOperation === 'Joining datasets') {
        // Validate join configuration
        if (selectedJoinFiles.length < 2) {
          alert('Please select at least 2 files for joining');
          return;
        }
        
        // Check if all selected files have join columns specified
        const missingJoinColumns = selectedJoinFiles.filter(fileName => 
          !fileJoinColumns[fileName] || fileJoinColumns[fileName] === ''
        );
        
        if (missingJoinColumns.length > 0) {
          alert(`Please select join columns for: ${missingJoinColumns.join(', ')}`);
          return;
        }
        
        // Process join configuration
        const response = await axios.post('http://localhost:8000/api/process-join-configuration', {
          selectedFiles: selectedJoinFiles,
          fileJoinColumns: fileJoinColumns,
          operation: selectedOperation,
          joinType: joinType || 'inner'
        });
        
        if (response.data && response.data.success) {
          console.log('Join configuration processed:', response.data);
          
          // Show detailed success message
          alert(`Join completed successfully!\n\nFiles joined: ${response.data.processedFiles.length}\nTotal rows: ${response.data.totalRows}\nTotal columns: ${response.data.totalColumns}\nOutput saved to: ${response.data.outputPath}`);
          
          // Reset join-related states after successful processing
          setSelectedJoinFiles([]);
          setFileJoinColumns({});
          setAvailableFileColumns({});
        }
      } else {
        // Handle other operations (your existing logic)
        if (
          selectedOperation === 'Filter by row' &&
          selectedFilterColumnsCustomer.length > 0
        ) {
          // Build the filters object
          const filters = {};
          selectedFilterColumnsCustomer.forEach((col) => {
            if (columnFilterTypesCustomer[col] && columnFiltersCustomer[col] !== undefined) {
              filters[col] = {
                filter_type: columnFilterTypesCustomer[col],
                user_input: columnFiltersCustomer[col]
              };
            }
          });

          // Send to backend
          await axios.post(
            'http://localhost:8000/api/filter-by-row/process-filters-customer',
            filters
          );
        }

        if (
          selectedOperation === 'Filter by row' &&
          selectedFilterColumnsProduct.length > 0
        ) {
          // Build the filters object
          const filters = {};
          selectedFilterColumnsProduct.forEach((col) => {
            if (columnFilterTypesProduct[col] && columnFiltersProduct[col] !== undefined) {
              filters[col] = {
                filter_type: columnFilterTypesProduct[col],
                user_input: columnFiltersProduct[col]
              };
            }
          });

          // Send to backend
          await axios.post(
            'http://localhost:8000/api/filter-by-row/process-filters-product',
            filters
          );
        }

        // Only send if operation is Filter by column and customer columns are selected
        if (selectedOperation === 'Filter by column' && selectedColumnsCustomer.length > 0) {
          // Prepare payload as required by backend
          const payload = {
            user_input_columns: selectedColumnsCustomer
          };

          // Call your backend API
          await axios.post('http://localhost:8000/api/filter-by-column/process-columns-customer', payload);
        }

        // Only send if operation is Filter by column and product columns are selected
        if (selectedOperation === 'Filter by column' && selectedColumnsProduct.length > 0) {
          // Prepare payload as required by backend
          const payload = {
            user_input_columns: selectedColumnsProduct
          };

          // Call your backend API
          await axios.post('http://localhost:8000/api/filter-by-column/process-columns-product', payload);
        }

        // Send filter by column selection to backend first
        if (selectedOperation === 'Filter by column') {
          await sendColumnFilterSelection();
        }
          
        // Collect all the configuration data
        const configData = {
          dataType,
          selloutSource,
          sellinSource,
          productMasterSource,
          customerMasterSource,
          selectedOperation,
          selectedColumnsProduct,
          selectedColumnsCustomer,
          selectedFilterColumnsProduct,
          selectedFilterColumnsCustomer,
          columnFiltersProduct,
          columnFiltersCustomer,
          columnFilterTypesProduct,
          columnFilterTypesCustomer,
          fileJoinColumns,
          editableData,
          // Add transactional data if present
          ...(hasTransactionalData && {
            selectedHierarchies,
            dataLevel,
            startDate,
            endDate,
            flagFilter,
            selectedKPI,
            threshold
          })
        };

        console.log('Processing data with configuration:', configData);
        
      }
      
    } catch (error) {
      console.error('Error processing data:', error);
      const errorMessage = error.response?.data?.detail || 'Error processing data';
      alert(`Error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  // Effect to fetch files when master data types are selected
  useEffect(() => {
    const masterDataTypes = dataType.filter(type => 
      type === 'Product Master Data' || type === 'Customer Master Data'
    );
    
    console.log('Master data types to send:', masterDataTypes);
    
    if (masterDataTypes.length > 0) {
      fetchMasterDataFiles(masterDataTypes);
    } else {
      setAvailableProductFiles([]);
      setAvailableCustomerFiles([]);
    }
  }, [dataType]);

  // Effect to fetch columns when operation changes and files are selected
  useEffect(() => {
    if (selectedOperation && (selectedOperation === 'Filter by column' || selectedOperation === 'Filter by row')) {
      if (productMasterSource.length > 0 || customerMasterSource.length > 0) {
        fetchColumnsFromBackend(selectedOperation, productMasterSource, customerMasterSource);
      }
    }
  }, [selectedOperation, productMasterSource, customerMasterSource]);

  // Add this useEffect after existing useEffect hooks
  useEffect(() => {
    if (selectedJoinFiles.length > 0 && selectedOperation === 'Joining datasets') {
      fetchJoinColumnsFromBackend(selectedJoinFiles);
    } else {
      setAvailableFileColumns({});
    }
  }, [selectedJoinFiles, selectedOperation]);

  // NEW: Effect to send master files to transformation logic endpoint
  useEffect(() => {
    const sendMasterFilesForTransformation = async () => {
      if (selectedOperation === 'Transformation logic' && (productMasterSource.length > 0 || customerMasterSource.length > 0)) {
        try {
          setLoading(true);
          console.log('Sending master files for transformation logic:', {
            productMasterSource,
            customerMasterSource
          });
          
          const response = await axios.post('http://localhost:8000/transformation_logic/fetch-master-files', {
            productMasterSource,
            customerMasterSource
          });
          
          console.log('Transformation logic master files response:', response.data);
          
          // Optionally handle the response data here if needed
          // For example, you might want to update some state based on the response
          
        } catch (error) {
          console.error('Error sending master files for transformation logic:', error);
          console.error('Error details:', error.response?.data);
          alert('Error sending master files for transformation logic');
        } finally {
          setLoading(false);
        }
      }
    };

    sendMasterFilesForTransformation();
  }, [selectedOperation, productMasterSource, customerMasterSource]);

  // Toggle dropdown visibility
  const toggleDropdown = (dropdownName) => {
    setDropdownStates(prev => ({
      ...prev,
      [dropdownName]: !prev[dropdownName]
    }));
  };

  // Close dropdown when hovering away
  const closeDropdown = (dropdownName) => {
    setDropdownStates(prev => ({
      ...prev,
      [dropdownName]: false
    }));
  };

  // Data type change handler
  const handleDataTypeChange = (option) => {
    setDataType(prev => {
      const newDataType = prev.includes(option) 
        ? prev.filter(item => item !== option)
        : [...prev, option];
      
      // Reset source selections when data type changes
      if (!newDataType.includes('Sellin Data')) {
        setSellinSource([]);
      }
      if (!newDataType.includes('Sellout Data')) {
        setSelloutSource([]);
      }
      if (!newDataType.includes('Product Master Data')) {
        setProductMasterSource([]);
      }
      if (!newDataType.includes('Customer Master Data')) {
        setCustomerMasterSource([]);
      }
      
      // Reset master data specific states
      if (!(newDataType.includes('Product Master Data') || newDataType.includes('Customer Master Data'))) {
        setSelectedOperation('');
        setJoinColumns([]);
        setFileJoinColumns({});
        setSelectedColumnsProduct([]);
        setSelectedColumnsCustomer([]);
        setSelectedFilterColumnsProduct([]);
        setSelectedFilterColumnsCustomer([]);
        setColumnFiltersProduct({});
        setColumnFiltersCustomer({});
        setColumnFilterTypesProduct({});
        setColumnFilterTypesCustomer({});
        setShowMasterDataTable(false);
        setAvailableProductColumns([]);
        setAvailableCustomerColumns([]);
      }
      
      return newDataType;
    });
  };

  // Enhanced operation handler with API call
  const handleOperationChange = async (e) => {
    const operation = e.target.value;
    setSelectedOperation(operation);
    
    // Reset operation-specific states
    setJoinColumns([]);
    setFileJoinColumns({});
    setSelectedColumnsProduct([]);
    setSelectedColumnsCustomer([]);
    setSelectedFilterColumnsProduct([]);
    setSelectedFilterColumnsCustomer([]);
    setColumnFiltersProduct({});
    setColumnFiltersCustomer({});
    setColumnFilterTypesProduct({});
    setColumnFilterTypesCustomer({});

    // Send operation to backend
    if (operation) {
      await sendOperationToBackend(operation, productMasterSource, customerMasterSource);

      // For transformation logic, don't fetch columns
      if (operation === 'Transformation logic') {
        return;
      }

      // For filter operations, fetch columns from backend
      if ((operation === 'Filter by column' || operation === 'Filter by row') && 
          (productMasterSource.length > 0 || customerMasterSource.length > 0)) {
        await fetchColumnsFromBackend(operation, productMasterSource, customerMasterSource);
      }
    }
  };

  const handleHierarchyChange = (option) => {
    setSelectedHierarchies(prev => 
      prev.includes(option) 
        ? prev.filter(item => item !== option)
        : [...prev, option]
    );
  };

  const handleFlagFilterChange = (option) => {
    setFlagFilter(prev => 
      prev.includes(option) 
        ? prev.filter(item => item !== option)
        : [...prev, option]
    );
  };

  const handleSelloutSourceChange = (option) => {
    setSelloutSource(prev => 
      prev.includes(option) 
        ? prev.filter(item => item !== option)
        : [...prev, option]
    );
  };

  const handleSellinSourceChange = (option) => {
    setSellinSource(prev => 
      prev.includes(option) 
        ? prev.filter(item => item !== option)
        : [...prev, option]
    );
  };

  // Enhanced handlers with API integration
  const handleProductMasterSourceChange = async (option) => {
    const newProductMasterSource = productMasterSource.includes(option) 
      ? productMasterSource.filter(item => item !== option)
      : [...productMasterSource, option];
    
    setProductMasterSource(newProductMasterSource);

    // If operation is selected and requires columns, fetch them
    if (selectedOperation && (selectedOperation === 'Filter by column' || selectedOperation === 'Filter by row')) {
      if (newProductMasterSource.length > 0 || customerMasterSource.length > 0) {
        await fetchColumnsFromBackend(selectedOperation, newProductMasterSource, customerMasterSource);
      }
    }
  };

  const handleCustomerMasterSourceChange = async (option) => {
    const newCustomerMasterSource = customerMasterSource.includes(option) 
      ? customerMasterSource.filter(item => item !== option)
      : [...customerMasterSource, option];
    
    setCustomerMasterSource(newCustomerMasterSource);

    // If operation is selected and requires columns, fetch them
    if (selectedOperation && (selectedOperation === 'Filter by column' || selectedOperation === 'Filter by row')) {
      if (productMasterSource.length > 0 || newCustomerMasterSource.length > 0) {
        await fetchColumnsFromBackend(selectedOperation, productMasterSource, newCustomerMasterSource);
      }
    }
  };

  const handleJoinColumnChange = (option) => {
    setJoinColumns(prev => 
      prev.includes(option) 
        ? prev.filter(item => item !== option)
        : [...prev, option]
    );
  };

  const handleFileJoinColumnChange = (fileName, column) => {
    setFileJoinColumns(prev => ({
      ...prev,
      [fileName]: column
    }));
  };

  const handleFilterColumnChangeProduct = (option) => {
    setSelectedColumnsProduct(prev => 
      prev.includes(option) 
        ? prev.filter(item => item !== option)
        : [...prev, option]
    );
  };

  const handleFilterColumnChangeCustomer = (option) => {
    setSelectedColumnsCustomer(prev => 
      prev.includes(option) 
        ? prev.filter(item => item !== option)
        : [...prev, option]
    );
  };

  const handleFilterByRowColumnsChangeProduct = (option) => {
    setSelectedFilterColumnsProduct(prev => 
      prev.includes(option) 
        ? prev.filter(item => item !== option)
        : [...prev, option]
    );

    if (selectedFilterColumnsProduct.includes(option)) {
      setColumnFilterTypesProduct(prev => {
        const newFilters = {...prev};
        delete newFilters[option];
        return newFilters;
      });
      setColumnFiltersProduct(prev => {
        const newFilters = {...prev};
        delete newFilters[option];
        return newFilters;
      });
    }
  };

  const handleFilterByRowColumnsChangeCustomer = (option) => {
    setSelectedFilterColumnsCustomer(prev => 
      prev.includes(option) 
        ? prev.filter(item => item !== option)
        : [...prev, option]
    );

    if (selectedFilterColumnsCustomer.includes(option)) {
      setColumnFilterTypesCustomer(prev => {
        const newFilters = {...prev};
        delete newFilters[option];
        return newFilters;
      });
      setColumnFiltersCustomer(prev => {
        const newFilters = {...prev};
        delete newFilters[option];
        return newFilters;
      });
    }
  };

  const handleColumnFilterTypeChangeProduct = (column, filterType) => {
    setColumnFilterTypesProduct(prev => ({
      ...prev,
      [column]: filterType
    }));
    setColumnFiltersProduct(prev => ({
      ...prev,
      [column]: ''
    }));
  };

  const handleColumnFilterValueChangeProduct = (column, value) => {
    setColumnFiltersProduct(prev => ({
      ...prev,
      [column]: value
    }));
  };

  const handleColumnFilterTypeChangeCustomer = (column, filterType) => {
    setColumnFilterTypesCustomer(prev => ({
      ...prev,
      [column]: filterType
    }));
    setColumnFiltersCustomer(prev => ({
      ...prev,
      [column]: ''
    }));
  };

  const handleColumnFilterValueChangeCustomer = (column, value) => {
    setColumnFiltersCustomer(prev => ({
      ...prev,
      [column]: value
    }));
  };

  const getFilteredEditableData = () => {
    if (!flagFilter.length) return editableData;
    return editableData.filter(row =>
      flagFilter.includes(String(row.flag))
    );
  };

  const removeHierarchy = (hierarchyToRemove) => {
    setSelectedHierarchies(prev => prev.filter(item => item !== hierarchyToRemove));
  };

  const removeSelectedItem = (item, setter) => {
    setter(prev => prev.filter(i => i !== item));
  };

  // Enhanced Multiselect Dropdown Component
  const MultiselectDropdown = ({ 
    name, 
    options, 
    selectedValues, 
    onChange, 
    placeholder, 
    disabled = false,
    showSelectedItems = false,
    onRemoveItem = null,
    conditionalDisabling = false
  }) => {
    const isOpen = dropdownStates[name];
    
    const getDisplayText = () => {
      if (disabled) return placeholder;
      if (selectedValues.length === 0) return placeholder;
      
      if (name === 'dataType') {
        if (selectedValues.length === 1) {
          return selectedValues[0];
        } else if (selectedValues.length <= 2) {
          return selectedValues.join(', ');
        } else {
          return `${selectedValues[0]}, ${selectedValues[1]} +${selectedValues.length - 2} more`;
        }
      }
      
      return `${selectedValues.length} selected`;
    };
    
    return (
      <div className={`multiselect-dropdown ${disabled ? 'disabled' : ''}`}>
        <div 
          className={`dropdown-header ${isOpen ? 'active' : ''}`}
          onClick={() => !disabled && toggleDropdown(name)}
        >
          <span className={selectedValues.length > 0 ? 'dropdown-selected-text' : 'dropdown-placeholder'}>
            {getDisplayText()}
          </span>
          {!disabled && (
            <span className={`dropdown-arrow ${isOpen ? 'open' : ''}`}>▼</span>
          )}
        </div>
        
        {!isOpen && showSelectedItems && selectedValues.length > 0 && (
          <div className="selected-items-display">
            {selectedValues.map(item => (
              <div key={item} className="selected-item-tag">
                <span className="item-text">{item}</span>
                {onRemoveItem && (
                  <button 
                    className="remove-item-btn"
                    onClick={() => onRemoveItem(item)}
                    title="Remove item"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
        
        {!disabled && (
          <div 
            className={`dropdown-content ${isOpen ? 'show' : ''}`} 
            onMouseLeave={() => closeDropdown(name)}
          >
            {options.map(option => {
              let isOptionDisabled = false;
              if (conditionalDisabling && name === 'dataType') {
                if ((option === 'Product Master Data' || option === 'Customer Master Data') && hasTransactionalData) {
                  isOptionDisabled = true;
                }
                if ((option === 'Sellin Data' || option === 'Sellout Data') && hasMasterData) {
                  isOptionDisabled = true;
                }
              }
              
              return (
                <div 
                  key={option} 
                  className={`checkbox-option ${isOptionDisabled ? 'disabled-option' : ''}`}
                  onClick={() => !isOptionDisabled && onChange(option)} 
                  style={{ cursor: isOptionDisabled ? 'not-allowed' : 'pointer' }}
                >
                  <input
                    type="checkbox"
                    checked={selectedValues.includes(option)}
                    readOnly
                    tabIndex={-1}
                    disabled={isOptionDisabled}
                    style={{ pointerEvents: 'none' }}
                  />
                  <label style={{ opacity: isOptionDisabled ? 0.5 : 1 }}>{option}</label>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="product-scoping-container" style={{padding: '20px'}}>
      <h1 style={{color: 'red'}}>Product Scoping Component is Loading...</h1>
      <h1 className="main-title">Product Scoping Configuration</h1>
      
      {loading && (
        <div className="loading-indicator" style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'rgba(0,0,0,0.8)',
          color: 'white',
          padding: '20px',
          borderRadius: '8px',
          zIndex: 1000
        }}>
          Loading...
        </div>
      )}
      
      {/* Data Selection Section */}
      <div className="section">
        <div className="section-header">Data Selection</div>
        
        <div className="form-row three-column-row">
          <div className="form-group">
            <label className="form-label">Choice of Data *</label>
            <MultiselectDropdown
              name="dataType"
              options={dataTypeOptions}
              selectedValues={dataType}
              onChange={handleDataTypeChange}
              placeholder="Select Data Type(s)"
              conditionalDisabling={true}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Sellout Data Sources</label>
            <MultiselectDropdown
              name="selloutSource"
              options={selloutSourceOptions}
              selectedValues={selloutSource}
              onChange={handleSelloutSourceChange}
              placeholder="Select Sellout Source(s)"
              disabled={!isSelloutEnabled}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Sellin Data Sources</label>
            <MultiselectDropdown
              name="sellinSource"
              options={sellinSourceOptions}
              selectedValues={sellinSource}
              onChange={handleSellinSourceChange}
              placeholder="Select Sellin Source(s)"
              disabled={!isSellinEnabled}
            />
          </div>
        </div>

        {/* Master data dropdowns with dynamic options from API */}
        {(isProductMasterEnabled || isCustomerMasterEnabled) && (
          <div className="form-row" style={{ 
            display: 'grid', 
            gridTemplateColumns: '1fr 1fr 1fr', 
            gap: '20px', 
            alignItems: 'start', 
            marginTop: '15px' 
          }}>
            <div></div>
            
            <div className="form-group">
              <label className="form-label">Product Master Sources</label>
              <MultiselectDropdown
                name="productMasterSource"
                options={availableProductFiles}
                selectedValues={productMasterSource}
                onChange={handleProductMasterSourceChange}
                placeholder="Select Product Master Source(s)"
                disabled={!isProductMasterEnabled || availableProductFiles.length === 0}
              />
              {isProductMasterEnabled && availableProductFiles.length === 0 && !loading && (
                <div className="info-text" style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                  No product master files available
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Customer Master Sources</label>
              <MultiselectDropdown
                name="customerMasterSource"
                options={availableCustomerFiles}
                selectedValues={customerMasterSource}
                onChange={handleCustomerMasterSourceChange}
                placeholder="Select Customer Master Source(s)"
                disabled={!isCustomerMasterEnabled || availableCustomerFiles.length === 0}
              />
              {isCustomerMasterEnabled && availableCustomerFiles.length === 0 && !loading && (
                <div className="info-text" style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                  No customer master files available
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Master Data Operations Section - Only show when master data is selected and files are chosen */}
      {hasMasterData && (productMasterSource.length > 0 || customerMasterSource.length > 0) && (
        <>
          {/* Operation Selection */}
          <div className="section">
            <div className="section-header">Operation Selection</div>
            
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Select Operation *</label>
                <select 
                  className="form-select"
                  value={selectedOperation}
                  onChange={handleOperationChange}
                  disabled={loading}
                >
                  <option value="">Select Operation</option>
                  {operationOptions.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Updated Join Configuration Section - Remove separate button */}
          {selectedOperation === 'Joining datasets' && (
            <div className="section">
              <div className="section-header">Join Configuration</div>
              
              {/* File Selection */}
              <div className="section">
                <div className="section-header">Select Files to Connect</div>
                <MultiselectDropdown
                  name="selectedJoinFiles"
                  options={[...productMasterSource, ...customerMasterSource]}
                  selectedValues={selectedJoinFiles}
                  onChange={(option) => {
                    setSelectedJoinFiles(prev =>
                      prev.includes(option)
                        ? prev.filter(f => f !== option)
                        : [...prev, option]
                    );
                  }}
                  placeholder="Select files to connect"
                  showSelectedItems={true}
                  onRemoveItem={(item) => setSelectedJoinFiles(prev => prev.filter(f => f !== item))}
                />
              </div>

              {/* Join Type Selection */}
              {selectedJoinFiles.length >= 2 && (
                <div className="section">
                  <div className="section-subheader">Join Type</div>
                  <select 
                    className="form-select"
                    value={joinType || 'inner'}
                    onChange={(e) => setJoinType(e.target.value)}
                  >
                    <option value="inner">Inner Join</option>
                    <option value="left">Left Join</option>
                    <option value="right">Right Join</option>
                    <option value="outer">Outer Join</option>
                  </select>
                </div>
              )}

              {/* Join Column Selection for Each File */}
              {selectedJoinFiles.length > 0 && (
                <div className="join-files-section">
                  <div className="section-subheader">Select Join Columns</div>
                  <div className="join-dropdowns-grid">
                    {selectedJoinFiles.map(fileName => (
                      <div key={fileName} className="join-dropdown-item">
                        <div className="file-name-header">
                          <strong>{fileName}</strong>
                        </div>
                        <div className="form-group">
                          <label className="form-label-small">Join Column</label>
                          <select 
                            className="form-select-small"
                            value={fileJoinColumns[fileName] || ''}
                            onChange={(e) => handleFileJoinColumnChange(fileName, e.target.value)}
                          >
                            <option value="">Select Join Column</option>
                            {(availableFileColumns[fileName] || []).map(column => (
                              <option key={column} value={column}>{column}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* Note: No separate button here - the main "Process Data" button will handle this */}
                </div>
              )}
            </div>
          )}

          {/* Filter by Column Section with separate dropdowns */}
          {selectedOperation === 'Filter by column' && (
            <div className="section">
              <div className="section-header">Column Filter Configuration</div>
              <div className="form-row" style={{ display: 'flex', gap: '20px' }}>
                
                {/* Product Master Columns */}
                {productMasterSource.length > 0 && (
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Product Master Columns *</label>
                    <div className="info-text" style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
                      All columns are selected by default. Deselect columns you want to exclude.
                    </div>
                    <MultiselectDropdown
                      name="filterColumnsProduct"
                      options={availableProductColumns}
                      selectedValues={selectedColumnsProduct}
                      onChange={handleFilterColumnChangeProduct}
                      placeholder="Select Product Columns"
                      showSelectedItems={true}
                      onRemoveItem={(item) => setSelectedColumnsProduct(prev => prev.filter(i => i !== item))}
                    />
                  </div>
                )}

                {/* Customer Master Columns */}
                {customerMasterSource.length > 0 && (
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Customer Master Columns *</label>
                    <div className="info-text" style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
                      All columns are selected by default. Deselect columns you want to exclude.
                    </div>
                    <MultiselectDropdown
                      name="filterColumnsCustomer"
                      options={availableCustomerColumns}
                      selectedValues={selectedColumnsCustomer}
                      onChange={handleFilterColumnChangeCustomer}
                      placeholder="Select Customer Columns"
                      showSelectedItems={true}
                      onRemoveItem={(item) => setSelectedColumnsCustomer(prev => prev.filter(i => i !== item))}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Filter by Row Section with separate dropdowns */}
          {selectedOperation === 'Filter by row' && (
            <div className="section">
              <div className="section-header">Row Filter Configuration</div>
              <div className="form-row" style={{ display: 'flex', gap: '20px' }}>
                
                {/* Product Master Row Filters */}
                {productMasterSource.length > 0 && (
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Product Master Columns *</label>
                    <MultiselectDropdown
                      name="filterByRowColumnsProduct"
                      options={availableProductColumns}
                      selectedValues={selectedFilterColumnsProduct}
                      onChange={handleFilterByRowColumnsChangeProduct}
                      placeholder="Select Product Columns to Filter"
                      showSelectedItems={true}
                      onRemoveItem={(item) => setSelectedFilterColumnsProduct(prev => prev.filter(i => i !== item))}
                    />

                    {/* Filters for selected product columns */}
                    {selectedFilterColumnsProduct.length > 0 && (
                      <div className="column-filters-section">
                        <div className="section-subheader">Product Master Column-Specific Filters</div>
                        <div className="column-filters-grid">
                          {selectedFilterColumnsProduct.map(column => (
                            <div key={column} className="column-filter-item">
                              <div className="column-filter-header">
                                <strong>{column}</strong>
                              </div>
                              <div className="column-filter-controls">
                                <div className="form-group">
                                  <label className="form-label-small">Filter Type</label>
                                  <select 
                                    className="form-select-small"
                                    value={columnFilterTypesProduct[column] || ''}
                                    onChange={(e) => handleColumnFilterTypeChangeProduct(column, e.target.value)}
                                  >
                                    <option value="">No Filter</option>
                                    {filterTypeOptions.map(type => (
                                      <option key={type} value={type}>{type}</option>
                                    ))}
                                  </select>
                                </div>
                                {columnFilterTypesProduct[column] && (
                                  <div className="form-group">
                                    <label className="form-label-small">Filter Value</label>
                                    <input
                                      type="text"
                                      className="form-input-small"
                                      value={columnFiltersProduct[column] || ''}
                                      onChange={(e) => handleColumnFilterValueChangeProduct(column, e.target.value)}
                                      placeholder="Enter filter value"
                                    />
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Customer Master Row Filters */}
                {customerMasterSource.length > 0 && (
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Customer Master Columns *</label>
                    <MultiselectDropdown
                      name="filterByRowColumnsCustomer"
                      options={availableCustomerColumns}
                      selectedValues={selectedFilterColumnsCustomer}
                      onChange={handleFilterByRowColumnsChangeCustomer}
                      placeholder="Select Customer Columns to Filter"
                      showSelectedItems={true}
                      onRemoveItem={(item) => setSelectedFilterColumnsCustomer(prev => prev.filter(i => i !== item))}
                    />

                    {/* Filters for selected customer columns */}
                    {selectedFilterColumnsCustomer.length > 0 && (
                      <div className="column-filters-section">
                        <div className="section-subheader">Customer Master Column-Specific Filters</div>
                        <div className="column-filters-grid">
                          {selectedFilterColumnsCustomer.map(column => (
                            <div key={column} className="column-filter-item">
                              <div className="column-filter-header">
                                <strong>{column}</strong>
                              </div>
                              <div className="column-filter-controls">
                                <div className="form-group">
                                  <label className="form-label-small">Filter Type</label>
                                  <select 
                                    className="form-select-small"
                                    value={columnFilterTypesCustomer[column] || ''}
                                    onChange={(e) => handleColumnFilterTypeChangeCustomer(column, e.target.value)}
                                  >
                                    <option value="">No Filter</option>
                                    {filterTypeOptions.map(type => (
                                      <option key={type} value={type}>{type}</option>
                                    ))}
                                  </select>
                                </div>
                                {columnFilterTypesCustomer[column] && (
                                  <div className="form-group">
                                    <label className="form-label-small">Filter Value</label>
                                    <input
                                      type="text"
                                      className="form-input-small"
                                      value={columnFiltersCustomer[column] || ''}
                                      onChange={(e) => handleColumnFilterValueChangeCustomer(column, e.target.value)}
                                      placeholder="Enter filter value"
                                    />
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* NEW: Transformation Logic Section with Notebook Interface */}
          {selectedOperation === 'Transformation logic' && (
            <div className="section">
              <div className="section-header">📒 Interactive Python Notebook</div>
              
              {/* Global Controls */}
              <div className="notebook-controls">
                <button onClick={addCell} className="btn-primary">➕ Add Cell at Bottom</button>
                <button onClick={runAllCells} className="btn-primary">🏃 Run All Cells</button>
                <button onClick={clearAllOutputs} className="btn-secondary">❌ Clear All Outputs</button>
                <button onClick={resetNotebook} className="btn-secondary">🔄 Reset Notebook</button>
              </div>

              {/* Notebook Layout */}
              <div className="notebook-layout">
                {/* Shared Variables Sidebar */}
                <div className="sidebar">
                  <h3>📦 Shared Variables</h3>
                  {Object.keys(sharedVariables).map((varName) => (
                    <div key={varName} className="variable-item">
                      <div className="variable-header">
                        <span>🔍 {varName} ({typeof sharedVariables[varName]})</span>
                        <button onClick={() => deleteVariable(varName)} className="delete-btn">🗑️</button>
                      </div>
                      <div className="variable-preview">
                        {renderVariablePreview(sharedVariables[varName])}
                      </div>
                    </div>
                  ))}
                  
                  <hr />
                  <button onClick={exportNotebook} className="btn-secondary">📥 Export Notebook as .py</button>
                </div>

                {/* Notebook Cells */}
                <div className="notebook-main">
                  {cells.map((cell, index) => (
                    <div key={index} className="code-cell">
                      <div className="cell-header">
                        <h4>📄 Code Cell {index + 1}</h4>
                        <div className="cell-controls">
                          <button onClick={() => addCellAbove(index)} className="btn-small">⬆️ Add Above</button>
                          <button onClick={() => runCell(index)} className="btn-small">▶️ Run Cell</button>
                          <button onClick={() => addCellBelow(index)} className="btn-small">⬇️ Add Below</button>
                          <button onClick={() => deleteCell(index)} className="btn-small">🗑️ Delete</button>
                        </div>
                      </div>

                      {/* Code Input */}
                      <textarea
                        value={cell.code}
                        onChange={(e) => updateCellCode(index, e.target.value)}
                        placeholder="✍️ Your Python Code:"
                        className="code-input"
                        rows={6}
                      />

                      {/* Output Display */}
                      {cell.output && (
                        <div className="cell-output">
                          {cell.error ? (
                            <div className="error-output">
                              <strong>❌ Error:</strong>
                              <pre>{cell.output}</pre>
                            </div>
                          ) : (
                            <div className="success-output">
                              <strong>🖨️ Output:</strong>
                              <pre>{cell.output}</pre>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Result Display */}
                      {cell.result && (
                        <div className="cell-result">
                          <strong>🔎 Result:</strong>
                          {renderResult(cell.result)}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Data Hierarchy Section - Show when transactional data and sources are selected */}
      {hasTransactionalData && hasTransactionalSources && (
        <div className="section">
          <div className="section-header">Data Hierarchy</div>
          
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Data Hierarchy *</label>
              <MultiselectDropdown
                name="hierarchy"
                options={hierarchyOptions}
                selectedValues={selectedHierarchies}
                onChange={handleHierarchyChange}
                placeholder="Select Data Hierarchy Level(s)"
                showSelectedItems={true}
                onRemoveItem={removeHierarchy}
              />
            </div>
          </div>
        </div>
      )}

      {/* Date Configuration Section with all three inputs in one line and Edit Data button */}
      {hasTransactionalData && hasTransactionalSources && selectedHierarchies.length > 0 && (
        <div className="section">
          <div className="section-header">Date Configuration</div>

          <div className="form-group">
              <label className="form-label">Data Level</label>
              <select 
                className="form-select"
                value={dataLevel}
                onChange={(e) => setDataLevel(e.target.value)}
              >
                <option value="">Select Data Level</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
          
          <div className="form-row three-column-row">
            <div className="form-group">
              <label className="form-label">Start Date *</label>
              <input
                type="date"
                className="form-input"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">End Date *</label>
              <input
                type="date"
                className="form-input"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          {/* Edit Data Button in the same section */}
          {startDate && endDate && (
            <div className="edit-data-section">
              <button 
                className="edit-data-btn"
                onClick={handleEditData}
                disabled={loading}
              >
                Edit Data
              </button>
            </div>
          )}
        </div>
      )}

      {/* Flag Filter Section - Now comes before data preview */}
      {hasTransactionalData && hasTransactionalSources && (
        <div className="section">
          <div className="section-header">Flag Filter Configuration</div>
          
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Flag Filter</label>
              <MultiselectDropdown
                name="flagFilter"
                options={flagOptions}
                selectedValues={flagFilter}
                onChange={handleFlagFilterChange}
                placeholder="Select Flag Filter(s)"
              />
            </div>
          </div>
        </div>
      )}

      {/* Editable Data Section */}
      {hasTransactionalData && hasTransactionalSources && showEditableData && (
        <div className="section">
          <div className="section-header">Editable Data</div>
          
          <div className="editable-data-container">
            <div className="data-table-container">
              <table className="data-table editable-table">
                                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Product</th>
                    <th>Region</th>
                    <th>Store</th>
                    <th>Sales</th>
                    <th>Quantity</th>
                    <th>Flag</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {getFilteredEditableData().map((row, index) => (
                    <tr key={row.id}>
                      <td>{row.id}</td>
                      <td>
                        <input
                          type="text"
                          value={row.product}
                          onChange={(e) => handleCellEdit(index, 'product', e.target.value)}
                          className="editable-cell-input"
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          value={row.region}
                          onChange={(e) => handleCellEdit(index, 'region', e.target.value)}
                          className="editable-cell-input"
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          value={row.store}
                          onChange={(e) => handleCellEdit(index, 'store', e.target.value)}
                          className="editable-cell-input"
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          value={row.sales}
                          onChange={(e) => handleCellEdit(index, 'sales', parseInt(e.target.value))}
                          className="editable-cell-input"
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          value={row.quantity}
                          onChange={(e) => handleCellEdit(index, 'quantity', parseInt(e.target.value))}
                          className="editable-cell-input"
                        />
                      </td>
                      <td>
                        <select
                          value={row.flag}
                          onChange={(e) => handleCellEdit(index, 'flag', e.target.value)}
                          className="editable-cell-select"
                        >
                          <option value={0}>0</option>
                          <option value={1}>1</option>
                        </select>
                      </td>
                      <td>
                        <input
                          type="date"
                          value={row.date}
                          onChange={(e) => handleCellEdit(index, 'date', e.target.value)}
                          className="editable-cell-input"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* KPI Configuration Section */}
      {hasTransactionalData && hasTransactionalSources && selectedHierarchies.length > 0 && startDate && endDate && (
        <div className="section">
          <div className="section-header">KPI Configuration</div>
          
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Select KPI *</label>
              <select 
                className="form-select"
                value={selectedKPI}
                onChange={(e) => setSelectedKPI(e.target.value)}
              >
                <option value="">Select KPI</option>
                {kpiOptions.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Threshold Value</label>
              <input
                type="number"
                className="form-input"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                placeholder="Enter threshold value"
              />
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="action-buttons">
        <button 
          className="btn-primary process-btn"
          onClick={processData}
          disabled={loading}
        >
          {loading ? 'Processing...' : 'Process Data'}
        </button>
        
        <button 
          className="btn-secondary reset-btn"
          onClick={handleReset}
          disabled={loading}
        >
          Reset All
        </button>
      </div>

      {/* Data Preview Section */}
      {showDataTable && (
        <div className="section">
          <div className="section-header">Data Preview</div>
          
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Region</th>
                  <th>Store</th>
                  <th>Sales</th>
                  <th>Quantity</th>
                  <th>Flag</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {getFilteredEditableData().slice(0, 10).map((row, index) => (
                  <tr key={row.id}>
                    <td>{row.product}</td>
                    <td>{row.region}</td>
                    <td>{row.store}</td>
                    <td>{row.sales}</td>
                    <td>{row.quantity}</td>
                    <td>
                      <span className={`flag-badge ${row.flag === 1 ? 'flag-active' : 'flag-inactive'}`}>
                        {row.flag}
                      </span>
                    </td>
                    <td>{row.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {getFilteredEditableData().length > 10 && (
              <div className="table-footer">
                Showing 10 of {getFilteredEditableData().length} records
              </div>
            )}
          </div>
        </div>
      )}

      {/* Master Data Table Section */}
      {showMasterDataTable && (
        <div className="section">
          <div className="section-header">Master Data Results</div>
          
          <div className="data-table-container">
            <div className="info-text">
              Master data processing completed. Results would be displayed here.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductScoping;
