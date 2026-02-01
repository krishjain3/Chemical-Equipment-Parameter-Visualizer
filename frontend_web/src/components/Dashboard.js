
import { useState } from "react";
import ChartDataLabels from "chartjs-plugin-datalabels";
import "./Dashboard.css";
import { Pie, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from "chart.js";
import PDFExport from "./PDFExport";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  ChartDataLabels
);

function Dashboard({ result }) {
  const [showPDFModal, setShowPDFModal] = useState(false);

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-content">
          <h2 className="dashboard-title">Data Analysis & Visualization</h2>
          <p className="dashboard-subtitle">Real-time insights from your chemical equipment data</p>
        </div>
        <div className="header-actions">
          <button className="action-btn pdf-btn" onClick={() => setShowPDFModal(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            Export PDF
          </button>
        </div>
      </div>

      <div className="summary-grid">
        <div className="summary-card bg-blue">
          <div className="card-icon-wrapper">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          </div>
          <div className="card-content">
            <p>Total Records</p>
            <h3>{result.total_equipment}</h3>
          </div>
          <div className="card-decoration"></div>
        </div>

        <div className="summary-card bg-purple">
          <div className="card-icon-wrapper">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
            </svg>
          </div>
          <div className="card-content">
            <p>Avg Flowrate</p>
            <h3>{result.avg_flowrate}</h3>
          </div>
          <div className="card-decoration"></div>
        </div>

        <div className="summary-card bg-red">
          <div className="card-icon-wrapper">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </div>
          <div className="card-content">
            <p>Avg Pressure</p>
            <h3>{result.avg_pressure}</h3>
          </div>
          <div className="card-decoration"></div>
        </div>

        <div className="summary-card bg-orange">
          <div className="card-icon-wrapper">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/>
            </svg>
          </div>
          <div className="card-content">
            <p>Avg Temperature</p>
            <h3>{result.avg_temperature}</h3>
          </div>
          <div className="card-decoration"></div>
        </div>
      </div>

      <div className="section-header">
        <h3 className="section-title">Visual Analytics</h3>
        <p className="section-description">Interactive charts and data distribution</p>
      </div>

      <div className="chart-row">
        {/* BAR CHART */}
        <div className="chart-card">
          <div className="chart-header">
            <div className="chart-icon bar-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <line x1="18" y1="20" x2="18" y2="10"/>
                <line x1="12" y1="20" x2="12" y2="4"/>
                <line x1="6" y1="20" x2="6" y2="14"/>
              </svg>
            </div>
            <h4>Average Parameter Values</h4>
          </div>
          <Bar
            data={{
              labels: ["Flowrate", "Pressure", "Temperature"],
              datasets: [
                {
                  data: [
                    result.avg_flowrate,
                    result.avg_pressure,
                    result.avg_temperature,
                  ],
                  backgroundColor: ["#3b82f6", "#ef4444", "#f59e0b"],
                  borderRadius: 8,
                  borderSkipped: false,
                },
              ],
            }}
            options={{
              maintainAspectRatio: false,
              layout: {
                padding: {
                  top: 25,
                },
              },
              plugins: {
                legend: { display: false },
                datalabels: {
                  anchor: "end",
                  align: "top",
                  offset: -4,
                  color: "#000",
                  font: {
                    weight: "bold",
                    size: 12,
                  },
                  formatter: (value) => value.toFixed(1),
                },
              },
            }}
          />
        </div>

        {/* PIE CHART */}
        <div className="chart-card">
          <div className="chart-header">
            <div className="chart-icon pie-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M21.21 15.89A10 10 0 1 1 8 2.83"/>
                <path d="M22 12A10 10 0 0 0 12 2v10z"/>
              </svg>
            </div>
            <h4>Equipment Type Distribution</h4>
          </div>

          <div className="pie-wrapper">
            <Pie
              data={{
                labels: Object.keys(result.type_distribution),
                datasets: [
                  {
                    data: Object.values(result.type_distribution),
                    backgroundColor: [
                      "#ef4444",
                      "#3b82f6",
                      "#10b981",
                      "#f59e0b",
                      "#8b5cf6",
                    ],
                    borderWidth: 0,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: "top",
                  },
                  datalabels: {
                    color: "#fff",
                    font: {
                      weight: "bold",
                      size: 12,
                    },
                    formatter: (value, context) => {
                      const total = context.dataset.data.reduce(
                        (a, b) => a + b,
                        0
                      );
                      const percentage = ((value / total) * 100).toFixed(1);
                      return `${percentage}%`;
                    },
                  },
                },
              }}
            />
          </div>
        </div>
      </div>

      {/* PDF Export Modal */}
      {showPDFModal && (
        <PDFExport result={result} onClose={() => setShowPDFModal(false)} />
      )}
    </div>
  );
}

export default Dashboard;