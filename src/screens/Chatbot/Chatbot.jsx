// Chatbot.js with Download Chart Feature
import React, { useState, useEffect } from "react";
import "./Chatbot.css";
import { useDataSelectionContext } from "./DataSelectionContext";

const BACKEND_URL = "/api/chatbot/chat";

const Chatbot = ({ onClose }) => {
  const {
    selectedFile: selectedFileFromContext,
    fileContentDict,
    selectedRegion,
    selectedCountry,
    selectedCustomer,
    selectedSourceData,
    isFrozen
  } = useDataSelectionContext();

  const [sessionId, setSessionId] = useState("");
  const [allFiles, setAllFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState("");
  const [fileContextSet, setFileContextSet] = useState(false);
  const [fileContext, setFileContext] = useState({ region: "", country: "", customer: "", source: "", filename: "" });
  const [messages, setMessages] = useState([{ type: "text", text: "Hi! Please select a file to start asking questions about your data.", sender: "bot" }]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showVisualizationPopup, setShowVisualizationPopup] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState("");
  const [selectedChartType, setSelectedChartType] = useState("");
  const [pendingExplanation, setPendingExplanation] = useState("");

  const detectVisualizationIntent = (text) => {
    const keywords = ["chart", "graph", "plot", "visualize", "bar chart", "pie chart", "line chart"];
    return keywords.some(k => text.toLowerCase().includes(k));
  };

  const chartTypes = [
    { value: "auto", label: "Auto-detect (Recommended)", description: "Let the system choose the best chart type" },
    { value: "bar", label: "Bar Chart", description: "Compare categories or show counts" },
    { value: "pie", label: "Pie Chart", description: "Show proportions or percentages" },
    { value: "line", label: "Line Chart", description: "Show trends over time or continuous data" }
  ];

  const handleKeyPress = (e) => {
    if (e.key === "Enter") handleSend();
    else if (e.key === "Tab") {
      e.preventDefault();
      if (pendingExplanation) handleSend("Can you explain this visualization?");
      else if (input && detectVisualizationIntent(input) && !showVisualizationPopup) {
        setShowVisualizationPopup(true);
      }
    }
  };

  useEffect(() => {
    fetch("/api/blob-structure")
      .then(res => res.json())
      .then(data => {
        const filesList = [];
        data.regions.forEach(region => {
          region.countries.forEach(country => {
            country.customers.forEach(customer => {
              customer.sources.forEach(source => {
                fetch(`/api/files-with-content?region=${encodeURIComponent(region.name)}&country=${encodeURIComponent(country.name)}&customer=${encodeURIComponent(customer.name)}&source=${encodeURIComponent(source)}`)
                  .then(res => res.json())
                  .then(filesData => {
                    Object.keys(filesData).forEach(filename => {
                      if (!filesData[filename].error) {
                        filesList.push({
                          filename,
                          region: region.name,
                          country: country.name,
                          customer: customer.name,
                          source
                        });
                      }
                    });
                    setAllFiles([...filesList]);
                  });
              });
            });
          });
        });
      });
  }, []);

  useEffect(() => {
    if (!selectedFileFromContext || !isFrozen) {
      resetChat();
      return;
    }
    setSelectedFile(selectedFileFromContext);
    setFileContextSet(true);
    setFileContext({
      region: selectedRegion,
      country: selectedCountry,
      customer: selectedCustomer,
      source: selectedSourceData,
      filename: selectedFileFromContext,
    });
    setSessionId("");
    setMessages([{ type: "text", text: `Hi! Ask anything about the data in ${selectedFileFromContext}.`, sender: "bot" }]);
    setShowVisualizationPopup(false);
    setPendingQuestion("");
    setSelectedChartType("");
    setPendingExplanation("");
  }, [selectedFileFromContext, isFrozen]);

  const resetChat = () => {
    setFileContextSet(false);
    setSessionId("");
    setMessages([{ type: "text", text: "Hi! Please select a file to start asking questions about your data.", sender: "bot" }]);
    setInput("");
    setSelectedFile("");
    setFileContext({ region: "", country: "", customer: "", source: "", filename: "" });
    setShowVisualizationPopup(false);
    setPendingQuestion("");
    setSelectedChartType("");
    setPendingExplanation("");
  };

  const isExplanationRequest = (text) => {
    const phrases = ["can you explain this visualization", "explain this chart"];
    return phrases.some(p => text.toLowerCase().includes(p));
  };

  const handleSend = async (customQuestion = null, chartType = null) => {
    const question = customQuestion || input.trim();
    // if (!question || !selectedFile || !isFrozen) return;
    if (!question) return;


    if (isExplanationRequest(question)) {
      if (pendingExplanation) {
        setMessages(prev => [...prev, { type: "text", text: question, sender: "user" }, { type: "explanation", sender: "bot", data: pendingExplanation }]);
        setPendingExplanation("");
      } else {
        setMessages(prev => [...prev, { type: "text", text: question, sender: "user" }, { type: "text", text: "Sorry, there is no chart to explain right now.", sender: "bot" }]);
      }
      setInput("");
      return;
    }

    if (!customQuestion && detectVisualizationIntent(question) && !showVisualizationPopup) {
      setPendingQuestion(question);
      setShowVisualizationPopup(true);
      return;
    }

    const fileContent = fileContentDict[selectedFile];
    if (!fileContent || fileContent.error) {
      setMessages(prev => [...prev, { type: "text", text: "Error: File content not available", sender: "bot" }]);
      return;
    }

    setMessages(prev => [...prev, { type: "text", text: question, sender: "user" }, { type: "processing", text: "Processing your request...", sender: "bot" }]);
    setInput("");
    setIsLoading(true);

    try {
      const form = new FormData();
      form.append("question", question);
      if (sessionId) form.append("session_id", sessionId);
      if (chartType && chartType !== "auto") form.append("chart_type", chartType);
      form.append("file_content", JSON.stringify({ columns: fileContent.columns, data: fileContent.data, filename: selectedFile }));
      Object.entries(fileContext).forEach(([k, v]) => form.append(k, v));

      const res = await fetch(BACKEND_URL, { method: "POST", body: form });
      if (!res.ok) throw new Error(`Server responded with ${res.status}`);

      const data = await res.json();
      if (!sessionId) setSessionId(data.session_id);
      const result = data.result || { type: "text", data: "No response" };

      setMessages(prev => {
        const base = prev.slice(0, -1);
        if (result.type === "graph") {
          setPendingExplanation(result.explanation);
          return [...base,
            {
              type: "graph",
              sender: "bot",
              data: result.data,
              caption: result.caption
            },
            {
              type: "text",
              text: "💡 Want an explanation of this visualization? Press Tab to ask for it, or continue with your questions.",
              sender: "bot",
              isExplanationSuggestion: true
            }
          ];
        } else if (result.type === "tabular") {
          return [...base, { type: "table", sender: "bot", columns: result.data.columns, rows: result.data.rows }];
        } else if (result.type === "explanation") {
          return [...base, { type: "explanation", sender: "bot", data: result.data }];
        } else {
          return [...base, { type: "text", text: result.data, sender: "bot" }];
        }
      });
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev.slice(0, -1), { type: "text", text: `Error: ${err.message}`, sender: "bot" }]);
    } finally {
      setIsLoading(false);
    }
  };

  const downloadChartImage = (base64Data, index) => {
    const link = document.createElement("a");
    link.href = `data:image/png;base64,${base64Data}`;
    link.download = `chart_${index}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="chatbot-page">
      <div className="chatbot-header">
        <div className="header-top"><h1>DATA FAQs</h1></div>
      </div>

      <div className="chatbot-conversation">
        {messages.map((message, index) => (
          <div key={index} className={`message-container ${message.sender}`}>
            <div className={`message ${message.sender} ${message.isExplanationSuggestion ? 'explanation-suggestion' : ''}`}>
              {message.type === "text" && message.text}
              {message.type === "processing" && <div className="processing-animation"><div className="processing-circle"></div><span>{message.text}</span></div>}
              {message.type === "graph" && (
                <div className="graph-container">
                  <img src={`data:image/png;base64,${message.data}`} alt="Generated Graph" className="graph-image" />
                  <div className="graph-caption">{message.caption}</div>
                  <button className="download-button" onClick={() => downloadChartImage(message.data, index)}>⬇ Download Chart</button>
                </div>
              )}
              {message.type === "table" && (
                <div className="table-container">
                  <table className="chatbot-table">
                    <thead><tr>{message.columns.map((c, colIndex) => (<th key={colIndex}>{c}</th>))}</tr></thead>
                    <tbody>{message.rows.map((row, rIdx) => (<tr key={rIdx}>{row.map((cell, cIdx) => (<td key={cIdx}>{cell}</td>))}</tr>))}</tbody>
                  </table>
                </div>
              )}
              {message.type === "explanation" && (
                <div className="explanation-container">
                  <p className="explanation-text">{message.data}</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="chatbot-input-container">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder={pendingExplanation ? "Type your message here... (Press Tab for explanation)" : "Type your message here..."}
          className="chatbot-input-field"
          // disabled={!selectedFile || isLoading || showVisualizationPopup}
          // disabled={isLoading || showVisualizationPopup}
        />
        <button
          onClick={handleSend}
          className="send-button"
          // disabled={!selectedFile || isLoading || showVisualizationPopup}
          // disabled={isLoading || showVisualizationPopup}
        >
          {isLoading ? (<div className="processing-circle" style={{ width: '18px', height: '18px', border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid white' }}></div>) : ("➜")}
        </button>
      </div>

      {showVisualizationPopup && (
        <div className="visualization-overlay">
          <div className="visualization-popup">
            <div className="visualization-content">
              <div className="visualization-header">
                <h3>Visualization Request</h3>
                <button className="visualization-close-btn" onClick={() => setShowVisualizationPopup(false)}>×</button>
              </div>
              <p>Would you like to create a visualization for your question?</p>
              <div className="chart-type-selector">
                <select value={selectedChartType} onChange={(e) => setSelectedChartType(e.target.value)}>
                  {chartTypes.map((type) => (<option key={type.value} value={type.value}>{type.label}</option>))}
                </select>
                <div className="chart-type-description">
                  {chartTypes.find(t => t.value === selectedChartType)?.description}
                </div>
              </div>
              <div className="popup-buttons">
                <button className="popup-button primary" onClick={() => { setShowVisualizationPopup(false); handleSend(pendingQuestion, selectedChartType); }} disabled={selectedChartType === ""}>Generate</button>
                <button className="popup-button secondary" onClick={() => { setShowVisualizationPopup(false); setInput(pendingQuestion); }}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chatbot;
