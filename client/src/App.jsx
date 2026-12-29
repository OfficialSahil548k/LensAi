import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import api from "./services/api";

function PlaceholderPage() {
  const [apiStatus, setApiStatus] = useState("checking...");

  useEffect(() => {
    api
      .get("/health")
      .then((res) => setApiStatus(res.data?.status || "ok"))
      .catch(() => setApiStatus("error"));
  }, []);

  return (
    <main className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="bg-surface border border-border rounded-xl p-8 max-w-md w-full text-center shadow-xs">
        <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-primary text-white font-semibold mb-4">
          L
        </div>
        <h1 className="text-2xl font-bold text-on-surface tracking-tight">LensAI</h1>
        <p className="text-sm text-on-surface-variant mt-2">
          AI-powered image editing and optimization platform.
        </p>
        <p className="text-xs text-muted-gray mt-4">
          API Health: <span className="font-medium text-on-surface">{apiStatus}</span>
        </p>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="*" element={<PlaceholderPage />} />
      </Routes>
    </BrowserRouter>
  );
}
