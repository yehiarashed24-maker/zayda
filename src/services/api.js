const API_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:5001/api')
).replace(/\/$/, '');
const TOKEN_KEYS = {
  user: 'zayda_auth_token',
  courier: 'zayda_courier_token',
};

export class ApiClientError extends Error {
  constructor(message, status = 0, details = null) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function getStoredToken(authScope = 'user') {
  return localStorage.getItem(TOKEN_KEYS[authScope] || TOKEN_KEYS.user) || '';
}

export function setStoredToken(token, authScope = 'user') {
  const key = TOKEN_KEYS[authScope] || TOKEN_KEYS.user;
  if (token) {
    localStorage.setItem(key, token);
  } else {
    localStorage.removeItem(key);
  }
}

let demoNoDbDetected = false;

async function runClientDemo(path, options) {
  const { handleDemoFallback } = await import('./demoFallback');
  try {
    return await handleDemoFallback(path, options);
  } catch (err) {
    throw new ApiClientError(err.message || 'Demo request failed', err.status || 400);
  }
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, headers = {}, isFormData = false, authScope = 'user' } = options;
  const token = getStoredToken(authScope);

  if (demoNoDbDetected || token.startsWith('demo-token:')) {
    return runClientDemo(path, options);
  }

  const requestHeaders = { ...headers };
  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }
  if (body && !isFormData && !requestHeaders['Content-Type']) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: requestHeaders,
      body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
    });
  } catch {
    if (import.meta.env.PROD) {
      return runClientDemo(path, options);
    }
    throw new ApiClientError('Unable to reach the ZAYDA server. Check if the backend is running.', 0);
  }

  let json = null;
  try {
    json = await response.json();
  } catch {
    json = null;
  }

  if (response.status === 503 && json?.code === 'DEMO_NO_DB') {
    demoNoDbDetected = true;
    return runClientDemo(path, options);
  }

  if (response.status === 401 && token) {
    setStoredToken('', authScope);
    window.dispatchEvent(
      new CustomEvent(authScope === 'courier' ? 'zayda:courier-expired' : 'zayda:auth-expired')
    );
  }

  if (!response.ok) {
    throw new ApiClientError(
      json?.message || `Request failed (${response.status})`,
      response.status,
      json?.details || null
    );
  }

  return json;
}

export function buildQueryString(params = {}) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      sp.set(key, String(value));
    }
  });
  const str = sp.toString();
  return str ? `?${str}` : '';
}
