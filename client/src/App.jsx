import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import AppShell from "./components/layout/AppShell";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import SettingsPage from "./pages/SettingsPage";
import DashboardPage from "./pages/DashboardPage";
import MyImagesPage from "./pages/MyImagesPage";
import EditorPage from "./pages/EditorPage";
import EditingHistoryPage from "./pages/EditingHistoryPage";
import PlaceholderSectionPage from "./pages/PlaceholderSectionPage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/editor/:imageId" element={<EditorPage />} />
            <Route element={<AppShell />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/images" element={<MyImagesPage />} />
              <Route path="/history" element={<EditingHistoryPage />} />
              <Route
                path="/pricing"
                element={
                  <PlaceholderSectionPage
                    title="Pricing / Buy Credits"
                    description="Purchase Starter, Pro, or Premium credit packages via Razorpay."
                    phaseLabel="Coming in Phase 9"
                  />
                }
              />
              <Route
                path="/transactions"
                element={
                  <PlaceholderSectionPage
                    title="Transaction History"
                    description="View your credit purchases, bonuses, and AI usage ledger."
                    phaseLabel="Coming in Phase 9"
                  />
                }
              />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
