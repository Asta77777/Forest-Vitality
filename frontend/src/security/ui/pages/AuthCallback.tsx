// security/ui/pages/AuthCallback.tsx
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { SecurityAPI } from "../../SecurityAPI";
import { SecurityConfig } from "../../SecurityConfig";

export function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");

    if (!code) {
      navigate(SecurityConfig.routes.loginPath);
      return;
    }

    SecurityAPI.handleCallback(code).then((result) => {
      if (result.isSuccess()) {
        navigate(SecurityConfig.routes.entryPath);
      } else {
        navigate(SecurityConfig.routes.loginPath);
      }
    });
  }, [navigate]);

  return <div>Signing you in…</div>;
}
