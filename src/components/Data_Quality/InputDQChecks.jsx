
import React, { useState, useEffect, useRef } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ScatterChart, Scatter, ReferenceLine } from 'recharts';
import "./InputDQChecks.css";
import { useDataSelectionContext } from "../../contexts/DataSelectionContext"; // Adjust the path if needed
import Viewport from "../View_port/Viewport.jsx";
import JupyterNotebook from '../Jupyter_notebook/JupyterNotebook.jsx';
const RechartsGauge = ({ value = 0 }) => {
    const percentage = Math.min(Math.max(value, 0), 100);

    const data = [
        { name: 'Filled', value: percentage },
        { name: 'Empty', value: 100 - percentage }
    ];

    const getColor = (percent) => {
        if (percent < 33) return '#ff4d4d';
        if (percent < 66) return '#ffff4d';
        return '#4CAF50';
    };

    const width = 273;
    const height = 200;
    const fontSize = 20;
    const innerRadius = 80;
    const outerRadius = 100;
    const centerY = height / 2 + 10;


    return (
        <div style={{ height: `${height}px`, width: `${width}px`, position: 'relative', textAlign: 'Center' }}>

            {/* Title */}
            {/* <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>COMPLETENESS</div> */}

            {/* Percentage label ABOVE chart */}
            <div style={{
                fontSize: 16,
                fontWeight: 'bold',
                color: '#333',
                marginBottom: '8px',
                fontfamily: 'Helvetica Neue, Helvetica, Arial, sans-serif'
            }}>
                {percentage.toFixed(1)}%
            </div>

            {/* Chart container */}
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    {/* Background track */}
                    <Pie
                        data={[{ name: 'Track', value: 100 }]}
                        cx="50%"
                        cy={centerY}
                        startAngle={180}
                        endAngle={0}
                        innerRadius={innerRadius}
                        outerRadius={outerRadius}
                        dataKey="value"
                        stroke="none"
                    >
                        <Cell fill="#e0e0e0" />
                    </Pie>

                    {/* Gauge fill */}
                    <Pie
                        data={data}
                        cx="50%"
                        cy={centerY}
                        startAngle={180}
                        endAngle={0}
                        innerRadius={innerRadius}
                        outerRadius={outerRadius}
                        dataKey="value"
                        stroke="none"
                    >
                        <Cell fill={getColor(percentage)} />
                        <Cell fill="transparent" />
                    </Pie>

                    {/* Needle */}
                    <Pie
                        data={[{ name: 'Needle', value: 1 }]}
                        cx="50%"
                        cy={centerY}
                        startAngle={90 - (percentage * 1.8)}
                        endAngle={90 - (percentage * 1.8)}
                        innerRadius={0}
                        outerRadius={outerRadius + 10}
                        dataKey="value"
                        stroke="#666"
                        strokeWidth={2}
                    />

                    {/* Center dot */}
                    <Pie
                        data={[{ name: 'Center', value: 100 }]}
                        cx="50%"
                        cy={centerY}
                        innerRadius={0}
                        outerRadius={5}
                        dataKey="value"
                        stroke="none"
                    >
                        <Cell fill="#666" />
                    </Pie>

                    {/* Ticks */}
                    <text x="10%" y={centerY - 0} fill="#666" textAnchor="middle" style={{ fontSize: fontSize * 0.7 }}>0</text>
                    <text x="50%" y={centerY - 100} fill="#666" textAnchor="middle" style={{ fontSize: fontSize * 0.7 }}>50</text>
                    <text x="92%" y={centerY - 0} fill="#666" textAnchor="middle" style={{ fontSize: fontSize * 0.7 }}>100</text>
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
};

const InputDQChecks = ({ onClose }) => {
    const [displayMessage, setDisplayMessage] = useState("");
    const [activeTab, setActiveTab] = useState("data_quality");
    const [activeTreatmentTab, setActiveTreatmentTab] = useState("treatment_1");
    // const [selectedFile, setSelectedFile] = useState("existing_store_sdm_masked.csv");
    const [selectedPrimaryKey, setSelectedPrimaryKey] = useState("");
    const [primaryKey, setPrimaryKey] = useState('');
    const { fileContentDict, setFileContentDict } = useDataSelectionContext();
    const [copyFileContentDict, setCopyFileContentDict] = useState(() =>
        fileContentDict ? structuredClone(fileContentDict) : {}
    );

    useEffect(() => {
        if (fileContentDict && Object.keys(fileContentDict).length > 0) {
            setCopyFileContentDict(structuredClone(fileContentDict));
        }
    }, [fileContentDict]);


    const [selectedFile, setSelectedFile] = useState("");
    const [selectedFile_NullTreatment, setSelectedFile_NullTreatment] = useState("");//this one is for file selection
    const [nullPercentagesDict, setNullPercentagesDict] = useState({});

    const [droppedNullFileContentDict, setDroppedNullFileContentDict] = useState({});
    const [treatedNullFileContentDict, setTreatedNullFileContentDict] = useState({});

    const [showTreatedNullPreview, setShowTreatedNullPreview] = useState({});
    const [tempDroppedNullData, setTempDroppedNullData] = useState(null);
    const [tempTreatedNullData, setTempTreatedNullData] = useState(null);
    const [tempDroppedOutlierData, setTempDroppedOutlierData] = useState(null);

    const [tempTreatedOutlierData, setTempTreatedOutlierData] = useState(null);

    const [selectedFile_OutlierTreatment, setSelectedFile_OutlierTreatment] = useState("");
    const [activeOutlierTab, setActiveOutlierTab] = useState("show"); // default to "show"
    const [outlierData, setOutlierData] = useState([]);
    const [boxPlotUrl, setBoxPlotUrl] = useState("");
    const [showOutliers, setShowOutliers] = useState(false);
    const [showOutlierTable, setShowOutlierTable] = useState(false);
    const [treatedOutlierFileContentDict, setTreatedOutlierFileContentDict] = useState({});
    const [droppedOutlierFileContentDict, setDroppedOutlierFileContentDict] = useState({});
    const [dropCompleted, setDropCompleted] = useState(false);
    const [outliersTreated, setOutliersTreated] = useState(false);
    const [viewEnabled, setViewEnabled] = useState(false);
    const [showTable, setShowTable] = useState(false);

    useEffect(() => {
        setShowOutliers(false);
        setBoxPlotUrl("");
        setOutlierData([]);
        setShowOutlierTable(false);

    }, [selectedFile_OutlierTreatment]);

    useEffect(() => {
        if (activeTreatmentTab === "treatment_3") {
            setActiveOutlierTreatmentTab("drop");
        }
    }, [activeTreatmentTab]);

    const [selectedFile_DataTransformation, setSelectedFile_DataTransformation] = useState("");
    const [resultDict, setResultDict] = useState({});
    const [selectedResult, setSelectedResult] = useState(null);


    const [resultDf, setResultDf] = useState(null);
    const [printOutput, setPrintOutput] = useState("");

    //const [selectedFileForSQL, setSelectedFileForSQL] = useState("");
    const [droppedNullPreview, setDroppedNullPreview] = useState([]);
    const [treatedCols, setTreatedCols] = useState([]);
    const [showDataQualityResults, setShowDataQualityResults] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const [dataQualityMetrics, setDataQualityMetrics] = useState({
        completeness: 91.4,
        consistency: 96.9,
        accuracy: 97.0,
        uniqueness: 22.0,
        overall: 76.8
    });
    const [dataQualityInsights, setDataQualityInsights] = useState([
        {
            category: "Completeness",
            details: "There are '1' null columns and brand has highest null values."
        },
        {
            category: "Consistency",
            details: "Changes in data type observed in 15 column(s) and outlier percentage is 5.0"
        },
        {
            category: "Accuracy",
            details: "There are 868 duplicate records found."
        },
        {
            category: "Uniqueness",
            details: "Primary keys are not unique:"
        }
    ]);
    const [duplicateKeys, setDuplicateKeys] = useState([
        { column: "prod_key", count: 1930 }
    ]);

    // Null Treatment States
    const [activeNullTreatmentTab, setActiveNullTreatmentTab] = useState("drop");
    const [nullAnalysisData, setNullAnalysisData] = useState([
        { name: 'unnamed_1', value: 98 },
        { name: 'unnamed_2', value: 0 },
        { name: 'brand', value: 0 },
        { name: 'SKU', value: 22 },
        { name: 'upc', value: 0 }
    ]);
    const [selectedNullColumn, setSelectedNullColumn] = useState("Unnamed: 2");
    const [nullTreatmentMethod, setNullTreatmentMethod] = useState("Treat missing values using Machine Learning");
    const [showTreatedNullDataFrame, setShowTreatedNullDataFrame] = useState(false);
    const [showDroppedNullDataFrame, setShowDroppedNullDataFrame] = useState(false);
    const [nullColumnOptions, setNullColumnOptions] = useState([]);

    const nullTreatmentOptions = [
        { value: "Treat missing values using machine learning", label: "Treat missing values using machine learning" },
        { value: "Remove rows with missing values", label: "Remove rows with missing values" },
        { value: "Drop the column", label: "Drop the column" },
        { value: "Treat missing values using Mean, Median or Mode", label: "Treat missing values using Mean, Median or Mode" }
    ];

    const handleTreatNullColumns = async (fileData, columnName, methodLabel) => {
        if (!fileData || !fileData.data || !fileData.columns || !columnName || !methodLabel) {
            alert("Invalid inputs for null treatment.");
            return;
        }

        const payload = {
            data: fileData.data,
            column: columnName,
            method: methodLabel
        };

        try {
            const res = await fetch("http://localhost:8000/api/treat-nulls", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            const result = await res.json();
            console.log("Result", result);
            if (result.ok && result.columns?.length && result.data?.length) {
                setDisplayMessage("Null treatment applied!");

                setTempTreatedNullData({
                    columns: result.columns,
                    data: result.data
                });
                return (<DisplayMessage message={displayMessage} />);
            } else {
                setDisplayMessage("Backend error: " + (result.message || result.error || "Unknown error"));
                return (<DisplayMessage message={displayMessage} />);
            }
        } catch (err) {
            console.error("Error during null treatment:", err);
            setDisplayMessage("Something went wrong during null treatment.");
            return (<DisplayMessage message={displayMessage} />);
        }
    };

    // Outlier Treatment States
    const [activeOutlierTreatmentTab, setActiveOutlierTreatmentTab] = useState("drop");
    const [selectedOutlierColumn, setSelectedOutlierColumn] = useState("");
    const [outlierTreatmentMethod, setOutlierTreatmentMethod] = useState("mean");
    const [outlierColumnOptions, setOutlierColumnOptions] = useState([]);

    useEffect(() => {
        if (activeOutlierTab) {
            setShowTable(false);
        }

    }, [activeOutlierTab]);

    const outlierTreatmentOptions = [
        { value: "mean", label: "Replace with Mean" },
        { value: "median", label: "Replace with Median" },
        { value: "mode", label: "Replace with Mode" },
        { value: "drop", label: "Remove Outlier Rows" },
        { value: "ml", label: "Cap at Percentile" }
    ];
// const [outlierTreatmentOptions, setOutlierTreatmentOptions] = useState([]);

    useEffect(() => {
        if (activeNullTreatmentTab) {
            // const isDropped = droppedNullFileContentDict.hasOwnProperty(selectedFile_NullTreatment);
            // if (isDropped) {
            //     setSelectedFile_NullTreatment("");
            //     // setNullColumnOptions([]);
            //     setSelectedNullColumn("");
            //     setNullTreatmentMethod("");  // Clear it
            // }
            setDisplayMessage("");
            setShowTreatedNullPreview(false);
            setSelectedNullColumn("");
            // setNullColumnOptions([]);
            setNullTreatmentMethod("");
            setShowDroppedNullDataFrame(false);
            setShowTreatedNullDataFrame(false);
            // Set the flag when tab becomes "treat"
        }
    }, [activeNullTreatmentTab]);
    useEffect(() => {
        if (
            !selectedFile_NullTreatment ||
            !copyFileContentDict[selectedFile_NullTreatment]
        ) {
            setNullPercentagesDict({});
            return;
        }

        const { data, columns } = copyFileContentDict[selectedFile_NullTreatment];
        if (!Array.isArray(data) || data.length === 0 || !Array.isArray(columns)) {
            setNullPercentagesDict({});
            return;
        }

        const totalRows = data.length;
        const percentages = {};

        columns.forEach(col => {
            const nullCount = data.filter(
                row => row[col] === "" || row[col] === null || row[col] === undefined
            ).length;
            percentages[col] = +(nullCount / totalRows).toFixed(4); // e.g., 1.0 for 100%
        });

        setNullPercentagesDict(percentages);
    }, [selectedFile_NullTreatment, copyFileContentDict]);

    const isFullyNull = selectedNullColumn &&
        nullPercentagesDict[selectedNullColumn] === 1.0;


    useEffect(() => {
        if (activeOutlierTreatmentTab) {
            const isDropped = droppedOutlierFileContentDict.hasOwnProperty(selectedFile_OutlierTreatment);
            if (isDropped) {
                setSelectedFile_OutlierTreatment("");
                setOutlierColumnOptions([]);
                setSelectedOutlierColumn("");
                setOutlierTreatmentMethod("");  // Clear it
                setBoxPlotUrl("");
                setShowOutlierTable(false);
            }
            // setShowOutlierTable(false);
            setDisplayMessage("");
            setShowTable(false);
            setSelectedOutlierColumn("");
            setOutlierTreatmentMethod("");
            //setShowDroppedNullDataFrame(false);
            //setShowTreatedNullDataFrame(false);

        }
    }, [activeOutlierTreatmentTab]);

    useEffect(() => {
        if (activeTreatmentTab) {
            setDisplayMessage("");
            setShowTreatedNullPreview(false);
            setShowDroppedNullDataFrame(false);
            setShowTreatedNullDataFrame(false);
            setSelectedNullColumn("");
            setNullTreatmentMethod("");
            setSelectedFile_NullTreatment("");


            setActiveOutlierTab("show");
            setBoxPlotUrl("");
            setShowTable(false);
            setShowOutlierTable(false);
            setSelectedFile_OutlierTreatment("");
            setShowOutlierTable(false);
            setSelectedFile_DataTransformation("");

            // Set the flag when tab becomes "treat"
        }
    }, [activeTreatmentTab]);

    useEffect(() => {
        if (Array.isArray(outlierData)) {
            const columnNames = outlierData.map(row => row["Column Name"]);
            const options = columnNames.map(name => ({
                label: name,
                value: name
            }));
            setOutlierColumnOptions(options);
        } else {
            setOutlierColumnOptions([]);
        }
    }, [outlierData]);

    
    // Box plot data for outliers

    // Data Transformation States
    const [activeTransformationTab, setActiveTransformationTab] = useState("python");
    const [pythonCode, setPythonCode] = useState("# Example: Filter DataFrame to include sites having king in its name\nresult = df[df['site_name'].str.upper().str.contains('KING')]");
    const [sqlQuery, setSqlQuery] = useState("SELECT * FROM df WHERE upper(city_name) like '%RIYADH%'");
    const [selectedOperation, setSelectedOperation] = useState("groupby");
    const [selectedGroupByColumns, setSelectedGroupByColumns] = useState([]);
    const [selectedAggregateColumns, setSelectedAggregateColumns] = useState([]);

    const renderTable = (fileName, fileDict) => {

        // Basic validation
        if (!fileName || !fileDict || !fileDict[fileName]) {
            return;
        }

        const fileData = fileDict[fileName];
        const data = fileData.data;

        // Validate the data
        if (!Array.isArray(data) || data.length === 0 || typeof data[0] !== 'object') {
            return <p style={{ marginLeft: '200px' }}>No data available in the selected file.</p>;
        }

        const columns = Object.keys(data[0]); // Get headers from first row

        return (
            <Viewport
                data={data}
                columns={columns}
                itemHeight={50}
                height={400}
            />
        );
    };


    const DisplayMessage = ({ message }) => {
        if (!message) return null; // Don't render anything if there's no message

        return (
            <div className="info-message" style={{
                display: 'flex', justifyContent: 'center',
                margin: '16px 0',
                padding: '10px 14px',
                borderRadius: '8px',
                //backgroundColor: '#e0f7e9',
                color: '#ff0000',
                fontWeight: 500
            }}>
                {message}
            </div>
        );
    };

    useEffect(() => {
        setSelectedResult(null);

    }, [activeTransformationTab]);


    useEffect(() => {
        if (!selectedFile_NullTreatment) return;
        const fileObj = copyFileContentDict[selectedFile_NullTreatment];
        if (!fileObj) return;
        const totalRows = fileObj.data.length;
        const options = fileObj.columns
            .map(col => {
                const nullCount = fileObj.data.filter(
                    row => row[col] === "" || row[col] === null || row[col] === undefined
                ).length;
                return {
                    value: col,
                    label: col,
                    percent: (nullCount / totalRows) * 100
                };
            })
            .filter(opt => opt.percent > 90).sort((a, b) => a.label.localeCompare(b.label));
        setNullColumnOptions(options);
    }, [selectedFile_NullTreatment, copyFileContentDict]);

    const renderHighNullColumnsTable = (nullThreshold = 95) => {
        if (
            !selectedFile_NullTreatment ||
            !fileContentDict ||
            !fileContentDict[selectedFile_NullTreatment]
        ) {
            return;
        }

        const fileObj = copyFileContentDict[selectedFile_NullTreatment];
        const data = fileObj.data;
        const columns = fileObj.columns;

        if (!Array.isArray(data) || data.length === 0 || !Array.isArray(columns)) {
            return <p style={{ marginLeft: '200px' }}>No valid data found.</p>;
        }

        const totalRows = data.length;

        const highNullCols = Object.entries(nullPercentagesDict)
            .map(([col, fraction]) => ({
                col,
                percentage: +(fraction * 100).toFixed(2)
            }))
            .filter(item => item.percentage > nullThreshold)
            .sort((a, b) => b.percentage - a.percentage);

        if (highNullCols.length === 0) {
            return <p style={{ color: '#f51c1c', display: 'flex', justifyContent: 'center', fontweight: '400' }}>
                No columns with more than {nullThreshold}% null values.
            </p>;
        }

        const tableData = highNullCols.map(item => ({
            "Column Name": item.col,
            "NULL Percentage": `${item.percentage}%`,
        }));

        const displayColumns = ["Column Name", "NULL Percentage"];
        const itemHeight = 40;
        const rowCount = tableData.length;

        const dynamicHeight = Math.min(rowCount * 40, 400);

        return (
            <div style={{ marginTop: '30px' }}>
                <h4 style={{ display: 'flex', justifyContent: 'center' }}>
                    Columns with &gt;{nullThreshold}% NULL values
                </h4>
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <Viewport
                        data={tableData}
                        columns={displayColumns}
                        itemHeight={40}
                        height={dynamicHeight}
                    />
                </div>
            </div>
        );
    };

    // Primary key options
    const primaryKeyOptions = [
        { value: "id", label: "ID" },
        { value: "data_provider_key", label: "Data Provider Key" },
        { value: "site_key", label: "Site Key" },
        { value: "store_id", label: "Store ID" },
    ];

    // Faster data loading function - no delay
    const fetchDataQualityMetrics = async (primaryKey) => {
        setIsLoading(true);

        try {

            const mockResponse = {
                metrics: {
                    completeness: 91.4,
                    consistency: 96.9,
                    accuracy: 97.0,
                    uniqueness: 22.0,
                    overall: 76.8
                },
                insights: [
                    {
                        category: "Completeness",
                        details: "There are '1' null columns and brand has highest null values."
                    },
                    {
                        category: "Consistency",
                        details: "Changes in data type observed in 15 column(s) and outlier percentage is 5.0"
                    },
                    {
                        category: "Accuracy",
                        details: "There are 868 duplicate records found."
                    },
                    {
                        category: "Uniqueness",
                        details: "Primary keys are not unique:"
                    }
                ],
                duplicateKeys: [
                    { column: "prod_key", count: 1930 }
                ]
            };

            setDataQualityMetrics(mockResponse.metrics);
            setDataQualityInsights(mockResponse.insights);
            setDuplicateKeys(mockResponse.duplicateKeys);

        } catch (error) {
            console.error("Error fetching data quality metrics:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCheckDataQuality = () => {
        if (!selectedPrimaryKey) {
            alert("Please select a primary key first");
            return;
        }

        fetchDataQualityMetrics(selectedPrimaryKey).then(() => {
            setShowDataQualityResults(true);
        });
    };
    const handleOperationChange = (e) => {
        setSelectedOperation(e.target.value);
    };

    const handleRunPython = async () => {
        const selectedData = copyFileContentDict[selectedFile_DataTransformation]?.data;

        if (!selectedData) {
            alert("No file data selected!");
            return;
        }

        try {
            const response = await fetch("http://localhost:8000/run-python", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    code: pythonCode,
                    df_data: selectedData,
                }),
            });

            const data = await response.json();
            if (data.print_output?.trim()) {
                setPrintOutput(data.print_output);
            } else {
                setPrintOutput("");  // or null
            }

            if (data.result_df) {
                setResultDict({ "__python_result__": { data: data.result_df } });
                setSelectedResult("__python_result__");
            } else {
                setResultDict({});
                setSelectedResult("");
            }
        } catch (error) {
            console.error("Error running Python code:", error);
            setPrintOutput("Client-side error: " + error.message);
        }
    };


    const handleRunSql = async () => {
        if (!selectedFile_DataTransformation || !fileContentDict[selectedFile_DataTransformation]?.data) {
            alert("Please select a file.");
            return;
        }

        try {
            const response = await fetch("http://localhost:8000/run-sql", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    query: sqlQuery,
                    data: fileContentDict[selectedFile_DataTransformation].data,
                }),
            });

            const result = await response.json();

            if (result.error) {
                alert("SQL Error: " + result.error);
            } else {
                setResultDict({ "__sql_result__": { data: result.result_df } });
                setSelectedResult("__sql_result__");
            }

        } catch (err) {
            console.error("Error running SQL:", err);
        }
    };


    const handleDropNullColumns = async () => {
        if (!selectedFile_NullTreatment) return;
        if (droppedNullFileContentDict[selectedFile_NullTreatment]) {
            setDisplayMessage("This file has already been processed and all columns with NULL percentage > 95% have been dropped.");
            return (<DisplayMessage message={displayMessage} />);
        }

        const fileObj = copyFileContentDict[selectedFile_NullTreatment];
        const payload = {
            filename: selectedFile_NullTreatment,
            data: fileObj.data,
            columns: fileObj.columns
        };

        try {
            const res = await fetch("http://localhost:8000/api/drop-null-columns", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            const updated = await res.json();

            // Only preview (don't commit here)
            setShowTreatedNullPreview(true);
            setDroppedNullPreview(updated.data.slice(0, 5));
            setTreatedCols(updated.columns);
            setSelectedNullColumn("");
            setNullTreatmentMethod("");

            // Optionally store entire treated file temporarily for commit
            setTempDroppedNullData({
                columns: updated.columns,
                data: updated.data
            });

            setDisplayMessage(`Dropped all columns with NULL percentage > 95%`);
            setTimeout(() => {
                setDisplayMessage("");
            }, 3000);
        } catch (error) {
            console.error("Error during drop:", error);
            alert("Failed to drop columns. Please try again.");
        }
    };

    const updateFileInDict = (setDictFunction, fileKey, fileContent) => {
        if (!fileKey || !fileContent || !fileContent.columns || !fileContent.data) {
            setDisplayMessage("Invalid input: Make sure file and content are provided.");
            setTimeout(() => setDisplayMessage(""), 3000);
            return;
        }

        setDictFunction(prev => ({
            ...prev,
            [fileKey]: {
                columns: fileContent.columns,
                data: fileContent.data
            }
        }));

        setDisplayMessage("Changes committed and modified file has been stored.");
    };





    const handleShowOutliers = () => {
        if (!selectedFile_OutlierTreatment || !fileContentDict[selectedFile_OutlierTreatment]) return;
        const dataToSend = fileContentDict[selectedFile_OutlierTreatment].data;
        console.log("clicked Show Outliers")
        fetch("http://localhost:8000/get-outlier-summary", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ data: dataToSend })
        })
            .then(res => res.json())
            .then(data => {
                console.log("Outlier response:", data);
                setOutlierData(data.outliers);           // table
                setBoxPlotUrl(data.box_plot_url);        // base64 image
                setShowOutliers(true);                   // toggle visibility
            })
            .catch(err => console.error("Outlier fetch failed", err));
    };

    // In a real app, this would drop all outlier columns
    const handleDropOutlierColumns = async () => {
        const rawData = copyFileContentDict[selectedFile_OutlierTreatment]?.data;

        if (!rawData) {
            console.warn("No data to process.");
            setDisplayMessage("No data available for outlier removal.");
            return;
        }

        try {
            const response = await fetch("http://localhost:8000/drop-outlier-columns", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ data: rawData }),
            });

            if (!response.ok) {
                throw new Error("Failed to drop outliers");
            }

            const result = await response.json();

            // Update state with cleaned data
            setTempDroppedOutlierData({
                columns: result.columns,
                data: result.data,
            });

            // Optional: log new data
            console.log("Dropped Outlier Columns:", result.dropped_columns);
            console.log("New Columns:", result.columns);
            console.log("Cleaned Data:", result.data);

            // Trigger display message
            setDisplayMessage("Dropped all outlier columns");
            return (<DisplayMessage message={displayMessage} />);
        } catch (error) {
            console.error("Error while dropping outliers:", error);
            setDisplayMessage("Error during outlier removal");
            return (<DisplayMessage message={displayMessage} />);
        }
    };



    const submitOutlierTreatment = async () => {

        const fileData = copyFileContentDict[selectedFile_OutlierTreatment]?.data;
        if (!fileData) {
            alert("No data available for the selected file.");
            return;
        }

        try {
            const res = await fetch("http://localhost:8000/apply-outlier-treatment", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    data: fileData,
                    column: selectedOutlierColumn,
                    method: outlierTreatmentMethod,
                }),
            });

            const result = await res.json();

            if (result.ok && result.columns?.length && result.data?.length) {
                setDisplayMessage(`Applied ${outlierTreatmentMethod} to ${selectedOutlierColumn}`);
                // ✅ Update dict with treated data
                setTempTreatedOutlierData({
                    columns: result.columns,  // ✅ Use parsed result
                    data: result.data
                });
                return (<DisplayMessage message={displayMessage} />);
            } else {
                alert("Failed: " + result.error);
            }

        } catch (error) {
            console.error("Treatment failed:", error);
            alert("Something went wrong while applying treatment.");
        }

    };


    return (
        <div className="input-dq-container">
            <div className="header">
                <h1>Input Data Quality Checks</h1>

            </div>

            <div className="tabs">
                <div
                    className={`tab ${activeTab === "data_quality" ? "active" : ""}`}
                    style={{ left: "20px", top: "50px", position: "fixed" }}
                    onClick={() => {
                        setActiveTab("data_quality");

                    }}
                >
                    Data Quality
                </div>
                <div
                    className={`tab ${activeTab === "treatment" ? "active" : ""}`}
                    style={{ left: "170px", top: "50px", position: "fixed" }}
                    onClick={() => {
                        setActiveTab("treatment");

                    }}
                >
                    Treatment
                </div>
            </div>

            {activeTab === "data_quality" && (
                <div className="tab-content">
                    <div className="data-quality-controls">
                        <div className="primary-key-selector">
                            {/* <label>Select a primary Key</label> */}
                            <select
                                className="primary-key-dropdown"
                                value={selectedPrimaryKey}
                                onChange={(e) => setSelectedPrimaryKey(e.target.value)}
                            >
                                <option value="">Select a Primary Key</option>
                                {primaryKeyOptions.map(option => (
                                    <option key={option.value} value={option.value}>{option.label}</option>
                                ))}
                            </select>
                        </div>

                        <button
                            className={`check-quality-btn ${isLoading ? 'loading' : ''}`}
                            onClick={handleCheckDataQuality}
                            disabled={isLoading}
                        >
                            {isLoading ? 'Processing...' : 'Check Data Quality'}
                        </button>
                    </div>

                    {showDataQualityResults && (
                        <div className="data-quality-results">
                            <div className="quality-metrics">
                                <h2 className="data-quality-title">Key Data Quality Indicators</h2>
                                <div className="metric-grid">
                                    <div className="metric-box">
                                        <h3>COMPLETENESS</h3>
                                        <RechartsGauge
                                            value={dataQualityMetrics.completeness}
                                        // size="large"
                                        />
                                    </div>

                                    <div className="metric-box">
                                        <h3>CONSISTENCY</h3>
                                        <RechartsGauge
                                            value={dataQualityMetrics.consistency}
                                        // size=""
                                        />
                                    </div>

                                    <div className="metric-box">
                                        <h3>ACCURACY</h3>
                                        <RechartsGauge
                                            value={dataQualityMetrics.accuracy}
                                        // size="small"
                                        />
                                    </div>

                                    <div className="metric-box">
                                        <h3>UNIQUENESS</h3>
                                        <RechartsGauge
                                            value={dataQualityMetrics.uniqueness}
                                        // size="small"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="overall-quality-section">
                                <div className="quality-insight-container">
                                    <h2 className="overall-quality-label">Overall Data Health</h2>
                                    <div className="overall-gauge-grid">
                                        <div className="overall-gauge-container">
                                            <h3>OVERALL DATA QUALITY</h3>
                                            <RechartsGauge
                                                value={dataQualityMetrics.overall}
                                                size="large"
                                            />

                                        </div>
                                    </div>
                                    <div className="insights-feed">
                                        <h3>Insights Feed</h3>
                                        <ul className="insights-list">
                                            {dataQualityInsights.map((insight, index) => (
                                                <li key={index}>
                                                    <strong>{insight.category}:</strong> {insight.details}
                                                </li>
                                            ))}
                                            {duplicateKeys.map((duplicate, index) => (
                                                <li key={`duplicate-${index}`} className="indented">
                                                    Column '{duplicate.column}': {duplicate.count} duplicate value(s)
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {activeTab === "treatment" && (
                <div className="tab-content">
                    <div className="treatment-tabs">
                        <div
                            className={`tab ${activeTreatmentTab === "treatment_1" ? "active" : ""
                                }`}
                            onClick={() => {
                                setActiveTreatmentTab("treatment_1");

                            }
                            }
                        >
                            Null Treatment
                        </div>
                        <div
                            className={`tab ${activeTreatmentTab === "treatment_2" ? "active" : ""
                                }`}
                            onClick={() => setActiveTreatmentTab("treatment_2")}
                        >
                            Outlier Treatment
                        </div>
                        <div
                            className={`tab ${activeTreatmentTab === "treatment_3" ? "active" : ""
                                }`}
                            onClick={() => setActiveTreatmentTab("treatment_3")}
                        >
                            Data Transformation
                        </div>
                    </div>
                    {activeTreatmentTab === "treatment_1" && (
                        <div className="tab-content">

                            <div className="null-analysis-section">
                                <div className="outlier-controls">
                                    {/* <</div>h3> Select the file</h3> */}
                                    <select
                                        value={selectedFile_NullTreatment}
                                        onChange={e => {
                                            setSelectedFile_NullTreatment(e.target.value);
                                            setShowTreatedNullPreview(false);
                                        }}
                                        style={{
                                            padding: '8px',
                                            minWidth: '50px',
                                            margin: '20px 12px 14px 40px', width: '50%',
                                            display: 'block',
                                            border: '2px solid #6a3093',      // Purple border
                                            borderRadius: '10px',             // Rounded corners
                                            outline: 'none'
                                        }}
                                    >
                                        <option value="">Select the file</option>

                                        {Object.keys(copyFileContentDict).map(filename => (
                                            <option key={filename} value={filename}>
                                                {filename}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            {selectedFile_NullTreatment && (
                                <>
                                    <h3 className="section-title">Top 10 columns with highest NULL percentage</h3>
                                    <NullPercentageBarChart
                                        key={selectedFile_NullTreatment + copyFileContentDict[selectedFile_NullTreatment]?.columns?.join(",") || ""}
                                        fileContentDict={copyFileContentDict}
                                        filename={selectedFile_NullTreatment}
                                    />

                                </>
                            )}


                            {/* Null treatment tabs - Image 2 */}

                            <div className="outlier-treatment-tabs">
                                <div
                                    className={`outlier-tab ${activeOutlierTreatmentTab === "drop" ? "active" : ""}`}
                                    onClick={() => {
                                        setActiveNullTreatmentTab("drop");
                                        setActiveOutlierTreatmentTab("drop");
                                    }
                                    }
                                >
                                    Drop Null columns
                                </div>
                                <div
                                    className={`outlier-tab ${activeOutlierTreatmentTab === "treat" ? "active" : ""}`}
                                    onClick={() => {
                                        setActiveNullTreatmentTab("treat");
                                        setActiveOutlierTreatmentTab("treat");
                                    }
                                    }
                                >
                                    Treat null columns
                                </div>

                            </div>

                            {/* Show content based on active null treatment tab */}
                            {activeNullTreatmentTab === "drop" && (
                                <>

                                    <div className="null-treatment-controls">
                                        {renderHighNullColumnsTable(95)}

                                        <button
                                            className="action-button"
                                            onClick={handleDropNullColumns}
                                        >
                                            Drop all Null Columns with NULL Percentage &gt; 95%
                                        </button>
                                        {(!showDroppedNullDataFrame) && displayMessage && (
                                            <>
                                                <DisplayMessage message={displayMessage} />
                                                {/* You can show something else based on this */}
                                            </>
                                        )}
                                        <div className="df-wrapper">

                                            <button
                                                className="df-toggle-button"

                                                onClick={() => setShowDroppedNullDataFrame(!showDroppedNullDataFrame)}
                                            >
                                                Show/hide the DataFrame after treatment
                                            </button>

                                        </div>
                                        {showDroppedNullDataFrame && droppedNullPreview.length > 0 && (
                                            <>
                                                <h3 style={{
                                                    display: 'flex', justifyContent: 'center',
                                                    margin: '16px 0',
                                                    padding: '10px 14px',
                                                    borderRadius: '8px',
                                                    //backgroundColor: '#e0f7e9',
                                                    color: '#380c43',
                                                    fontWeight: 600
                                                }} >Preview of Modified Dataset</h3>

                                                <Viewport
                                                    data={droppedNullPreview}
                                                    columns={treatedCols}
                                                    itemHeight={40}
                                                    height={Math.min(droppedNullPreview.length * 40, 400)}
                                                />
                                            </>
                                        )}

                                        <button
                                            className="commit-button"
                                            onClick={() => {
                                                updateFileInDict(setDroppedNullFileContentDict, selectedFile_NullTreatment, tempDroppedNullData);
                                                updateFileInDict(setCopyFileContentDict, selectedFile_NullTreatment, tempDroppedNullData);

                                            }}
                                        >
                                            Commit this change to the data
                                        </button>
                                        {(showDroppedNullDataFrame) && displayMessage && (
                                            <>
                                                <DisplayMessage message={displayMessage} />
                                                {/* You can show something else based on this */}
                                            </>
                                        )}

                                    </div>

                                </>
                            )}

                            {activeNullTreatmentTab === "treat" && (
                                <>

                                    <div className="null-treat-content">
                                        {/* Null treatment options - Image 3 */}
                                        <div className="null-columns-info">

                                            <div className="null-treatment-controls">

                                                {renderHighNullColumnsTable(90)}
                                                <div className="column-selector">
                                                    <label>Select a column to treat</label>
                                                    <select
                                                        value={selectedNullColumn}
                                                        onChange={(e) => setSelectedNullColumn(e.target.value)}
                                                        className="treatment-select"
                                                    >
                                                        <option value="">Select a column</option>
                                                        {nullColumnOptions.map(option => (
                                                            <option key={option.value} value={option.value}>{option.label}</option>
                                                        ))}
                                                    </select>
                                                </div><div className='column-selector'>
                                                    <label>Choose how to handle missing values in {selectedNullColumn}:</label>
                                                    <select
                                                        value={nullTreatmentMethod}
                                                        onChange={(e) => setNullTreatmentMethod(e.target.value)}
                                                        className="treatment-select treatment-method-select"
                                                        disabled={!selectedNullColumn} // disables entire dropdown until a column is selected
                                                    >
                                                        <option value="" disabled>
                                                            Select a Null Treatment Method
                                                        </option>
                                                        {nullTreatmentOptions.map(option => (
                                                            <option key={option.value} value={option.value} disabled={isFullyNull && option.value !== "Drop the column"}>
                                                                {option.label}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

                                                <button
                                                    className="commit-button"
                                                    onClick={() => handleTreatNullColumns(copyFileContentDict[selectedFile_NullTreatment], selectedNullColumn, nullTreatmentMethod)}
                                                >
                                                    Submit
                                                </button>

                                                <div className="df-wrapper">

                                                    <button
                                                        className="df-toggle-button"
                                                        onClick={() => setShowTreatedNullDataFrame(!showTreatedNullDataFrame)}
                                                    >
                                                        Show/hide the DataFrame after treatment
                                                    </button>
                                                </div>

                                                <button
                                                    className="commit-button"
                                                    onClick={
                                                        () => {
                                                            updateFileInDict(setTreatedNullFileContentDict, selectedFile_NullTreatment, tempTreatedNullData);
                                                            updateFileInDict(setCopyFileContentDict, selectedFile_NullTreatment, tempTreatedNullData);

                                                        }}
                                                >
                                                    Commit this change to the data
                                                </button>
                                                {displayMessage && (
                                                    <>
                                                        <DisplayMessage message={displayMessage} />
                                                        {/* You can show something else based on this */}
                                                    </>
                                                )}
                                                {showDroppedNullDataFrame && droppedNullPreview.length > 0 && (
                                                    <table>
                                                        <thead>
                                                            <tr>
                                                                {treatedCols.map(col => <th key={col}>{col}</th>)}
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {droppedNullPreview.map((row, idx) => (
                                                                <tr key={idx}>
                                                                    {treatedCols.map(col => <td key={col}>{row[col]}</td>)}
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                )}

                                            </div>
                                        </div>
                                        {showTreatedNullDataFrame && tempTreatedNullData?.columns?.length > 0 && tempTreatedNullData?.data?.length > 0 && (
                                            <div className="null-treatment-preview">
                                                <div>
                                                    <h4 className="purple-underline-heading">Treated Data Preview</h4>
                                                </div>

                                                <Viewport
                                                    columns={tempTreatedNullData.columns}
                                                    data={tempTreatedNullData.data}
                                                    itemHeight={40}
                                                    height={400}
                                                />
                                            </div>
                                        )}

                                    </div>
                                </>
                            )}
                        </div>
                    )}
                    {activeTreatmentTab === "treatment_2" && (
                        <div className="tab-content">

                            <div className="outlier-analysis-section">
                                <div className="outlier-controls">
                                    {/* <h3> List of files in the selected folder structure:  </h3> */}
                                    <select
                                        style={{
                                            padding: '8px',
                                            minWidth: '200px',
                                            margin: '20px 12px 14px 0px', width: '93%',
                                            display: 'block',
                                            border: '2px solid #6a3093',      // Purple border
                                            borderRadius: '10px',             // Rounded corners
                                            outline: 'none'
                                        }}
                                        value={selectedFile_OutlierTreatment}
                                        onChange={e => setSelectedFile_OutlierTreatment(e.target.value)}
                                    // style={{ marginLeft: '200px', padding: '8px', minWidth: 200, margin: '20px 12px 14px 0' }}
                                    >
                                        <option value="">Select the file</option>
                                        {Object.keys(copyFileContentDict).map(filename => (
                                            <option
                                                key={filename}
                                                value={filename}
                                                disabled={droppedOutlierFileContentDict.hasOwnProperty(filename)}
                                                style={{
                                                    color: droppedOutlierFileContentDict.hasOwnProperty(filename) ? 'grey' : 'black'
                                                }}
                                            >
                                                {filename}
                                            </option>
                                        ))}
                                    </select>

                                </div>

                                <div className="outlier-treatment-tabs">
                                    <div
                                        className={`outlier-tab ${activeOutlierTab === "show" ? "active" : ""}`}
                                        onClick={() => {
                                            //setActiveOutlierTreatmentTab("drop");
                                            setActiveOutlierTab("show");
                                            if (selectedFile_OutlierTreatment) {
                                                setShowOutlierTable(true);
                                                setOutlierData([]);

                                            } else {
                                                setShowOutlierTable(false);
                                                setBoxPlotUrl("");
                                            }
                                            handleShowOutliers();

                                            // handleShowOutliers();
                                            // fetch table and box plot
                                        }}
                                    >
                                        Show Outlier Columns
                                    </div>
                                    <div
                                        className={`outlier-tab ${activeOutlierTab === "hide" ? "active" : ""}`}
                                        onClick={() => {
                                            // setActiveOutlierTreatmentTab("drop");
                                            setActiveOutlierTab("hide");
                                            setShowOutlierTable(false);
                                        }
                                        }
                                    >
                                        Hide Outlier Columns
                                    </div>
                                </div>



                                <div className={`outlier-table-wrapper ${showOutlierTable ? "expand" : "collapse"}`}>
                                    {showOutliers && showOutlierTable && (
                                        <>
                                            {/* Table */}
                                            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
                                                <h4 className="purple-underline-heading" >Outlier Summary</h4>

                                                <Viewport
                                                    data={outlierData}
                                                    columns={["Column Name", "Outlier Count", "Outlier Percentage"]}
                                                    itemHeight={40}
                                                    height={Math.min(outlierData.length * 40, 400)}
                                                />
                                            </div>
                                        </>
                                    )}
                                </div>
                                {/* Box Plot */}
                                {showOutliers && boxPlotUrl && (
                                    <div className="box-plot-section">
                                        {/* <h4>Box Plots</h4> */}
                                        <img
                                            src={boxPlotUrl}
                                            alt="Box Plots"
                                            style={{ maxWidth: "100%", borderRadius: "8px", marginTop: "20px" }}
                                        />
                                    </div>
                                )}


                                <div className="outlier-treatment-tabs">
                                    <div
                                        className={`outlier-tab ${activeOutlierTreatmentTab === "drop" ? "active" : ""}`}
                                        onClick={() => setActiveOutlierTreatmentTab("drop")}>

                                        Drop outlier columns
                                    </div>
                                    <div
                                        className={`outlier-tab ${activeOutlierTreatmentTab === "treat" ? "active" : ""}`}
                                        onClick={() => {
                                            setActiveOutlierTreatmentTab("treat");
                                            const outlierColumnNames = outlierData.map(row => row["Column Name"]);
                                        }}>

                                        Treat outlier columns
                                    </div>
                                </div>

                                {activeOutlierTreatmentTab === "drop" && (
                                    <>
                                        <button
                                            className="commit-button"
                                            onClick={handleDropOutlierColumns}
                                        >
                                            Drop all Outlier Columns
                                        </button>
                                        <div className="df-wrapper">
                                            <button
                                                className="df-toggle-button"
                                                disabled={showTable}
                                                onClick={() => {
                                                    setShowTable(!showTable);
                                                    setViewEnabled(true);
                                                }}
                                            >
                                                Show/hide the DataFrame after treatment

                                            </button>
                                        </div>
                                        {showTable && tempDroppedOutlierData?.columns?.length > 0 && tempDroppedOutlierData?.data?.length > 0 && (

                                            <>
                                                <h3 style={{
                                                    display: 'flex', justifyContent: 'center',
                                                    margin: '16px 0',
                                                    padding: '10px 14px',
                                                    borderRadius: '8px',
                                                    //backgroundColor: '#e0f7e9',
                                                    color: '#380c43',
                                                    fontWeight: 600
                                                }} >Preview of Modified Dataset</h3>
                                                <div style={{
                                                    width: "95%", marginLeft: 'auto',
                                                    marginRight: 'auto'
                                                }}>
                                                    <Viewport
                                                        data={tempDroppedOutlierData.data}
                                                        columns={tempDroppedOutlierData.columns}
                                                        itemHeight={40}
                                                        height={(400)}
                                                    />
                                                </div>
                                            </>


                                        )}


                                        <button
                                            className="commit-button"
                                            disabled={!viewEnabled}
                                            onClick={() => {
                                                updateFileInDict(
                                                    setDroppedOutlierFileContentDict,
                                                    selectedFile_OutlierTreatment,
                                                    tempDroppedOutlierData
                                                );
                                                updateFileInDict(
                                                    setCopyFileContentDict,
                                                    selectedFile_OutlierTreatment,
                                                    tempDroppedOutlierData);
                                            }
                                            }
                                        >
                                            Commit
                                        </button>
                                        {displayMessage && (
                                            <>
                                                <DisplayMessage message={displayMessage} />
                                                {/* You can show something else based on this */}
                                            </>
                                        )}

                                    </>
                                )}


                                {activeOutlierTreatmentTab === "treat" && (
                                    <div className="outlier-treat-content">
                                        <div className="outlier-treatment-controls">
                                            <div className="column-selector">
                                                <label>Select the outlier column to be treated</label>
                                                <select
                                                    value={selectedOutlierColumn}
                                                    onChange={(e) => setSelectedOutlierColumn(e.target.value)}
                                                    className="treatment-select"
                                                >
                                                    <option value="" disabled>Select a column</option>
                                                    {outlierColumnOptions.map(option => (
                                                        <option key={option.value} value={option.value}>{option.label}</option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div className="column-selector">
                                                <label>Choose how to handle the outliers in {selectedOutlierColumn}:</label>
                                                <select
                                                    value={outlierTreatmentMethod}
                                                    onChange={(e) => setOutlierTreatmentMethod(e.target.value)}
                                                    className="treatment-select treatment-method-select"
                                                >
                                                    {outlierTreatmentOptions.map(option => (
                                                        <option key={option.value} value={option.value}>{option.label}</option>
                                                    ))}
                                                </select>
                                            </div>



                                            <button
                                                className="commit-button"
                                                onClick={submitOutlierTreatment}
                                            >
                                                Submit
                                            </button>
                                            <div className="df-wrapper">

                                                <button
                                                    className="df-toggle-button"

                                                    onClick={() => setShowTable(true)}
                                                >
                                                    Show/hide the DataFrame after treatment
                                                </button>

                                            </div>
                                            {showTable && tempTreatedOutlierData?.columns?.length > 0 &&
                                                tempTreatedOutlierData?.data?.length > 0 && (
                                                    <>
                                                        <div >
                                                            <h4 style={{ fontWeight: '600', marginBottom: '12px', display: 'flex', justifyContent: 'center' }}>
                                                                Treated Data Preview

                                                            </h4>
                                                        </div>
                                                        <div style={{ display: 'flex', justifyContent: 'center', border: '1px solid #ddd', borderRadius: '12px', padding: '16px', background: '#fafafa' }}>
                                                            <Viewport
                                                                data={tempTreatedOutlierData.data}
                                                                columns={tempTreatedOutlierData.columns}
                                                                itemHeight={40}
                                                                height={400}
                                                            />
                                                        </div>
                                                    </>
                                                )}


                                            <button
                                                className="commit-button"
                                                onClick={() => {
                                                    updateFileInDict(setTreatedOutlierFileContentDict, selectedFile_OutlierTreatment, tempTreatedOutlierData);
                                                    updateFileInDict(setCopyFileContentDict, selectedFile_OutlierTreatment, tempTreatedOutlierData);

                                                }}
                                            >
                                                Commit this change to the data
                                            </button>
                                            <DisplayMessage message={displayMessage} />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                    {activeTreatmentTab === "treatment_3" && (

                        <div className="tab-content">
                            <div>
                                <select
                                    style={{
                                        padding: '8px',
                                        minWidth: '200px',
                                        margin: '20px auto 14px auto', width: '93%',
                                        display: 'block',
                                        border: '2px solid #6a3093',      // Purple border
                                        borderRadius: '10px',             // Rounded corners
                                        outline: 'none',
                                        maxWidth: '420px'
                                    }}
                                    value={selectedFile_DataTransformation}
                                    onChange={e => setSelectedFile_DataTransformation(e.target.value)}
                                // style={{ marginLeft: '200px', padding: '8px', minWidth: 200, margin: '20px 12px 14px 0' }}
                                >
                                    <option value="" disabled>Select the file</option>
                                    {Object.keys(copyFileContentDict).map(filename => (
                                        <option key={filename} value={filename}>{filename}</option>
                                    ))}
                                </select>

                                {
                                    renderTable(selectedFile_DataTransformation, copyFileContentDict)}


                            </div>


                            <div className="transformation-tabs">
                                <div
                                    className={`transform-tab ${activeTransformationTab === "python" ? "active" : ""}`}

                                    onClick={() => setActiveTransformationTab("python")}
                                >
                                    PYTHON ANALYSIS
                                </div>
                                <div
                                    className={`transform-tab ${activeTransformationTab === "sql" ? "active" : ""}`}
                                    onClick={() => setActiveTransformationTab("sql")}
                                >
                                    SQL ANALYSIS
                                </div>
                                <div
                                    className={`transform-tab ${activeTransformationTab === "functions" ? "active" : ""}`}
                                    onClick={() => setActiveTransformationTab("functions")}
                                >
                                    EXISTING FUNCTIONS
                                </div>
                                <div
                                    className={`transform-tab ${activeTransformationTab === "jupyternotebook" ? "active" : ""}`}
                                    onClick={() => {
                                        setActiveTransformationTab("jupyternotebook");

                                    }
                                    }
                                >
                                    JUPYTER NOTEBOOK
                                </div>
                            </div>

                            {activeTransformationTab === "python" && (
                                <div className="python-analysis">
                                    <div className="code-input-section">
                                        <label>Enter your Python code here with --result=:</label>
                                        <textarea
                                            className="code-textarea"
                                            value={pythonCode}
                                            onChange={(e) => setPythonCode(e.target.value)}
                                            rows={6}
                                        />
                                    </div>
                                    <button
                                        className="run-code-btn"
                                        onClick={handleRunPython}
                                    >
                                        Run PYTHON
                                    </button>
                                    {selectedResult && renderTable(selectedResult, resultDict)}

                                    {printOutput && (
                                        <div className="print-output-box">
                                            <h3>Python Output:</h3>
                                            <pre>{printOutput}</pre>
                                        </div>
                                    )}

                                    <div className="execution-message">Please run any one of the above</div>
                                </div>
                            )}

                            {activeTransformationTab === "sql" && (
                                <div className="sql-analysis">
                                    <div className="code-input-section">
                                        <label>Enter your SQL query:</label>
                                        <textarea
                                            className="code-textarea"
                                            value={sqlQuery}
                                            onChange={(e) => setSqlQuery(e.target.value)}
                                            rows={3}
                                        />
                                    </div>
                                    <button
                                        className="run-code-btn"
                                        onClick={handleRunSql}
                                    >
                                        Run SQL
                                    </button>
                                    {selectedResult && renderTable(selectedResult, resultDict)}
                                    <div className="execution-message">Please run any one of the above</div>
                                </div>
                            )}

                            {activeTransformationTab === "functions" && (
                                <div className="existing-functions">
                                    <div className="function-controls">
                                        <div className="function-row">
                                            <div className="function-column">
                                                <label>Operation</label>
                                                <select
                                                    className="function-dropdown"
                                                    value={selectedOperation}
                                                    onChange={handleOperationChange}
                                                >
                                                    <option value="groupby">groupby</option>
                                                    <option value="filter">filter</option>
                                                    <option value="sort">sort</option>
                                                </select>
                                            </div>

                                            <div className="function-column">
                                                <label>Group by columns</label>
                                                <select
                                                    className="function-dropdown"
                                                    defaultValue=""
                                                >
                                                    <option value="">Choose an option</option>
                                                    <option value="last_sync_version">last_sync_version</option>
                                                    <option value="prod_name">prod_name</option>
                                                    <option value="sid_part">sid_part</option>
                                                </select>
                                            </div>

                                            <div className="function-column">
                                                <label>Aggregating columns</label>
                                                <select
                                                    className="function-dropdown"
                                                    defaultValue=""
                                                >
                                                    <option value="">Choose an option</option>
                                                    <option value="count">count</option>
                                                    <option value="sum">sum</option>
                                                    <option value="avg">avg</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="function-message">Please select at least one column to group by and one column to aggregate.</div>
                                        <div className="execution-message">Please run any one of the above</div>
                                    </div>
                                </div>
                            )}
                            {activeTransformationTab === "jupyternotebook" && (
                                <JupyterNotebook />
                            )}

                        </div>
                    )}
                </div>
            )
            }
        </div >
    );
};
// Paste this OUTSIDE the InputDQChecks function
function NullPercentageBarChart({ fileContentDict, filename }) {


    const nullAnalysisData = React.useMemo(() => {
        const fileObj = fileContentDict[filename];
        if (!fileObj || !fileObj.data || !fileObj.columns) return [];
        const totalRows = fileObj.data.length;
        if (totalRows === 0) return [];
        const nullPercentages = fileObj.columns.map(col => {
            const nullCount = fileObj.data.filter(
                row => row[col] === "" || row[col] === null || row[col] === undefined
            ).length;
            return {
                name: col,
                value: +(nullCount / totalRows * 100).toFixed(2)
            };
        });
        return nullPercentages
            .filter(item => item.value > 0)
            .sort((a, b) => b.value - a.value)
            .slice(0, 10);
    }, [fileContentDict, filename]);
    return (
        <>

            <div className="null-chart-container">
                {nullAnalysisData.length === 0 ? (
                    <div>No columns with nulls found.</div>
                ) : (
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart
                            data={nullAnalysisData}
                            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis domain={[0, 100]} />
                            <Tooltip />
                            <Bar dataKey="value" fill="#0074D9" name="Null %" />
                        </BarChart>
                    </ResponsiveContainer>
                )}
            </div>
        </>
    );
}

export default InputDQChecks;