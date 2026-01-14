import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { SecurityAPI } from "../../SecurityAPI";
import { SecurityConfig } from "../../SecurityConfig";

export function AuthCallback() {
  const navigate = useNavigate();
  const handledRef = useRef(false);

  useEffect(() => {
    if (handledRef.current) return; // ✅ prevent double run
    handledRef.current = true;

    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");

    if (!code) {
      console.error("AuthCallback: missing code param in URL");
      navigate(SecurityConfig.routes.loginPath, { replace: true });
      return;
    }

    SecurityAPI.handleCallback(code)
      .then((result) => {
        if (result.isSuccess()) {
          navigate(SecurityConfig.routes.entryPath, { replace: true });
        } else {
          console.error("Auth callback failed:", result.message);
          navigate(SecurityConfig.routes.loginPath, { replace: true });
        }
      })
      .catch((err) => {
        console.error("Auth callback crashed:", err);
        navigate(SecurityConfig.routes.loginPath, { replace: true });
      });
  }, [navigate]);

  return <div>Signing you in…</div>;
}
