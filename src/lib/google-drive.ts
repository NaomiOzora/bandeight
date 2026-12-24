import crypto from "crypto";

const FILE_ID_PATTERN = /^[a-zA-Z0-9_-]{10,120}$/;

/**
 * Extracts a Google Drive File ID from common share URL formats or a raw ID.
 */
export function extractGoogleDriveFileId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (FILE_ID_PATTERN.test(trimmed)) {
    return trimmed;
  }

  // Matches /file/d/<FILE_ID>/... or /d/<FILE_ID>
  const pathMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]{10,120})/);
  if (pathMatch?.[1] && FILE_ID_PATTERN.test(pathMatch[1])) {
    return pathMatch[1];
  }

  // Matches ?id=<FILE_ID> or &id=<FILE_ID>
  try {
    const parsedUrl = new URL(trimmed);
    const idParam = parsedUrl.searchParams.get("id");
    if (idParam && FILE_ID_PATTERN.test(idParam)) {
      return idParam;
    }
  } catch {
    // Not a valid URL
  }

  return null;
}

export function isValidGoogleDriveFileId(fileId: string): boolean {
  return FILE_ID_PATTERN.test(fileId);
}

interface ServiceAccountCredentials {
  client_email: string;
  private_key: string;
  token_uri?: string;
}

let cachedAccessToken: { token: string; expiresAt: number } | null = null;

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

/**
 * Obtains a Google OAuth2 access token using GOOGLE_SERVICE_ACCOUNT_JSON
 * with zero external libraries (pure Node crypto RSA-SHA256 JWT assertion).
 */
export async function getGoogleDriveServiceAccountToken(): Promise<
  string | null
> {
  const rawJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim();
  if (!rawJson) return null;

  const now = Date.now();
  if (cachedAccessToken && cachedAccessToken.expiresAt > now + 60_000) {
    return cachedAccessToken.token;
  }

  let creds: ServiceAccountCredentials;
  try {
    // Support both raw JSON string and base64-encoded JSON (common on Vercel env vars)
    const decoded = rawJson.startsWith("{")
      ? rawJson
      : Buffer.from(rawJson, "base64").toString("utf8");
    creds = JSON.parse(decoded) as ServiceAccountCredentials;
  } catch {
    throw new Error("Format GOOGLE_SERVICE_ACCOUNT_JSON tidak valid.");
  }

  if (!creds.client_email || !creds.private_key) {
    throw new Error(
      "GOOGLE_SERVICE_ACCOUNT_JSON harus memiliki client_email dan private_key."
    );
  }

  const tokenUri = creds.token_uri || "https://oauth2.googleapis.com/token";
  const iat = Math.floor(now / 1000);
  const exp = iat + 3600;

  const header = base64UrlEncode(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claimSet = base64UrlEncode(
    JSON.stringify({
      iss: creds.client_email,
      scope: "https://www.googleapis.com/auth/drive.readonly",
      aud: tokenUri,
      exp,
      iat,
    })
  );

  const unsignedJwt = `${header}.${claimSet}`;
  const privateKey = creds.private_key.replace(/\\n/g, "\n");
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(unsignedJwt);
  signer.end();
  const signature = base64UrlEncode(signer.sign(privateKey));

  const assertion = `${unsignedJwt}.${signature}`;

  const tokenRes = await fetch(tokenUri, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });

  if (!tokenRes.ok) {
    throw new Error("Gagal menukar token Google Cloud Service Account.");
  }

  const tokenData = (await tokenRes.json()) as {
    access_token?: string;
    expires_in?: number;
  };

  if (!tokenData.access_token) {
    throw new Error("Access token Google Drive tidak ditemukan.");
  }

  cachedAccessToken = {
    token: tokenData.access_token,
    expiresAt: now + (tokenData.expires_in ?? 3500) * 1000,
  };

  return cachedAccessToken.token;
}

