import { useEffect, useState } from "react";
import type { ReactElement } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { SecurityAPI } from "../SecurityAPI";
import { SecurityConfig } from "../SecurityConfig";
import type { UserRole } from "../domain/model/UserRole";

interface AuthGuardProps {
  children: ReactElement;
  roles?: UserRole[];
}

export function AuthGuard({
  children,
  roles,
}: Readonly<AuthGuardProps>) {
  const location = useLocation();

  const [isChecking, setIsChecking] = useState(true);
  const [isValid, setIsValid] = useState(false);

  useEffect(() => {
    // synchronous check for now
    const authState = SecurityAPI.getAuthState();

    if (!authState.isAuthenticated) {
      setIsValid(false);
      setIsChecking(false);
      return;
    }

    setIsValid(true);
    setIsChecking(false);
  }, []);

  // While checking auth, render nothing
  if (isChecking) {
    return null;
  }

  // Not authenticated → redirect to login
  if (!isValid) {
    const redirectTo = encodeURIComponent(
      location.pathname + location.search
    );

    return (
      <Navigate
        to={`${SecurityConfig.routes.loginPath}?redirect=${redirectTo}`}
        replace
      />
    );
  }

  // === ROLE-BASED ACCESS CONTROL ===
  if (roles && roles.length > 0) {
    const authState = SecurityAPI.getAuthState();
    const userRole = authState.user?.role;

    const isAdmin = userRole === "ADMIN";
    if (!isAdmin && (!userRole || !roles.includes(userRole))) {
      return (
        <Navigate
          to={SecurityConfig.routes.entryPath}
          replace
        />
      );
    }
  }

  // Authorized
  return children;
}
