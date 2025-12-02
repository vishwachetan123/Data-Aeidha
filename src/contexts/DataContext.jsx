import React, { createContext, useContext, useReducer, useCallback } from 'react';

const DataContext = createContext();

const DataProvider = ({ children }) => {
  const initialState = {
    source: null,
    operations: [],
    currentOperation: null,
    previewData: {
      before: null,
      after: null
    },
    codeLanguage: 'python',
    selectedOperationId: null,
    isLoading: false,
    error: null,
    operationTypes: [
      {
        id: 'filter',
        name: 'Filter',
        icon: 'filter_list',
        description: 'Filter rows based on conditions',
        parameters: [
          { name: 'column', type: 'column', label: 'Column' },
          { name: 'operator', type: 'select', label: 'Operator', options: ['=', '!=', '>', '<', '>=', '<=', 'contains', 'startsWith', 'endsWith'] },
          { name: 'value', type: 'text', label: 'Value' }
        ]
      },
      {
        id: 'transform',
        name: 'Transform',
        icon: 'transform',
        description: 'Transform column values',
        parameters: [
          { name: 'column', type: 'column', label: 'Column' },
          { name: 'operation', type: 'select', label: 'Operation', options: ['uppercase', 'lowercase', 'trim', 'round', 'abs', 'sqrt'] },
          { name: 'newColumnName', type: 'text', label: 'New Column Name (optional)' }
        ]
      },
      {
        id: 'aggregate',
        name: 'Aggregate',
        icon: 'functions',
        description: 'Aggregate data by groups',
        parameters: [
          { name: 'groupBy', type: 'column-multi', label: 'Group By' },
          { name: 'aggregations', type: 'aggregation', label: 'Aggregations' }
        ]
      },
      {
        id: 'sort',
        name: 'Sort',
        icon: 'sort',
        description: 'Sort data by columns',
        parameters: [
          { name: 'columns', type: 'sort-columns', label: 'Sort Columns' }
        ]
      },
      {
        id: 'join',
        name: 'Join',
        icon: 'merge',
        description: 'Join with another dataset',
        parameters: [
          { name: 'rightTable', type: 'dataset', label: 'Right Table' },
          { name: 'on', type: 'text', label: 'Join Key' },
          { name: 'how', type: 'select', label: 'Join Type', options: ['inner', 'left', 'right', 'outer'] }
        ]
      }
    ]
  };

  const reducer = (state, action) => {
    console.log('Dispatching action:', action.type, 'with payload:', action.payload);
    
    let newState = state; // Initialize with current state
    
    switch (action.type) {
      case 'SET_LOADING':
        return { ...state, isLoading: action.payload };
      case 'SET_ERROR':
        return { ...state, error: action.payload };
      case 'SET_SOURCE':
        newState = { 
          ...state, 
          source: action.payload,
          // Don't clear operations when setting a new source
          // operations: [],
          selectedOperationId: null,
          previewData: { before: action.payload?.sampleData || null, after: null }
        };
        break;
      case 'ADD_OPERATION':
        console.log('Current operations before ADD_OPERATION:', state.operations);
        console.log('Adding operation:', action.payload);
        newState = { 
          ...state, 
          operations: [...state.operations, action.payload],
          currentOperation: action.payload,
          selectedOperationId: action.payload.id
        };
        console.log('New operations after ADD_OPERATION:', newState.operations);
        break;
      case 'UPDATE_OPERATION':
        console.log('Updating operation:', action.payload);
        newState = {
          ...state,
          operations: state.operations.map(op => 
            op.id === action.payload.id ? { ...op, ...action.payload } : op
          ),
          currentOperation: action.payload
        };
        console.log('Operations after UPDATE_OPERATION:', newState.operations);
        break;
      case 'REMOVE_OPERATION':
        console.log('Removing operation with ID:', action.payload);
        newState = {
          ...state,
          operations: state.operations.filter(op => op.id !== action.payload),
          selectedOperationId: state.selectedOperationId === action.payload ? null : state.selectedOperationId
        };
        console.log('Operations after REMOVE_OPERATION:', newState.operations);
        break;
      case 'SET_PREVIEW_DATA':
        newState = {
          ...state,
          previewData: {
            ...state.previewData,
            ...action.payload
          }
        };
        break;
      case 'SET_CODE_LANGUAGE':
        newState = { ...state, codeLanguage: action.payload };
        break;
      case 'SELECT_OPERATION':
        newState = { 
          ...state, 
          selectedOperationId: action.payload,
          currentOperation: state.operations.find(op => op.id === action.payload) || null
        };
        break;
      case 'RESET_STATE':
        newState = { ...initialState };
        break;
      default:
        return state;
    }
    
    console.log('New state after', action.type, ':', newState);
    return newState;
  };

  const [state, dispatch] = useReducer(reducer, initialState);

  // Helper function to generate sample data for previews
  const generateSampleData = useCallback((rows = 10, type = 'sales') => {
    const firstNames = ['John', 'Jane', 'Michael', 'Emily', 'David', 'Sarah', 'Robert', 'Lisa', 'William', 'Karen'];
    const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Miller', 'Davis', 'Garcia', 'Rodriguez', 'Wilson'];
    const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose'];
    const statuses = ['Active', 'Inactive', 'Pending', 'Suspended'];
    const departments = ['Sales', 'Marketing', 'Engineering', 'HR', 'Finance', 'IT', 'Operations', 'Customer Service'];
    
    const data = [];
    
    for (let i = 0; i < rows; i++) {
      data.push({
        id: i + 1,
        firstName: firstNames[Math.floor(Math.random() * firstNames.length)],
        lastName: lastNames[Math.floor(Math.random() * lastNames.length)],
        age: Math.floor(Math.random() * 50) + 20,
        email: `user${i + 1}@example.com`,
        phone: `(${Math.floor(Math.random() * 900) + 100}) ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
        address: `${Math.floor(Math.random() * 9999) + 1} ${['Main', 'Oak', 'Pine', 'Maple', 'Cedar', 'Elm', 'Birch', 'Spruce'][Math.floor(Math.random() * 8)]} St`,
        city: cities[Math.floor(Math.random() * cities.length)],
        state: ['NY', 'CA', 'TX', 'FL', 'IL', 'PA', 'OH', 'GA', 'NC', 'MI'][Math.floor(Math.random() * 10)],
        zipCode: Math.floor(Math.random() * 90000) + 10000,
        status: statuses[Math.floor(Math.random() * statuses.length)],
        joinDate: new Date(2020, Math.floor(Math.random() * 36), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
        salary: Math.floor(Math.random() * 100000) + 50000,
        department: departments[Math.floor(Math.random() * departments.length)],
        isActive: Math.random() > 0.3
      });
    }
    
    return data;
  }, []);

  // Memoize the context value to prevent unnecessary re-renders
  const contextValue = React.useMemo(() => ({
    ...state,
    generateSampleData,
    setLoading: (isLoading) => dispatch({ type: 'SET_LOADING', payload: isLoading }),
    setError: (error) => dispatch({ type: 'SET_ERROR', payload: error }),
    setSource: (source) => dispatch({ type: 'SET_SOURCE', payload: source }),
    addOperation: (operation) => {
      const opWithId = { ...operation, id: `op_${Date.now()}` };
      dispatch({ type: 'ADD_OPERATION', payload: opWithId });
      return opWithId;
    },
    updateOperation: (operation) => dispatch({ type: 'UPDATE_OPERATION', payload: operation }),
    removeOperation: (operationId) => dispatch({ type: 'REMOVE_OPERATION', payload: operationId }),
    setPreviewData: (data) => dispatch({ type: 'SET_PREVIEW_DATA', payload: data }),
    setCodeLanguage: (language) => dispatch({ type: 'SET_CODE_LANGUAGE', payload: language }),
    selectOperation: (operationId) => dispatch({ type: 'SELECT_OPERATION', payload: operationId }),
    resetState: () => dispatch({ type: 'RESET_STATE' })
  }), [state, generateSampleData]);

  return <DataContext.Provider value={contextValue}>{children}</DataContext.Provider>;
};

const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

export { useData };
export default DataProvider;
