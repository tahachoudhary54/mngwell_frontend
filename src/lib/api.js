export const API_BASE =
  String(process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000")
    .trim()
    .replace(/\/+$/, "");

const TOKEN_KEY = "mngwell_token";
const AI_SEC_TOKEN_KEY = "mngwell_ai_sec_token";
const FOLDER_TOKENS_KEY = "mngwell_folder_sec_tokens";

export function getToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  clearAllSecurityTokens();
}

export function getAiSecuritySession() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(AI_SEC_TOKEN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.token || !parsed?.expiresAt) return null;
    if (Date.parse(parsed.expiresAt) <= Date.now()) {
      window.sessionStorage.removeItem(AI_SEC_TOKEN_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function setAiSecuritySession(token, expiresAt, durationSeconds = null) {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(
    AI_SEC_TOKEN_KEY,
    JSON.stringify({ token, expiresAt, durationSeconds })
  );
}

export function clearAiSecuritySession() {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(AI_SEC_TOKEN_KEY);
}

export function getFolderUnlockSessions() {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.sessionStorage.getItem(FOLDER_TOKENS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    const now = Date.now();
    const valid = {};
    let changed = false;
    for (const [folderId, entry] of Object.entries(parsed || {})) {
      if (entry?.token && entry?.expiresAt && Date.parse(entry.expiresAt) > now) {
        valid[folderId] = entry;
      } else {
        changed = true;
      }
    }
    if (changed) {
      window.sessionStorage.setItem(FOLDER_TOKENS_KEY, JSON.stringify(valid));
    }
    return valid;
  } catch {
    return {};
  }
}

export function setFolderUnlockSession(folderId, token, expiresAt) {
  if (typeof window === "undefined") return;
  const current = getFolderUnlockSessions();
  current[String(folderId)] = { token, expiresAt };
  window.sessionStorage.setItem(FOLDER_TOKENS_KEY, JSON.stringify(current));
}

export function removeFolderUnlockSession(folderId) {
  if (typeof window === "undefined") return;
  const current = getFolderUnlockSessions();
  delete current[String(folderId)];
  window.sessionStorage.setItem(FOLDER_TOKENS_KEY, JSON.stringify(current));
}

export function clearAllSecurityTokens() {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(AI_SEC_TOKEN_KEY);
  window.sessionStorage.removeItem(FOLDER_TOKENS_KEY);
}

export async function apiFetch(path, options = {}) {
  const token = getToken();
  const aiSession = getAiSecuritySession();
  const folderSessions = getFolderUnlockSessions();
  const folderTokensList = Object.values(folderSessions)
    .map((entry) => entry.token)
    .filter(Boolean);

  const headers = {
    ...(options.body instanceof FormData
      ? {}
      : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(aiSession?.token ? { "X-Security-Token": aiSession.token } : {}),
    ...(folderTokensList.length
      ? { "X-Folder-Tokens": JSON.stringify(folderTokensList) }
      : {}),
    ...(options.headers || {}),
  };

  const method = String(options.method || "GET").toUpperCase();
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      ...(options.cache !== undefined ? {} : method === "GET" ? { cache: "no-store" } : {}),
      headers,
    });
  } catch (networkErr) {
    const err = new Error(
      "Unable to reach the MngWell backend server. Please check that the server is running and try again."
    );
    err.code = "NETWORK_ERROR";
    err.isNetworkError = true;
    err.causeMessage = networkErr?.message || "";
    throw err;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const retryAfterHeader = res.headers?.get?.("Retry-After");
    const retryAfterSeconds =
      data?.retryAfterSeconds ||
      (retryAfterHeader ? Number(retryAfterHeader) : null) ||
      null;
    const defaultMessage =
      res.status === 429
        ? `Too many requests. Please wait${retryAfterSeconds ? ` ${retryAfterSeconds}s` : " a moment"} and try again.`
        : "Request failed.";
    const err = new Error(data.error || defaultMessage);
    err.status = res.status;
    err.code = data.code || (res.status === 429 ? "RATE_LIMIT_EXCEEDED" : null);
    err.retryAfterSeconds = retryAfterSeconds;
    err.data = data;
    throw err;
  }
  return data;
}
