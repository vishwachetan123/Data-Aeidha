import React, { useState } from 'react';
import './Cbutton.css';
 
const Cbutton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false); // New state for expanded view
 
  // Backend API base URL - change this to match your backend URL
  const API_BASE_URL = 'http://localhost:8000';
 
  // Toggle chat container visibility
  const toggleChat = () => {
    setIsOpen(!isOpen);
    // Reset the active chat when closing
    if (isOpen) {
      setActiveChat(null);
      setIsExpanded(false); // Reset expanded state when closing
    }
  };

  // Toggle expanded view
  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };
 
  // Start a specific chat option
  const startChat = (chatType) => {
    setActiveChat(chatType);
   
    // Add welcome message based on chat type
    let welcomeMessage = "";
   
    if (chatType === "toolChatbot") {
      welcomeMessage = "Hi! I can help you with data harmonization tools and workflows. What would you like to know?";
    } else if (chatType === "supportChatbot") {
      welcomeMessage = "Hi! I'm here to help with support issues. What can I assist you with today?";
    }
   
    setMessages([{ text: welcomeMessage, sender: 'bot' }]);
  };
 
  // Call backend API for chat response
  const getChatResponse = async (userMessage, chatType, conversationHistory) => {
    try {
      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage,
          chat_type: chatType,
          conversation_history: conversationHistory
        }),
      });
 
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
 
      const data = await response.json();
     
      if (data.success) {
        return data.response;
      } else {
        throw new Error(data.error || 'Unknown error occurred');
      }
    } catch (error) {
      console.error('Error calling chat API:', error);
     
      // Fallback responses for when backend is unavailable
      if (chatType === "toolChatbot") {
        return "I'm sorry, I'm having trouble connecting to the server right now. Please try again later or contact support for assistance with our data harmonization tools.";
      } else if (chatType === "supportChatbot") {
        return "I'm experiencing connection issues. For immediate support, please contact Devaraj or Sai directly at 24*7 support line, or try again in a few moments.";
      }
     
      return "I'm sorry, I'm having trouble processing your request right now. Please try again later.";
    }
  };
 
  // Handle sending a message
  const handleSendMessage = async (e) => {
    e.preventDefault();
   
    if (inputValue.trim() === '' || isLoading) return;
   
    const userMessage = inputValue.trim();
   
    // Add user message immediately
    const newMessages = [...messages, { text: userMessage, sender: 'user' }];
    setMessages(newMessages);
    setInputValue('');
    setIsLoading(true);
 
    try {
      // Get bot response from backend
      const botResponse = await getChatResponse(userMessage, activeChat, messages);
     
      // Add bot response
      setMessages([...newMessages, { text: botResponse, sender: 'bot' }]);
    } catch (error) {
      // Add error message
      setMessages([...newMessages, {
        text: "I'm sorry, I encountered an error. Please try again.",
        sender: 'bot'
      }]);
    } finally {
      setIsLoading(false);
    }
  };
 
  // Handle back button in chat interface
  const handleBackToOptions = () => {
    setActiveChat(null);
    setMessages([]);
  };
 
  return (
    <>
      {/* Chat Button */}
      <div className="chat-button" onClick={toggleChat}>
        <div className="chat-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
        </div>
      </div>
 
      {/* Chat Container */}
      <div className={`chat-container ${isOpen ? 'active' : ''} ${isExpanded ? 'expanded' : ''}`}>
        <div className="chat-header">
          <h3>
            {activeChat ? (
              <>
                <span onClick={handleBackToOptions} style={{ marginRight: '10px', cursor: 'pointer' }}>
                  ←
                </span>
                {activeChat === "toolChatbot" ? "Tool Assistant" : "Support Assistant"}
              </>
            ) : (
              "How can we help you?"
            )}
          </h3>
          <div className="header-buttons">
            {/* Expand/Minimize Button */}
            <button className="expand-button" onClick={toggleExpanded} title={isExpanded ? "Minimize" : "Expand"}>
              {isExpanded ? (
                // Minimize icon
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"></path>
                </svg>
              ) : (
                // Expand icon
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"></path>
                </svg>
              )}
            </button>
            <button className="close-chat" onClick={toggleChat}>×</button>
          </div>
        </div>
 
        {!activeChat ? (
          // Chat options menu
          <div className="chat-options">
            <div className="chat-option" onClick={() => startChat("toolChatbot")}>
              <h4>Tool Assistant</h4>
              <p>Learn how to use our data harmonization tools</p>
            </div>
            <div className="chat-option" onClick={() => startChat("supportChatbot")}>
              <h4>Support Assistant</h4>
              <p>Get help with issues or connect with support</p>
            </div>
          </div>
        ) : (
          // Active chat interface
          <>
            <div className="chat-messages">
              {messages.map((message, index) => (
                <div key={index} className={`message ${message.sender}-message`}>
                  {message.text}
                </div>
              ))}
              {isLoading && (
                <div className="message bot-message">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              )}
            </div>
            <form onSubmit={handleSendMessage} className="chat-input-container">
              <input
                type="text"
                className="chat-input"
                placeholder={isLoading ? "Thinking..." : "Type your message..."}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isLoading}
              />
              <button type="submit" className="send-button" disabled={isLoading}>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"></line>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                </svg>
              </button>
            </form>
          </>
        )}
      </div>
    </>
  );
};
 
export default Cbutton;
