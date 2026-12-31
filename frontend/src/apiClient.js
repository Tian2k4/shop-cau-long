export const TOKEN_KEY = 'shop.auth.token';

export async function apiRequest(path, options = {}) {
  const { loginRedirect = '/', ...requestOptions } = options;
  const headers = new Headers(options.headers || {});
  headers.set('Accept', 'application/json');

  const token = sessionStorage.getItem(TOKEN_KEY);
  if (token && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${token}`);

  let body = requestOptions.body;
  if (body && typeof body === 'object' && !(body instanceof FormData) && !(body instanceof Blob)) {
    headers.set('Content-Type', 'application/json');
    body = JSON.stringify(body);
  }

  const response = await fetch(path, { ...requestOptions, headers, body });
  if (response.status === 401 && token) {
    sessionStorage.removeItem(TOKEN_KEY);
    window.dispatchEvent(new Event('shop:auth-expired'));
    if (!['/login', '/register', '/oauth/callback'].includes(window.location.pathname)) {
      window.location.assign(`/login?next=${encodeURIComponent(loginRedirect)}`);
    }
  }
  return response;
}
