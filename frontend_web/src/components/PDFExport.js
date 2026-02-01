import React from "react";
import "./PDFExport.css";

function PDFExport({ result, onClose }) {
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [includeCharts, setIncludeCharts] = React.useState(true);
  const [includeTable, setIncludeTable] = React.useState(true);

  const handleGeneratePDF = async () => {
    setIsGenerating(true);

    try {
      // Send request to Django backend to generate PDF
      const response = await fetch("http://127.0.0.1:8000/api/report/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          result: result,
          options: {
            include_charts: includeCharts,
            include_table: includeTable,
          },
        }),
      });

      if (response.ok) {
        // Get the PDF blob
        const blob = await response.blob();
        
        // Create download link
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `equipment_report_${new Date().toISOString().split("T")[0]}.pdf`;
        document.body.appendChild(a);
        a.click();
        
        // Cleanup
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        // Close modal after short delay
        setTimeout(() => {
          onClose();
        }, 1000);
      } else {
        alert("Failed to generate PDF. Please try again.");
      }
    } catch (error) {
      console.error("PDF Generation Error:", error);
      alert("Error generating PDF. Please check your connection.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="pdf-modal-overlay" onClick={onClose}>
      <div className="pdf-modal" onClick={(e) => e.stopPropagation()}>
        <div className="pdf-header">
          <div className="pdf-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10 9 9 9 8 9"/>
            </svg>
          </div>
          <div>
            <h2>Export PDF Report</h2>
            <p>Customize your equipment analysis report</p>
          </div>
          <button className="close-btn" onClick={onClose}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <div className="pdf-content">
          <div className="preview-section">
            <h3>Report Preview</h3>
            <div className="preview-box">
              <div className="preview-page">
                <div className="preview-header">
                  <div className="preview-logo"></div>
                  <div className="preview-title">Equipment Analysis Report</div>
                </div>
                <div className="preview-stats">
                  <div className="preview-stat"></div>
                  <div className="preview-stat"></div>
                  <div className="preview-stat"></div>
                </div>
                {includeCharts && (
                  <div className="preview-charts">
                    <div className="preview-chart"></div>
                    <div className="preview-chart"></div>
                  </div>
                )}
                {includeTable && (
                  <div className="preview-table">
                    <div className="preview-row"></div>
                    <div className="preview-row"></div>
                    <div className="preview-row"></div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="options-section">
            <h3>Report Options</h3>
            
            <div className="option-card">
              <div className="option-header">
                <label className="option-label">
                  <input
                    type="checkbox"
                    checked={includeCharts}
                    onChange={(e) => setIncludeCharts(e.target.checked)}
                  />
                  <div className="option-info">
                    <span className="option-title">Include Charts</span>
                    <span className="option-description">
                      Bar chart and pie chart visualizations
                    </span>
                  </div>
                </label>
              </div>
              <div className="option-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <line x1="18" y1="20" x2="18" y2="10"/>
                  <line x1="12" y1="20" x2="12" y2="4"/>
                  <line x1="6" y1="20" x2="6" y2="14"/>
                </svg>
              </div>
            </div>

            <div className="option-card">
              <div className="option-header">
                <label className="option-label">
                  <input
                    type="checkbox"
                    checked={includeTable}
                    onChange={(e) => setIncludeTable(e.target.checked)}
                  />
                  <div className="option-info">
                    <span className="option-title">Include Data Table</span>
                    <span className="option-description">
                      Detailed equipment parameters table
                    </span>
                  </div>
                </label>
              </div>
              <div className="option-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z"/>
                </svg>
              </div>
            </div>

            <div className="report-info">
              <div className="info-item">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
                <span>{result.total_equipment} Equipment Records</span>
              </div>
              <div className="info-item">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                  <line x1="16" y1="2" x2="16" y2="6"/>
                  <line x1="8" y1="2" x2="8" y2="6"/>
                  <line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
                <span>{new Date().toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pdf-footer">
          <button className="cancel-btn" onClick={onClose} disabled={isGenerating}>
            Cancel
          </button>
          <button
            className="generate-btn"
            onClick={handleGeneratePDF}
            disabled={isGenerating || (!includeCharts && !includeTable)}
          >
            {isGenerating ? (
              <>
                <span className="spinner"></span>
                <span>Generating...</span>
              </>
            ) : (
              <>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="7 10 12 15 17 10"/>
                  <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                <span>Generate PDF</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default PDFExport;