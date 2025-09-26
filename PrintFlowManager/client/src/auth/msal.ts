import { PublicClientApplication, type AuthenticationResult } from "@azure/msal-browser";
import { useMsal } from "@azure/msal-react";

export const DEFAULT_SCOPES = [
  "openid",
  "profile",
  "offline_access",
  "SharePoint.MyFiles.Read"
];

const clientIdEnv = import.meta.env.VITE_AAD_CLIENT_ID;

// Allow fallback clientId from localStorage (set via Settings)
function getClientId(): string {
  const fromStorage = localStorage.getItem("settings.azureClientId");
  return (fromStorage || clientIdEnv || "").trim();
}

export function createMsalInstance() {
  const clientId = getClientId();
  if (!clientId) {
    throw new Error("Azure AD Client ID fehlt. Bitte in Einstellungen hinterlegen oder VITE_AAD_CLIENT_ID setzen.");
  }
  return new PublicClientApplication({
    auth: {
      clientId,
      authority: "https://login.microsoftonline.com/common",
      redirectUri: window.location.origin,
    },
    cache: { cacheLocation: "localStorage", storeAuthStateInCookie: false },
  });
}

export async function acquireAccessToken(scopes: string[] = DEFAULT_SCOPES): Promise<string> {
  const msal = createMsalInstance();
  const accounts = msal.getAllAccounts();
  if (!accounts.length) {
    await msal.loginPopup({ scopes });
  }
  const active = msal.getAllAccounts()[0]!;
  const result: AuthenticationResult = await msal.acquireTokenSilent({
    account: active,
    scopes,
  }).catch(async () => {
    return msal.acquireTokenPopup({ scopes });
  });
  return result.accessToken;
}
