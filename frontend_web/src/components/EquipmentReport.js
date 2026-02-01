import { useState } from "react";
import "./EquipmentReport.css";

function EquipmentReport({ result }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");

  // If no data available
  if (!result) {
    return (
      <div className="report-container">
        <div className="empty-state">
          <div className="empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M9 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="13 2 13 9 20 9"/>
            </svg>
          </div>
          <h2>No Data Available</h2>
          <p>Please upload a dataset first to view the equipment report</p>
          <button className="upload-link" onClick={() => window.location.reload()}>
            Go to Upload Page
          </button>
        </div>
      </div>
    );
  }

  const equipmentData = result.equipment_data || [];

  // Filter and sort data
  const filteredData = equipmentData
    .filter((item) => {
      const matchesSearch = item.equipment_name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesType = filterType === "all" || item.type === filterType;
      return matchesSearch && matchesType;
    })
    .sort((a, b) => {
      let aVal, bVal;
      
      switch (sortBy) {
        case "name":
          aVal = a.equipment_name.toLowerCase();
          bVal = b.equipment_name.toLowerCase();
          break;
        case "flowrate":
          aVal = parseFloat(a.flowrate);
          bVal = parseFloat(b.flowrate);
          break;
        case "pressure":
          aVal = parseFloat(a.pressure);
          bVal = parseFloat(b.pressure);
          break;
        case "temperature":
          aVal = parseFloat(a.temperature);
          bVal = parseFloat(b.temperature);
          break;
        default:
          return 0;
      }

      if (sortOrder === "asc") {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });

  // Get unique equipment types
  const equipmentTypes = ["all", ...new Set(equipmentData.map((item) => item.type))];

  // Export to CSV
  const handleExportPDF = async () => {
  try {
    const response = await fetch(
      "http://127.0.0.1:8000/api/generate-equipment-pdf/",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          equipment_data: filteredData,
        }),
      }
    );

    if (!response.ok) {
      alert("Failed to generate PDF");
      return;
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "equipment_report.pdf";
    a.click();

    window.URL.revokeObjectURL(url);
  } catch (err) {
    console.error(err);
    alert("PDF generation failed");
  }
};



  return (
    <div className="report-container">
      <div className="report-header">
        <div className="header-content">
          <h1>Equipment Report</h1>
          <p className="header-subtitle">
            Detailed analysis of {equipmentData.length} equipment records
          </p>
        </div>
        <div className="header-actions">
          <button className="action-btn export-btn" onClick={handleExportPDF}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                Export PDF
            </button>

        </div>
      </div>

      {/* Statistics Overview */}
      <div className="stats-overview">
        <div className="stat-card">
          <div className="stat-icon blue">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          </div>
          <div className="stat-content">
            <p>Total Equipment</p>
            <h3>{equipmentData.length}</h3>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </div>
          <div className="stat-content">
            <p>Equipment Types</p>
            <h3>{equipmentTypes.length - 1}</h3>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
          </div>
          <div className="stat-content">
            <p>Avg Flowrate</p>
            <h3>{result.avg_flowrate}</h3>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/>
            </svg>
          </div>
          <div className="stat-content">
            <p>Avg Temperature</p>
            <h3>{result.avg_temperature}</h3>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="controls-bar">
        <div className="search-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            type="text"
            placeholder="Search equipment..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
            {equipmentTypes.map((type) => (
              <option key={type} value={type}>
                {type === "all" ? "All Types" : type}
              </option>
            ))}
          </select>

          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="name">Sort by Name</option>
            <option value="flowrate">Sort by Flowrate</option>
            <option value="pressure">Sort by Pressure</option>
            <option value="temperature">Sort by Temperature</option>
          </select>

          <button
            className="sort-order-btn"
            onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              {sortOrder === "asc" ? (
                <path d="M12 5v14M5 12l7-7 7 7"/>
              ) : (
                <path d="M12 19V5M5 12l7 7 7-7"/>
              )}
            </svg>
            {sortOrder === "asc" ? "Ascending" : "Descending"}
          </button>
        </div>
      </div>

      {/* Results Count */}
      <div className="results-info">
        <p>
          Showing <strong>{filteredData.length}</strong> of{" "}
          <strong>{equipmentData.length}</strong> equipment
        </p>
      </div>

      {/* Equipment Table */}
      <div className="table-container">
        <table className="equipment-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Equipment Name</th>
              <th>Type</th>
              <th>Flowrate</th>
              <th>Pressure</th>
              <th>Temperature</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.length > 0 ? (
              filteredData.map((item, index) => (
                <tr key={index}>
                  <td>{index + 1}</td>
                  <td className="equipment-name">{item.equipment_name}</td>
                  <td>
                    <span className={`type-badge type-${item.type.toLowerCase()}`}>
                      {item.type}
                    </span>
                  </td>
                  <td>{parseFloat(item.flowrate).toFixed(2)}</td>
                  <td>{parseFloat(item.pressure).toFixed(2)}</td>
                  <td>{parseFloat(item.temperature).toFixed(2)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="no-results">
                  <div className="no-results-content">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <circle cx="11" cy="11" r="8"/>
                      <path d="m21 21-4.35-4.35"/>
                    </svg>
                    <p>No equipment found matching your filters</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default EquipmentReport;