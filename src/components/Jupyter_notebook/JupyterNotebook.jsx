// src/JupyterNotebook.jsx
import React, { useState } from "react";
import "./JupyterNotebook.css";

const JupyterNotebook = () => {
    const [files, setFiles] = useState([]);
    const [dataframes, setDataframes] = useState({});
    const [cells, setCells] = useState([{ code: "", output: "", result: null }]);
    const [sharedVars, setSharedVars] = useState({});
    const [dfNames, setDfNames] = useState([]);

    const [uploadMessages, setUploadMessages] = useState({});

    const uploadFiles = async (e) => {
        const fileList = Array.from(e.target.files);
        const namesMap = {};
        const formData = new FormData();

        fileList.forEach((file) => {
            formData.append("files", file);
        });

        const res = await fetch("http://localhost:8000/upload-csv", {
            method: "POST",
            body: formData,
        });

        const data = await res.json();
        const newSanitized = data.sanitized_names || {};

        // Convert to array of {original, sanitized, edited}
        const newDfNames = Object.entries(newSanitized).map(([original, sanitized]) => ({
            original,
            sanitized,
            edited: sanitized,
            confirmed: false,
        }));

        // ✅ Append instead of replace
        setDfNames((prev) => [...prev, ...newDfNames]);
        setSharedVars(data.variables);  // optional
    };

    const updateDfName = (index, newName) => {
        const updated = [...dfNames];
        updated[index].edited = newName;
        setDfNames(updated);
    };

    const confirmDfNames = async () => {
        const renameMap = dfNames.reduce((acc, item) => {
            if (item.sanitized !== item.edited) {
                acc[item.sanitized] = item.edited;
            }
            return acc;
        }, {});

        if (Object.keys(renameMap).length > 0) {
            const res = await fetch("http://localhost:8000/rename-vars", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(renameMap),
            });
            const data = await res.json();
            setSharedVars(data.variables);

            // Show "Uploaded!" messages
            const newMessages = {};
            Object.values(renameMap).forEach((name) => {
                newMessages[name] = `${name} Uploaded!`;
            });
            setUploadMessages(newMessages);

            // Optionally auto-clear messages after 3 seconds
            setTimeout(() => {
                setUploadMessages({});
            }, 3000);
            
        }

        setDfNames((prev) =>
            prev.map((item) => ({ ...item, confirmed: true }))
        );
    };

    const runCell = async (index) => {
        const cell = cells[index];

        try {
            const res = await fetch("http://localhost:8000/run-code", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code: cell.code }),
            });

            if (!res.ok) {
                throw new Error(`HTTP error! Status: ${res.status}`);
            }

            const data = await res.json();

            const updated = [...cells];
            updated[index].output = data.error || data.stdout;
            updated[index].result = data.result ?? null;
            setCells(updated);
            setSharedVars(data.variables || {});
        } catch (err) {
            console.error("Run cell error:", err);
            const updated = [...cells];
            updated[index].output = `ERROR\n${err.message}`;
            setCells(updated);
        }
    };


    const runAllCells = async () => {
        const updated = [...cells];
        for (let i = 0; i < updated.length; i++) {
            const res = await fetch("http://localhost:8000/run-code", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code: updated[i].code }),
            });
            const data = await res.json();
            updated[i].output = data.error || data.stdout;
            updated[i].result = data.result;
        }
        setCells(updated);
    };

    const clearAllOutputs = () => {
        const updated = cells.map((cell) => ({ ...cell, output: "", result: null }));
        setCells(updated);
    };

    const resetNotebook = () => {
        setCells([{ code: "", output: "", result: null }]);
        setSharedVars({});
        setDataframes({});
        setDfNames([]);
    };

    const addCellAtBottom = () => {
        setCells([...cells, { code: "", output: "", result: null }]);
    };

    const addCellAbove = (index) => {
        const updated = [...cells];
        updated.splice(index, 0, { code: "", output: "", result: null });
        setCells(updated);
    };

    const addCellBelow = (index) => {
        const updated = [...cells];
        updated.splice(index + 1, 0, { code: "", output: "", result: null });
        setCells(updated);
    };

    return (
        <div className="container">
            <h1>Interactive Jupyter Notebook</h1>

            <label className="custom-file-upload">
                📤 Browse CSV Files
                <input type="file" multiple accept=".csv" onChange={uploadFiles} />
            </label>
            {dfNames.length > 0 && (
                <div className="uploaded-names">
                    <h4>📝 Uploaded Files</h4>
                    <h3> Assign name to uploaded file</h3>
                    <div className="df-name-table">
                        {dfNames.map((item, idx) => (
                            <div key={idx} className="df-name-row">
                                <span className="file-icon">📄</span>
                                {/* <span><strong>{item.original}</strong> →</span> */}
                                <span className="original-name">{item.original}</span> →
                                <input
                                    type="text"
                                    value={item.edited}
                                    onChange={(e) => updateDfName(idx, e.target.value)}
                                    className="input-underline"
                                    disabled={item.confirmed}
                                />
                                {item.confirmed && uploadMessages[item.edited] && (
                                    <span className="upload-msg">✅{uploadMessages[item.edited]}</span>
                                )}
                            </div>
                        ))}

                    </div>
                    <div className="df-confirm-btn">
                        <button onClick={confirmDfNames}>✅ Confirm Variable Names</button>
                    </div>
                </div>

            )}

            <div className="global-controls">
                <button onClick={addCellAtBottom}>➕ Add Cell at Bottom</button>
                <button onClick={runAllCells}>🏃 Run All Cells</button>
                <button onClick={clearAllOutputs}>❌ Clear All Outputs</button>
                <button onClick={resetNotebook}>🔄 Reset Notebook</button>
            </div>

            {cells.map((cell, idx) => (
                <div key={idx} className="code-cell">
                    <h3>📄 Code Cell {idx + 1}</h3>

                    <div className="cell-controls">
                        <div className="left-btn">
                            <button onClick={() => addCellAbove(idx)}>⬆️ Add Above</button>
                        </div>
                        <div className="center-btn">
                            <button onClick={() => runCell(idx)}>▶️ Run Cell</button>
                        </div>
                        <div className="right-btn">
                            <button onClick={() => addCellBelow(idx)}>⬇️ Add Below</button>
                        </div>
                    </div>


                    <textarea
                        value={cell.code}
                        onChange={(e) => {
                            const updated = [...cells];
                            updated[idx].code = e.target.value;
                            setCells(updated);
                        }}
                        rows={6}
                        style={{ width: "100%" }}
                    ></textarea>

                    {cell.output && (
                        <pre className="output">{cell.output}</pre>
                    )}

                    {cell.result && (
                        <div className="result">
                            <strong>Result:</strong>
                            {cell.result.columns && cell.result.data ? (
                                <div className="result-table-wrapper">
                                    <table className="result-table">
                                        <thead>
                                            <tr>
                                                {cell.result.columns.map((col, i) => (
                                                    <th key={i}>{col}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {cell.result.data.map((row, i) => (
                                                <tr key={i}>
                                                    {row.map((val, j) => (
                                                        <td key={j}>{val}</td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <pre>{JSON.stringify(cell.result, null, 2)}</pre>
                            )}
                        </div>
                    )}

                    <hr />
                </div>
            ))}
        </div>
    );
};

export default JupyterNotebook;