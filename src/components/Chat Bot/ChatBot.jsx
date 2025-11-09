import { useState, useCallback } from "react";
import "./ChatBot.css";

const tools = [
  "Data Harmonization Tool",
  "Data Quality Tool",
  "Data Governance Tool"
];

const Chat = ({ onClose }) => {
  const [selectedTool, setSelectedTool] = useState(tools[0]);
  const [messages, setMessages] = useState([{ text: `Hi! How can I help you with the ${tools[0]}?`, sender: "bot" }]);
  const [input, setInput] = useState("");

  const handleSend = useCallback(() => {
    if (!input.trim()) return;
    const newMessages = [...messages, { text: input, sender: "user" }];
    setMessages(newMessages);
    setInput("");
    
    setTimeout(() => {
      setMessages(prev => [...prev, { 
        text: `I'll help you understand how to use the ${selectedTool}. What specific feature are you interested in?`,
        sender: "bot" 
      }]);
    }, 600);
  }, [input, messages, selectedTool]);

  const handleKeyPress = (e) => e.key === "Enter" && handleSend();
  const handleToolChange = (e) => setSelectedTool(e.target.value);

  return (
    <div className="chatbot-page">
      <div className="chatbot-header">
        <h1>TOOL FAQs</h1>
        <div className="file-selector">
          <label>Select a tool:</label>
          <select value={selectedTool} onChange={handleToolChange}>
            {tools.map(tool => <option key={tool} value={tool}>{tool}</option>)}
          </select>
        </div>
        <div className="instruction-banner">Please ask a question about {selectedTool}</div>
      </div>

      <div className="chatbot-conversation">
        {messages.map((msg, i) => (
          <div key={i} className={`message-container ${msg.sender}`}>
            {msg.sender === "bot" && <div className="bot-icon">🔧</div>}
            <div className={`message ${msg.sender}`}>{msg.text}</div>
          </div>
        ))}
      </div>

      <div className="chatbot-input-container">
        <input type="text" value={input} onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress} placeholder="Type your message here..." className="chatbot-input-field" />
        <button onClick={handleSend} className="send-button">➜</button>
      </div>
    </div>
  );
};

export default Chat;