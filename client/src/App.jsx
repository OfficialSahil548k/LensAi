import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import AppShell from "./components/layout/AppShell";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import SettingsPage from "./pages/SettingsPage";
import PlaceholderSectionPage from "./pages/PlaceholderSectionPage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route
                path="/dashboard"
                element={
                  <PlaceholderSectionPage
                    title="Dashboard"
                    description="Upload images, view your recent edits, and manage your workspace."
                    phaseLabel="Coming in Phase 5"
                  />
                }
              />
              <Route
                path="/images"
                element={
                  <PlaceholderSectionPage
                    title="My Images"
                    description="Browse, search, filter, and manage your uploaded Cloudinary assets."
                    phaseLabel="Coming in Phase 5"
                  />
                }
              />
              <Route
                path="/history"
                element={
                  <PlaceholderSectionPage
                    title="Editing History"
                    description="Review past image operations, download outputs, or reopen in the editor."
                    phaseLabel="Coming in Phase 7 & 10"
                  />
                }
              />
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
