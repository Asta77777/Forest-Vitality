import { SecurityConfig } from "../../SecurityConfig";

export class KeycloakService {
  // === LOGIN REDIRECT ===
  login(): void {
    const {
      baseUrl: url,
      realm,
      clientId,
      redirectUri,
    } = SecurityConfig.keycloak;

    const authUrl =
      `${url}/realms/${realm}/protocol/openid-connect/auth` +
      `?client_id=${encodeURIComponent(clientId)}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&response_type=code` +
      `&scope=openid profile email`;

    window.location.href = authUrl;
  }

  // === TOKEN EXCHANGE ===
  async exchangeCodeForToken(code: string): Promise<string> {
    const {
      baseUrl: url,
      realm,
      clientId,
      redirectUri,
    } = SecurityConfig.keycloak;

    const response = await fetch(
      `${url}/realms/${realm}/protocol/openid-connect/token`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          client_id: clientId,
          code,
          redirect_uri: redirectUri,
        }),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to exchange code for token");
    }

    const data = await response.json();

    if (!data.access_token) {
      throw new Error("No access token returned from Keycloak");
    }

    return data.access_token;
  }

  // === LOGOUT REDIRECT ===
  logout(): void {
    const {
      baseUrl: url,
      realm,
      clientId,
      postLogoutRedirectUri,
    } = SecurityConfig.keycloak;

    const logoutUrl =
      `${url}/realms/${realm}/protocol/openid-connect/logout` +
      `?client_id=${encodeURIComponent(clientId)}` +
      `&post_logout_redirect_uri=${encodeURIComponent(
        postLogoutRedirectUri
      )}`;

    window.location.href = logoutUrl;
  }
}
