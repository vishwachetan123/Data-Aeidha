import React, { useState } from 'react';
import axios from 'axios';
import './Admin.css';

const AdminDashboard = ({ onLogout }) => {
  const [uploadType, setUploadType] = useState('Excel'); // 'Excel' or 'DB Link'
  const [file, setFile] = useState(null);
  const [formData, setFormData] = useState({
    id: '',
    title: '',
    provider: '',
    category: '',
    description: '',
    rating: '',
    reviews: '',
    dataQualityScore: '',
    dataSource: '',
    lastRefreshed: '',
    refreshFrequency: '',
    owner: '',
    linkToData: '', // New field
  });
  const [message, setMessage] = useState('');

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('Uploading...');
    let finalLinkToData = formData.linkToData;

    try {
      // Step 1: Handle file upload if 'Excel' is selected
      if (uploadType === 'Excel' && file) {
        // 1a: Get pre-signed URL from our backend
        const presignResponse = await axios.post(`http://127.0.0.1:8000/generate-upload-url?file_name=${file.name}`);
        const { url, fields } = presignResponse.data;
        
        // 1b: Upload the file directly to S3 using the pre-signed URL
        const s3FormData = new FormData();
        Object.entries(fields).forEach(([key, value]) => {
          s3FormData.append(key, value);
        });
        s3FormData.append('file', file);

        await axios.post(url, s3FormData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        // 1c: The final URL of the uploaded file
        finalLinkToData = `${url}/${fields.key}`;
      }

      // Step 2: Submit the metadata to our database
      const dataToSubmit = {
        ...formData,
        id: parseInt(formData.id, 10),
        rating: parseFloat(formData.rating),
        reviews: parseInt(formData.reviews, 10),
        typeOfData: uploadType,
        linkToData: finalLinkToData,
      };

      await axios.post('http://127.0.0.1:8000/datamarketplace/bulk', [dataToSubmit]);
      setMessage('Data uploaded successfully!');
      // Clear form
      setFormData({ 
        id: '', title: '', provider: '', category: '', description: '',
        rating: '', reviews: '', dataQualityScore: '', dataSource: '',
        lastRefreshed: '', refreshFrequency: '', owner: '', linkToData: ''
      });
      setFile(null);
    } catch (error) {
      setMessage('Failed to upload data. Check the console for details.');
      console.error('Upload error:', error.response ? error.response.data : error);
    }
  };

  return (
    <div className="admin-dashboard-container">
      <header className="admin-header">
        <h1>Admin Dashboard</h1>
        <button onClick={onLogout} className="btn-logout">Logout</button>
      </header>
      <div className="admin-content">
        <div className="upload-form-container">
          <h2>Upload New Data</h2>
          
          <div className="upload-toggle">
            <label>Upload Type:</label>
            <button onClick={() => setUploadType('Excel')} className={uploadType === 'Excel' ? 'active' : ''}>Excel File</button>
            <button onClick={() => setUploadType('DB Link')} className={uploadType === 'DB Link' ? 'active' : ''}>DB Link</button>
          </div>

          <form onSubmit={handleSubmit} className="upload-form">
            {/* Render common form fields */}
            {Object.keys(formData).filter(k => k !== 'linkToData').map((key) => (
              <div className="input-group" key={key}>
                <label htmlFor={key}>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</label>
                <input
                  type={key === 'id' || key === 'reviews' ? 'number' : key === 'rating' ? 'number' : key === 'lastRefreshed' ? 'date' : 'text'}
                  step={key === 'rating' ? '0.1' : '1'}
                  id={key}
                  name={key}
                  value={formData[key]}
                  onChange={handleChange}
                  required
                />
              </div>
            ))}

            {/* Conditional field for Excel or DB Link */}
            {uploadType === 'Excel' ? (
              <div className="input-group full-width">
                <label htmlFor="file">Excel File</label>
                <input type="file" id="file" onChange={handleFileChange} required />
              </div>
            ) : (
              <div className="input-group full-width">
                <label htmlFor="linkToData">Link to Data</label>
                <input
                  type="text"
                  id="linkToData"
                  name="linkToData"
                  value={formData.linkToData}
                  onChange={handleChange}
                  placeholder="Enter the database connection string or URL"
                  required
                />
              </div>
            )}

            <button type="submit" className="btn-submit full-width">Upload Data</button>
          </form>
          {message && <p className="upload-message">{message}</p>}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
