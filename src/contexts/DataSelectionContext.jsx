import React, { createContext, useContext, useState } from 'react';

const DataSelectionContext = createContext();

export const DataSelectionProvider = ({ children }) => {
  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [selectedSourceData, setSelectedSourceData] = useState('');
  const [fileContentDict, setFileContentDict] = useState({});

  return (
    <DataSelectionContext.Provider
      value={{
        selectedRegion,
        setSelectedRegion,
        selectedCountry,
        setSelectedCountry,
        selectedCustomer,
        setSelectedCustomer,
        selectedSourceData,
        setSelectedSourceData,
        fileContentDict,
        setFileContentDict,
      }}
    >
      {children}
    </DataSelectionContext.Provider>
  );
};

export const useDataSelectionContext = () => {
  const context = useContext(DataSelectionContext);
  if (!context) {
    throw new Error('useDataSelectionContext must be used within a DataSelectionProvider');
  }
  return context;
};

export default DataSelectionContext;
