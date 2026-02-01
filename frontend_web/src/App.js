import React, { useState } from "react";
import "./App.css";

import LoginPage from "./pages/LoginPage";
import Sidebar from "./components/Sidebar";
import UploadPage from "./components/UploadPage";
import Dashboard from "./components/Dashboard";
import EquipmentReport from "./components/EquipmentReport";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [page, setPage] = useState("upload");
  const [result, setResult] = useState(null);

  const handleLogin = (credentials) => {
    // Add your authentication logic here
    // For now, we'll just check if both fields are filled
    console.log("Login attempt:", credentials);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPage("upload");
    setResult(null);
  };

  // Show login page if not authenticated
  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} />;
  }

  // Show main app if authenticated
  return (
    <div className="app">
      <Sidebar setPage={setPage} onLogout={handleLogout} currentPage={page} />

      <div className="content">
        {page === "upload" && (
          <UploadPage
            onUploadSuccess={(data) => {
              setResult(data);
              setPage("dashboard");
            }}
          />
        )}

        {page === "dashboard" && result && <Dashboard result={result} />}
        
        {page === "equipment" && <EquipmentReport result={result} />}
      </div>
    </div>
  );
}

export default App;