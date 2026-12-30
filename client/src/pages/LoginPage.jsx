import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { user, loading, error, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const googleBtnRef = useRef(null);

  useEffect(() => {
    if (!loading && user) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId || !window.google?.accounts?.id || !googleBtnRef.current) return;

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response) => {
        if (response.credential) {
          try {
            await loginWithGoogle(response.credential);
          } catch {
            // Error state handled by AuthContext
          }
        }
      },
    });

    window.google.accounts.id.renderButton(googleBtnRef.current, {
      theme: "outline",
      size: "large",
      width: 320,
      text: "continue_with",
    });
  }, [loginWithGoogle]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="bg-surface border border-border rounded-xl p-8 max-w-sm w-full text-center shadow-xs">
        <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-primary text-white font-semibold mb-4">
          L
        </div>
        <h1 className="text-2xl font-bold text-on-surface tracking-tight">Welcome to LensAI</h1>
        <p className="text-sm text-on-surface-variant mt-1 mb-6">
          Your creative workspace starts here.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-[#FFEDEC] text-error text-xs font-medium">
            {error}
          </div>
        )}

        <div className="flex justify-center min-h-[44px]">
          {loading ? (
            <span className="text-sm text-muted-gray">Signing in...</span>
          ) : (
            <div ref={googleBtnRef} />
          )}
        </div>

        {!import.meta.env.VITE_GOOGLE_CLIENT_ID && (
          <p className="text-xs text-error mt-4">
            VITE_GOOGLE_CLIENT_ID is not configured.
          </p>
        )}
      </div>
    </main>
  );
}
