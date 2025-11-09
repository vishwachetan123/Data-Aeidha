// IssueReport.js
import React, { useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./IssueReport.css";

const IssueReport = ({ onClose }) => {
  const [formData, setFormData] = useState({
    recipient: "",
    cc: "",
    subject: "Issue Report",
    description: "",
    issueLevel: "Level 1 (Urgent)",
  });

  const [excelFile, setExcelFile] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (type, e) => {
    const file = e.target.files[0];
    if (type === "excel") {
      setExcelFile(file);
    } else if (type === "pdf") {
      setPdfFile(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("📤 Submitting Issue Report:", formData);
    console.log("📊 Excel file:", excelFile?.name || "No file");
    console.log("📄 PDF file:", pdfFile?.name || "No file");

    toast.success("📧 Email sent successfully!", {
      position: "top-right",
      autoClose: 2500,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  };

  return (
    <div className="issue-report">
      
      <h1>📨 Send Issue Report</h1>

      <form onSubmit={handleSubmit}>
        <section className="email-details">
          <h2>📝 Enter Email Details</h2>

          <div className="form-group">
            <label htmlFor="recipient">
              To (Recipient Email): <span className="required">*</span>
            </label>
            <input
              type="email"
              id="recipient"
              name="recipient"
              value={formData.recipient}
              onChange={handleChange}
              required
              className="form-control"
            />
            <span className="info-icon" title="Required field">?</span>
          </div>

          <div className="form-group">
            <label htmlFor="cc">CC (Optional):</label>
            <input
              type="text"
              id="cc"
              name="cc"
              value={formData.cc}
              onChange={handleChange}
              className="form-control"
            />
            <span className="info-icon" title="Optional">?</span>
          </div>

          <div className="form-group">
            <label htmlFor="subject">Subject:</label>
            <input
              type="text"
              id="subject"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              className="form-control"
            />
            <span className="info-icon" title="Email Subject">?</span>
          </div>

          <div className="form-group">
            <label htmlFor="description">Description:</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="form-control"
              rows="4"
              placeholder="Please find attached issue details in the data."
            ></textarea>
            <span className="info-icon" title="Describe the issue">?</span>
          </div>

          <div className="form-group">
            <label htmlFor="issueLevel">Select Issue Level:</label>
            <select
              id="issueLevel"
              name="issueLevel"
              value={formData.issueLevel}
              onChange={handleChange}
              className="form-control"
            >
              <option value="Level 1 (Urgent)"> Level 1 (Urgent)</option>
              <option value="Level 2 (High)"> Level 2 (High)</option>
              <option value="Level 3 (Medium)"> Level 3 (Medium)</option>
              <option value="Level 4 (Low)"> Level 4 (Low)</option>
            </select>
            <span className="info-icon" title="Choose priority">?</span>
          </div>
        </section>

        <section className="file-attachments">
          <h2> Attach Files</h2>
          <div className="file-upload-container">
            <div className="file-upload">
              <p>Upload Excel file</p>
              <div className="drop-zone">
                <div className="cloud-icon bounce">
                  📤
                </div>
                <p>Drag and drop file here</p>
                <small>Limit 200MB per file • XLSX</small>
                <input
                  type="file"
                  id="excel-file"
                  name="excelFile"
                  accept=".xlsx,.xls"
                  onChange={(e) => handleFileChange("excel", e)}
                  className="file-input"
                />
                {excelFile && (
                  <small className="file-name">📊 {excelFile.name}</small>
                )}
                <button
                  type="button"
                  className="browse-btn"
                  onClick={() => document.getElementById("excel-file").click()}
                >
                  Browse files
                </button>
              </div>
            </div>

            <div className="file-upload">
              <p>Upload PDF file</p>
              <div className="drop-zone">
                <div className="cloud-icon bounce">
                  📤
                </div>
                <p>Drag and drop file here</p>
                <small>Limit 200MB per file • PDF</small>
                <input
                  type="file"
                  id="pdf-file"
                  name="pdfFile"
                  accept=".pdf"
                  onChange={(e) => handleFileChange("pdf", e)}
                  className="file-input"
                />
                {pdfFile && (
                  <small className="file-name">📄 {pdfFile.name}</small>
                )}
                <button
                  type="button"
                  className="browse-btn"
                  onClick={() => document.getElementById("pdf-file").click()}
                >
                  Browse files
                </button>
              </div>
            </div>
          </div>
        </section>

        <div className="submit-container">
          <button type="submit" className="send-email-btn">
             Send Email
          </button>
        </div>
      </form>
      <ToastContainer />
    </div>
  );
};

export default IssueReport;
