import { test, describe, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  API_BASE,
  getToken,
  setToken,
  clearToken,
  getAiSecuritySession,
  setAiSecuritySession,
  clearAiSecuritySession,
  getFolderUnlockSessions,
  setFolderUnlockSession,
  removeFolderUnlockSession,
  clearAllSecurityTokens,
  apiFetch,
} from '../src/lib/api.js';

function makeStorage() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
    _map: map,
  };
}

function jsonRes(status, body, headers = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (name) => headers[name] ?? headers[name.toLowerCase()] ?? null },
    json: async () => body,
  };
}

const originalFetch = globalThis.fetch;

describe('browser token storage', () => {
  beforeEach(() => {
    globalThis.window = { localStorage: makeStorage(), sessionStorage: makeStorage() };
  });

  test('setToken, getToken and clearToken manage the auth token', () => {
    assert.equal(getToken(), null);
    setToken('abc123');
    assert.equal(getToken(), 'abc123');
    clearToken();
    assert.equal(getToken(), null);
  });

  test('clearToken also clears AI and folder security sessions', () => {
    setToken('abc');
    setAiSecuritySession('ai-token', new Date(Date.now() + 60000).toISOString());
    setFolderUnlockSession('f1', 'folder-token', new Date(Date.now() + 60000).toISOString());
    clearToken();
    assert.equal(getAiSecuritySession(), null);
    assert.deepEqual(getFolderUnlockSessions(), {});
  });

  test('AI security session is returned while valid and dropped after expiry', () => {
    const future = new Date(Date.now() + 60000).toISOString();
    setAiSecuritySession('ai-token', future, 300);
    assert.equal(getAiSecuritySession().token, 'ai-token');

    const past = new Date(Date.now() - 1000).toISOString();
    setAiSecuritySession('stale', past);
    assert.equal(getAiSecuritySession(), null);

    setAiSecuritySession('ai-token', future);
    clearAiSecuritySession();
    assert.equal(getAiSecuritySession(), null);
  });

  test('folder unlock sessions are stored per folder and pruned when expired', () => {
    const future = new Date(Date.now() + 60000).toISOString();
    setFolderUnlockSession('f1', 'token-1', future);
    setFolderUnlockSession('f2', 'token-2', new Date(Date.now() - 1000).toISOString());
    const sessions = getFolderUnlockSessions();
    assert.deepEqual(Object.keys(sessions), ['f1']);
    removeFolderUnlockSession('f1');
    assert.deepEqual(getFolderUnlockSessions(), {});
    clearAllSecurityTokens();
    assert.deepEqual(getFolderUnlockSessions(), {});
  });
});

describe('apiFetch', () => {
  beforeEach(() => {
    globalThis.window = { localStorage: makeStorage(), sessionStorage: makeStorage() };
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  test('sends JSON headers and bearer token and returns parsed body', async () => {
    setToken('jwt-1');
    let seenUrl = '';
    let seenOptions = null;
    globalThis.fetch = async (url, options) => {
      seenUrl = url;
      seenOptions = options;
      return jsonRes(200, { ok: true });
    };

    const data = await apiFetch('/api/auth/me');
    assert.deepEqual(data, { ok: true });
    assert.equal(seenUrl, `${API_BASE}/api/auth/me`);
    assert.equal(seenOptions.headers.Authorization, 'Bearer jwt-1');
    assert.equal(seenOptions.headers['Content-Type'], 'application/json');
  });

  test('omits Content-Type for FormData but keeps the bearer token', async () => {
    setToken('jwt-2');
    let seenHeaders = null;
    globalThis.fetch = async (_url, options) => {
      seenHeaders = options.headers;
      return jsonRes(201, { document: {} });
    };

    const form = new FormData();
    form.append('title', 'Passport');
    await apiFetch('/api/documents', { method: 'POST', body: form });
    assert.equal(seenHeaders['Content-Type'], undefined);
    assert.equal(seenHeaders.Authorization, 'Bearer jwt-2');
  });

  test('attaches AI and folder security headers when sessions exist', async () => {
    setToken('jwt-3');
    setAiSecuritySession('ai-1', new Date(Date.now() + 60000).toISOString());
    setFolderUnlockSession('f1', 'folder-1', new Date(Date.now() + 60000).toISOString());
    let seenHeaders = null;
    globalThis.fetch = async (_url, options) => {
      seenHeaders = options.headers;
      return jsonRes(200, {});
    };

    await apiFetch('/api/documents');
    assert.equal(seenHeaders['X-Security-Token'], 'ai-1');
    assert.equal(seenHeaders['X-Folder-Tokens'], JSON.stringify(['folder-1']));
  });

  test('throws an error with server message, status and code', async () => {
    globalThis.fetch = async () =>
      jsonRes(400, { error: 'Invalid email or password.', code: 'BAD_INPUT' });

    await assert.rejects(
      () => apiFetch('/api/auth/login', { method: 'POST', body: '{}' }),
      (err) => {
        assert.equal(err.message, 'Invalid email or password.');
        assert.equal(err.status, 400);
        assert.equal(err.code, 'BAD_INPUT');
        return true;
      }
    );
  });

  test('parses Retry-After on 429 responses', async () => {
    globalThis.fetch = async () =>
      jsonRes(
        429,
        { error: 'Too many requests.', retryAfterSeconds: 42 },
        { 'Retry-After': '42' }
      );

    await assert.rejects(
      () => apiFetch('/api/plans'),
      (err) => {
        assert.equal(err.status, 429);
        assert.equal(err.code, 'RATE_LIMIT_EXCEEDED');
        assert.equal(err.retryAfterSeconds, 42);
        return true;
      }
    );
  });

  test('uses a safe default message when the error body is not JSON', async () => {
    globalThis.fetch = async () => ({
      ok: false,
      status: 500,
      headers: { get: () => null },
      json: async () => {
        throw new Error('not json');
      },
    });

    await assert.rejects(() => apiFetch('/api/plans'), /Request failed\./);
  });
});
