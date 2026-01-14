import { SecurityConfig } from "../../SecurityConfig";

export class KeycloakService {
  // === LOGIN REDIRECT ===
  login(): void {
    const { baseUrl, realm, clientId, redirectUri } = SecurityConfig.keycloak;

    const authUrl =
      `${baseUrl}/realms/${realm}/protocol/openid-connect/auth` +
      `?client_id=${encodeURIComponent(clientId)}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&response_type=code` +
      `&scope=openid%20profile%20email`;

    console.log("[Keycloak] Redirecting to auth URL:", authUrl);
    window.location.href = authUrl;
  }

  // === TOKEN EXCHANGE ===
  async exchangeCodeForToken(code: string): Promise<string> {
    const { baseUrl, realm, clientId, redirectUri } = SecurityConfig.keycloak;

    const tokenUrl = `${baseUrl}/realms/${realm}/protocol/openid-connect/token`;

    console.log("[Keycloak] Exchanging code for token...", {
      tokenUrl,
      clientId,
      redirectUri,
      codePreview: code ? `${code.slice(0, 10)}...` : "EMPTY",
    });

    const body = new URLSearchParams({
      grant_type: "authorization_code",
      client_id: clientId,
      code,
      redirect_uri: redirectUri,
    });

    const response = await fetch(tokenUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
    });

    // ✅ Always read response text first (so we can log it)
    const responseText = await response.text();

    // Try parse JSON (Keycloak usually returns JSON)
    let data: any = null;
    try {
      data = JSON.parse(responseText);
    } catch {
      data = null;
    }

    // ❌ Error handling
    if (!response.ok) {
      console.error("[Keycloak] Token exchange failed", {
        status: response.status,
        statusText: response.statusText,
        responseBody: data ?? responseText,
      });

      const desc =
        (data && (data.error_description || data.error)) || responseText;

      throw new Error(
        `Token exchange failed (${response.status} ${response.statusText}): ${desc}`
      );
    }

    // ✅ Success path: validate token
    const accessToken = data?.access_token;
    if (!accessToken) {
      console.error(
        "[Keycloak] Token exchange succeeded but access_token missing:",
        data ?? responseText
      );
      throw new Error("No access_token returned from Keycloak.");
    }

    console.log("[Keycloak] Token exchange succeeded ✅");

    return accessToken;
  }

  // === LOGOUT REDIRECT ===
  logout(): void {
    const { baseUrl, realm, clientId, postLogoutRedirectUri } =
      SecurityConfig.keycloak;

    const logoutUrl =
      `${baseUrl}/realms/${realm}/protocol/openid-connect/logout` +
      `?client_id=${encodeURIComponent(clientId)}` +
      `&post_logout_redirect_uri=${encodeURIComponent(postLogoutRedirectUri)}`;

    console.log("[Keycloak] Redirecting to logout URL:", logoutUrl);
    window.location.href = logoutUrl;
  }
}
