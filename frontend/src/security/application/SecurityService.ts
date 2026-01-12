// security/application/SecurityService.ts
import { KeycloakService } from "../domain/service/KeycloakService";
import { AuthResult } from "../domain/model/AuthResult";
import type { User, AuthState, UserRole } from "../../types/user";

export class SecurityService {
  private readonly keycloakService = new KeycloakService();

  private user: User | null = null;
  private accessToken: string | null = null;

  // === LOGIN ===
  login(): void {
    this.keycloakService.login();
  }

  // === CALLBACK HANDLING ===
  async handleCallback(code: string): Promise<AuthResult> {
    try {
      const token = await this.keycloakService.exchangeCodeForToken(code);
      this.accessToken = token;
      this.user = this.mapUserFromToken(token);
      return AuthResult.success(undefined, "Successfully authenticated");
    } catch (error) {
      return AuthResult.fromError(error);
    }
  }

  // === LOGOUT ===
  logout(): AuthResult {
    this.accessToken = null;
    this.user = null;
    this.keycloakService.logout();
    return AuthResult.success(undefined, "Logged out");
  }

  // === AUTH STATE ===
  getAuthState(): AuthState {
    return {
      user: this.user,
      isAuthenticated: Boolean(this.accessToken),
      isLoading: false,
      error: null,
    };
  }

  // === PRIVATE HELPERS ===
  private mapUserFromToken(token: string): User {
    const payload = JSON.parse(atob(token.split(".")[1] || ""));
    const primaryRole = (payload.realm_access?.roles?.[0] ?? "USER") as UserRole;

    return {
      id: payload.sub,
      email: payload.email,
      name: payload.name ?? payload.preferred_username ?? payload.email,
      role: primaryRole,
      createdAt: new Date().toISOString(),
      lastLoginAt: undefined,
    };
  }
}
