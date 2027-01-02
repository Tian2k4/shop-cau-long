import { useEffect, useState } from 'react';
import { apiRequest, TOKEN_KEY } from './apiClient.js';

async function authRequest(path, body) {
  const response = await apiRequest(`/api/v1/auth/${path}`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const fieldErrors = payload.errors && typeof payload.errors === 'object' ? payload.errors : {};
    const validationMessage = Object.values(fieldErrors).flat()[0];
    const error = new Error(validationMessage || payload.message || 'Không thể đăng nhập lúc này.');
    error.fieldErrors = fieldErrors;
    throw error;
  }

  return payload;
}

export function AuthPage({ mode = 'login' }) {
  const registering = mode === 'register';
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setFieldErrors({});
    const form = new FormData(event.currentTarget);
    const values = Object.fromEntries(form.entries());

    try {
      const payload = await authRequest(registering ? 'register' : 'login', values);
      sessionStorage.setItem(TOKEN_KEY, payload.access_token);
      const requestedNext = new URLSearchParams(window.location.search).get('next');
      const next = requestedNext && requestedNext.startsWith('/') && !requestedNext.startsWith('//')
        ? requestedNext
        : '/';
      window.location.assign(next);
    } catch (requestError) {
      setFieldErrors(requestError.fieldErrors || {});
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  const firstFieldError = name => (Array.isArray(fieldErrors[name]) ? fieldErrors[name][0] : '');

  return <main className="auth-page">
    <section className="auth-card" aria-labelledby="auth-title">
      <a className="auth-brand" href="/">SMASH <span>· SHOP CẦU LÔNG</span></a>
      <p className="auth-eyebrow">NHÓM 6767</p>
      <h1 id="auth-title">{registering ? 'Tạo tài khoản' : 'Chào mừng trở lại'}</h1>
      <p className="auth-description">{registering ? 'Tạo tài khoản để tiếp tục mua sắm.' : 'Đăng nhập bằng tên người dùng và mật khẩu.'}</p>
      <form className="auth-form" onSubmit={submit}>
        {registering && <>
          <label>Họ và tên<input name="name" autoComplete="name" maxLength="255" placeholder="Ví dụ: Nguyễn Thị Hằng" required />{firstFieldError('name') && <small className="auth-field-error" role="alert">{firstFieldError('name')}</small>}</label>
          <label>Email<input name="email" type="email" autoComplete="email" placeholder="ten@gmail.com" required />{firstFieldError('email') && <small className="auth-field-error" role="alert">{firstFieldError('email')}</small>}</label>
        </>}
        <label>Tên người dùng<input name="username" autoComplete="username" minLength="3" maxLength="40" pattern={registering ? '[A-Za-z0-9_-]{3,40}' : undefined} title={registering ? 'Chỉ gồm chữ không dấu, số, dấu - hoặc _ (3–40 ký tự).' : undefined} placeholder={registering ? 'Ví dụ: hang1234' : 'Nhập tên người dùng'} required />{registering && <small className="auth-hint">3–40 ký tự: chữ không dấu, số, dấu - hoặc _ (không nhập email).</small>}{firstFieldError('username') && <small className="auth-field-error" role="alert">{firstFieldError('username')}</small>}</label>
        <label>Mật khẩu<input name="password" type="password" autoComplete={registering ? 'new-password' : 'current-password'} minLength={registering ? 8 : undefined} required />{registering && <small className="auth-hint">Tối thiểu 8 ký tự.</small>}{firstFieldError('password') && <small className="auth-field-error" role="alert">{firstFieldError('password')}</small>}</label>
        {registering && <label>Nhập lại mật khẩu<input name="password_confirmation" type="password" autoComplete="new-password" minLength="8" required /></label>}
        {error && !Object.keys(fieldErrors).length && <p className="auth-error" role="alert">{error}</p>}
        <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Đang xử lý…' : registering ? 'Tạo tài khoản' : 'Đăng nhập'}</button>
      </form>
      <div className="auth-divider"><span>hoặc tiếp tục với</span></div>
      <div className="oauth-buttons">
        <a href="/api/v1/auth/oauth/google/redirect">Google</a>
        <a href="/api/v1/auth/oauth/facebook/redirect">Facebook</a>
      </div>
      <p className="auth-switch">{registering ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'} <a href={registering ? '/login' : '/register'}>{registering ? 'Đăng nhập' : 'Đăng ký'}</a></p>
      <a className="auth-back" href="/">← Quay lại cửa hàng</a>
    </section>
  </main>;
}

export function OAuthCallbackPage() {
  const [message, setMessage] = useState('Đang hoàn tất đăng nhập…');

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const token = query.get('token');
    const errorCode = query.get('error');
    window.history.replaceState({}, '', '/oauth/callback');

    if (token) {
      sessionStorage.setItem(TOKEN_KEY, token);
      window.location.replace('/');
      return;
    }

    const messages = {
      provider_not_configured: 'Đăng nhập mạng xã hội chưa được cấu hình ở môi trường này.',
      oauth_cancelled: 'Bạn đã hủy đăng nhập mạng xã hội. Bạn có thể thử lại bất cứ lúc nào.',
      verified_email_required: 'Nhà cung cấp không trả về email hợp lệ cho tài khoản này.',
      account_link_required: 'Email này đã có tài khoản. Hãy đăng nhập bằng mật khẩu; liên kết tài khoản mạng xã hội hiện chưa được hỗ trợ.',
      oauth_failed: 'Đăng nhập mạng xã hội chưa hoàn tất. Bạn có thể thử lại.',
    };
    setMessage(messages[errorCode] || 'Không nhận được phiên đăng nhập. Vui lòng thử lại.');
  }, []);

  return <main className="auth-page"><section className="auth-card"><h1>Đăng nhập</h1><p className="auth-description" role="status">{message}</p><a className="auth-submit auth-link-button" href="/login">Quay lại đăng nhập</a></section></main>;
}

export function AuthStatus() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (!token) return;

    apiRequest('/api/v1/auth/me')
      .then(async response => {
        if (!response.ok) throw new Error('expired');
        const payload = await response.json();
        setUser(payload.user);
      })
      .catch(() => { sessionStorage.removeItem(TOKEN_KEY); setUser(null); });
  }, []);

  async function logout() {
    const token = sessionStorage.getItem(TOKEN_KEY);
    try {
      if (token) await apiRequest('/api/v1/auth/logout', { method: 'POST' });
    } finally {
      sessionStorage.removeItem(TOKEN_KEY);
      window.location.assign('/');
    }
  }

  if (!user) return <div className="auth-status"><span>Đăng nhập để tiếp tục mua sắm</span><a href="/login">Đăng nhập</a></div>;
  return <div className="auth-status" role="status"><span>Xin chào, <strong>{user.name}</strong> · {user.role === 'admin' ? 'Quản trị viên' : 'Thành viên'}</span><button onClick={logout}>Đăng xuất</button></div>;
}
