// IssueReport.jsx (Updated with Status Tracking)

import React, { useState, useEffect } from 'react';
import emailjs from 'emailjs-com';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './IssueReport.css';

const IssueReport = () => {
  const [formData, setFormData] = useState({
    recipient: '',
    cc: '',
    subject: 'Issue Report',
    description: '',
    issueLevel: 'Level 1 (Urgent)',
  });

  const [excelFile, setExcelFile] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
  
  // ✅ NEW STATE: To track and display the submission status
  const [submissionStatus, setSubmissionStatus] = useState(null); // 'success', 'error', or null

  // Initialize EmailJS
  useEffect(() => {
    emailjs.init('Z5byc45v96eYMt7mh'); // Your public key
  }, []);

  // Handle form fields
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle file input
  const handleFileChange = (type, e) => {
    const file = e.target.files[0];
    if (type === 'excel') setExcelFile(file);
    else if (type === 'pdf') setPdfFile(file);
  };
  
  // Handle Drag Over (prevents browser default handling)
  const handleDragOver = (e) => {
    e.preventDefault();
  };

  // Handle File Drop
  const handleDrop = (type, e) => {
    e.preventDefault();
    const files = e.dataTransfer.files;

    if (files.length > 0) {
      const file = files[0];
      
      // Basic file type validation for drag/drop
      if (type === 'excel' && (file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || file.type === 'application/vnd.ms-excel')) {
        setExcelFile(file);
      } else if (type === 'pdf' && file.type === 'application/pdf') {
        setPdfFile(file);
      } else {
        toast.error(`Invalid file type dropped for ${type} field.`);
      }
    }
  };

  // Convert file to Base64 (Kept for completeness but NOT used in submit)
  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  // Handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Reset status on new submit
    setSubmissionStatus(null); 

    // Basic validation
    if (!formData.recipient) {
      toast.error('Recipient email is required');
      setSubmissionStatus('error');
      return;
    }

    toast.info('Sending email...', { autoClose: 1500 });

    try {
      // ----------------------------------------------------------------------
      // Corrected Template Parameters (matching template variables: recipient, title, name, email, message)
      // File attachments are NOT sent to ensure free tier compatibility
      // ----------------------------------------------------------------------
      const templateParams = {
        recipient: formData.recipient, 
        title: formData.subject,
        name: 'Data Product3',
        email: formData.recipient, 
        message: `
            Issue Description: ${formData.description}
            Issue Severity: ${formData.issueLevel}
        `,
        // cc parameter is still present in the form but removed here for simplicity.
      };

      // Remove empty parameters
      Object.keys(templateParams).forEach(key => {
        if (templateParams[key] === null || templateParams[key] === '') {
          delete templateParams[key];
        }
      });

      console.log('Sending with params:', templateParams);

      // Send email
      const response = await emailjs.send(
        'service_tcb1g1e',      // Your service ID
        'template_e0d2e0b',     // Your template ID
        templateParams,
        'Z5byc45v96eYMt7mh'     // Your public key
      );

      console.log('EmailJS Response:', response);
      toast.success('📧 Email sent successfully!', { autoClose: 2500 });
      
      // ✅ TRACKING: Set success status
      setSubmissionStatus('success');
      
      // Reset form after successful send
      setFormData({
        recipient: '',
        cc: '',
        subject: 'Issue Report',
        description: '',
        issueLevel: 'Level 1 (Urgent)',
      });
      setExcelFile(null);
      setPdfFile(null);

    } catch (error) {
      console.error('Full EmailJS Error:', error);
      console.error('Error Status:', error?.status);
      console.error('Error Text:', error?.text);
      
      let errorMessage = 'Failed to send email';
      if (error?.text) {
        errorMessage = `Error: ${error.text}`;
      } else if (error?.message) {
        errorMessage = `Error: ${error.message}`;
      }
      
      toast.error(`❌ ${errorMessage}`);
      
      // ✅ TRACKING: Set error status
      setSubmissionStatus('error');
    }
  };

  return (
    <div className="issue-report">
      <h1>📨 Send Issue Report</h1>

      {/* ✅ NEW: STATUS TRACKER DISPLAY */}
      {submissionStatus === 'success' && (
          <div className="alert-success status-message">
              ✅ **Report submitted successfully!** The email was sent to EmailJS.
          </div>
      )}

      {submissionStatus === 'error' && (
          <div className="alert-error status-message">
              ❌ **Submission failed!** Please check the Recipient field and console for details.
          </div>
      )}
      {/* ----------------------------------- */}

      <form onSubmit={handleSubmit}>
        {/* Email Details */}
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
              placeholder="Enter recipient email"
            />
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
              placeholder="Enter CC emails separated by commas"
            />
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
              <option value="Level 1 (Urgent)">Level 1 (Urgent)</option>
              <option value="Level 2 (High)">Level 2 (High)</option>
              <option value="Level 3 (Medium)">Level 3 (Medium)</option>
              <option value="Level 4 (Low)">Level 4 (Low)</option>
            </select>
          </div>
        </section>

        {/* 📎 File Attachments - COMMENTED OUT FOR FREE TIER COMPATIBILITY */}
        <section className="file-attachments">
          <h2>📎 Attach Files (Optional)</h2>
          <div className="file-upload-container">
            
            {/* Excel File Upload */}
            <div className="file-upload">
              <p>Upload Excel file (.xlsx, .xls)</p>
              <div 
                className="drop-zone"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop('excel', e)}
              >
                <input
                  type="file"
                  id="excel-file"
                  accept=".xlsx,.xls"
                  onChange={(e) => handleFileChange('excel', e)}
                  // NOTE: File is NOT sent to EmailJS due to free tier limits
                />
                <p className="drop-text">Drag & drop or click to upload</p>
                {excelFile && <small>📊 Attached: **{excelFile.name}**</small>}
              </div>
            </div>
            
            {/* PDF File Upload */}
            <div className="file-upload">
              <p>Upload PDF file (.pdf)</p>
              <div 
                className="drop-zone"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop('pdf', e)}
              >
                <input
                  type="file"
                  id="pdf-file"
                  accept=".pdf"
                  onChange={(e) => handleFileChange('pdf', e)}
                  // NOTE: File is NOT sent to EmailJS due to free tier limits
                />
                <p className="drop-text">Drag & drop or click to upload</p>
                {pdfFile && <small>📄 Attached: **{pdfFile.name}**</small>}
              </div>
            </div>
            
          </div>
        </section>

        {/* Send Button */}
        <div className="submit-container">
          <button type="submit" className="send-email-btn">
            Send Email
          </button>
          <p className="form-note">
            Note: Ensure your EmailJS plan supports attachments and your template variables are correct.
          </p>
        </div>
      </form>

      <ToastContainer />
    </div>
  );
};

export default IssueReport;