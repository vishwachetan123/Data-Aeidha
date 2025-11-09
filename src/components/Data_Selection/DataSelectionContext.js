import React, { createContext, useState, useContext } from "react";

const DataSelectionContext = createContext();

export const DataSelectionProvider = ({ children }) => {
  const [selectedRegion, setSelectedRegion] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [selectedSourceData, setSelectedSourceData] = useState("");
  const [selectedFile, setSelectedFile] = useState("");
  const [fileContentDict, setFileContentDict] = useState({});
  const [filedict, setFileDict] = useState({});
  const [isFrozen, setIsFrozen] = useState(false);
  const [updateEnabled, setUpdateEnabled] = useState(false);
  const [fileListDropdown, setFileListDropdown] = useState({});
  return (
    <DataSelectionContext.Provider
      value={{
        selectedRegion, setSelectedRegion,
        selectedCountry, setSelectedCountry,
        selectedCustomer, setSelectedCustomer,
        selectedSourceData, setSelectedSourceData,
        selectedFile, setSelectedFile,
        fileContentDict, setFileContentDict,
        isFrozen, setIsFrozen,
        updateEnabled, setUpdateEnabled,
        fileListDropdown, setFileListDropdown
      }}
    >
      {children}
    </DataSelectionContext.Provider>
  );
};

export const useDataSelectionContext = () => useContext(DataSelectionContext);
