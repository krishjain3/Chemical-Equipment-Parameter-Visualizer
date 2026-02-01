import { useEffect, useState } from "react";
import "./Upload.css";

function UploadPage({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [history, setHistory] = useState([]);

  // 🔥 Fetch upload history
  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/history/")
      .then((res) => res.json())
      .then((data) => setHistory(data))
      .catch(() => setHistory([]));
  }, []);

  const handleUpload = async () => {
    if (!file) {
      alert("Please select a CSV file");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("http://127.0.0.1:8000/api/upload/", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();

    if (!res.ok) {
      alert("Upload failed");
      return;
    }

    onUploadSuccess(data);
  };

  return (
    <div className="main-content">
      {/* HEADER */}
      <div className="page-header">
        <div className="header-content">
          <h1>Upload Dataset</h1>
          <p className="header-subtitle">
            Import chemical equipment data for analysis
          </p>
        </div>
      </div>

      {/* UPLOAD CARD */}
      <div className="card">
        <div className="card-header">
          <div className="card-icon upload-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
          </div>
          <div>
            <p className="section-title">Upload New Dataset</p>
            <p className="section-description">
              Upload CSV file with equipment parameters
            </p>
          </div>
        </div>

        <div className="upload-area">
          <input
            type="file"
            accept=".csv"
            id="file-input"
            className="file-input"
            onChange={(e) => setFile(e.target.files[0])}
          />

          <label htmlFor="file-input" className="file-label">
            <span className="file-text">
              {file ? file.name : "Choose a CSV file"}
            </span>
          </label>
        </div>

        <button className="upload-btn" onClick={handleUpload}>
          Upload CSV File
        </button>
      </div>

      {/* 🔥 HISTORY CARD */}
      <div className="card second">
        <div className="card-header">
          <div className="card-icon database-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <ellipse cx="12" cy="5" rx="9" ry="3"/>
              <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
              <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
            </svg>
          </div>
          <div>
            <p className="section-title">Upload History</p>
            <p className="section-description">
              Last 5 uploaded datasets
            </p>
          </div>
        </div>

        {history.length === 0 ? (
          <p style={{ color: "#64748b" }}>No uploads yet</p>
        ) : (
          <ul style={{ paddingLeft: "0", listStyle: "none" }}>
            {history.map((item, index) => (
              <li
                key={index}
                style={{
                  padding: "12px 0",
                  borderBottom: "1px solid #e2e8f0",
                  fontSize: "14px",
                }}
              >
                <strong>{item.file_name}</strong>
                <br />
                <span style={{ color: "#64748b" }}>
                  {item.uploaded_at} | Records: {item.total_equipment}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default UploadPage;
