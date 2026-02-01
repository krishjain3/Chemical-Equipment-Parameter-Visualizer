import React, { useState } from "react";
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

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
);

function CsvUpload() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a CSV file");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("http://127.0.0.1:8000/api/upload/", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      setResult(data);
      setError("");
    } catch {
      setError("Upload failed");
    }
  };

  const pieData =
    result?.type_distribution && {
      labels: Object.keys(result.type_distribution),
      datasets: [
        {
          data: Object.values(result.type_distribution),
          backgroundColor: [
            "#ff6384",
            "#36a2eb",
            "#ffcd56",
            "#4bc0c0",
            "#9966ff",
          ],
        },
      ],
    };

  const barData =
    result && {
      labels: ["Flowrate", "Pressure", "Temperature"],
      datasets: [
        {
          label: "Average Values",
          data: [
            result.avg_flowrate,
            result.avg_pressure,
            result.avg_temperature,
          ],
          backgroundColor: "#36a2eb",
        },
      ],
    };

  return (
    <div style={{ padding: "30px" }}>
      {/* ===== PAGE 1 : UPLOAD ===== */}
      {!result && (
        <div style={{ maxWidth: "500px" }}>
          <h2>Upload & Select Dataset</h2>

          <input
            type="file"
            accept=".csv"
            onChange={(e) => setFile(e.target.files[0])}
          />
          <br /><br />
          <button onClick={handleUpload}>Upload CSV</button>

          {error && <p style={{ color: "red" }}>{error}</p>}
        </div>
      )}

      {/* ===== PAGE 2 : DASHBOARD ===== */}
      {result && (
        <>
          {/* SUMMARY CARDS */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "20px",
              marginBottom: "40px",
            }}
          >
            <SummaryCard title="Total Records" value={result.total_equipment} />
            <SummaryCard title="Avg Flowrate" value={result.avg_flowrate} />
            <SummaryCard title="Avg Pressure" value={result.avg_pressure} />
            <SummaryCard title="Avg Temperature" value={result.avg_temperature} />
          </div>

          {/* CHARTS */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "40px",
              alignItems: "center",
            }}
          >
            <div style={{ height: "300px" }}>
              <h3>Average Parameter Values</h3>
              <Bar
                data={barData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                }}
              />
            </div>

            <div style={{ height: "300px" }}>
              <h3>Equipment Type Distribution</h3>
              <Pie
                data={pieData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                }}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function SummaryCard({ title, value }) {
  return (
    <div
      style={{
        padding: "20px",
        borderRadius: "8px",
        background: "#f5f7fb",
        textAlign: "center",
        boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
      }}
    >
      <h4>{title}</h4>
      <h2>{value}</h2>
    </div>
  );
}

export default CsvUpload;
