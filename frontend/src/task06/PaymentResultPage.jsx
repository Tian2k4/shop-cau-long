import { useEffect, useState } from 'react';
import { apiRequest, TOKEN_KEY } from '../apiClient.js';

const statusCopy = {
  paid: { title: 'Thanh toán thành công', detail: 'Stripe đã xác nhận thanh toán cho đơn hàng này.' },
  failed: { title: 'Thanh toán thất bại', detail: 'Phiên thanh toán đã thất bại. Hãy xem trạng thái đơn hoặc liên hệ cửa hàng.' },
  cancelled: { title: 'Phiên thanh toán đã kết thúc', detail: 'Đơn hàng chưa được xác nhận thanh toán.' },
  expired: { title: 'Phiên thanh toán đã hết hạn', detail: 'Đơn hàng chưa được xác nhận thanh toán.' },
  pending: { title: 'Đang chờ Stripe xác nhận', detail: 'Trạng thái sẽ cập nhật sau khi máy chủ nhận và xác minh webhook.' },
};
const statusLabel = {
  pending: 'Đang chờ xác nhận',
  paid: 'Đã thanh toán',
  succeeded: 'Đã thanh toán',
  failed: 'Thất bại',
  cancelled: 'Đã hủy',
  expired: 'Đã hết hạn',
};

const money = amount => `${new Intl.NumberFormat('vi-VN').format(Number(amount) || 0)} ₫`;

export function PaymentResultPage() {
  const query = new URLSearchParams(window.location.search);
  const orderId = query.get('order_id');
  const sessionId = query.get('session_id');
  const returnedFromCancel = query.get('cancelled') === '1';
  const currentUrl = `${window.location.pathname}${window.location.search}`;
  const loginUrl = `/login?next=${encodeURIComponent(currentUrl)}`;
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    if (!orderId || !/^\d+$/.test(orderId) || !sessionStorage.getItem(TOKEN_KEY)) {
      setLoading(false);
      return undefined;
    }

    let active = true;
    let timer;
    let attempts = 0;
    const statusUrl = `/api/v1/orders/${encodeURIComponent(orderId)}/payment-status${sessionId ? `?session_id=${encodeURIComponent(sessionId)}` : ''}`;

    async function refresh() {
      attempts += 1;
      setLoading(true);
      setError('');
      try {
        const response = await apiRequest(statusUrl, {
          loginRedirect: currentUrl,
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.message || 'Không thể đọc trạng thái thanh toán.');
        if (!active) return;

        setResult(payload);
        const state = payload.order?.status;
        if (state === 'pending' && attempts < 5) {
          timer = window.setTimeout(refresh, 3000);
        }
      } catch (requestError) {
        if (active) setError(requestError.message || 'Không thể kết nối máy chủ.');
      } finally {
        if (active) setLoading(false);
      }
    }

    refresh();
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [orderId, sessionId, refreshCount]);

  if (!orderId || !/^\d+$/.test(orderId)) {
    return <main className="container task06-result"><section className="task06-result-card"><span className="eyebrow">THANH TOÁN</span><h1>Thiếu thông tin đơn hàng</h1><p>Không tìm thấy mã đơn trong liên kết trả về. Hãy mở đơn từ lịch sử đơn hàng.</p><a className="task05-button task05-button-primary" href="/orders">Lịch sử đơn hàng</a></section></main>;
  }

  if (!sessionStorage.getItem(TOKEN_KEY)) {
    return <main className="container task06-result"><section className="task06-result-card"><span className="eyebrow">THANH TOÁN</span><h1>Đăng nhập để xem kết quả</h1><p>Trạng thái thanh toán được tải từ máy chủ sau khi xác minh tài khoản sở hữu đơn hàng.</p><a className="task05-button task05-button-primary" href={loginUrl}>Đăng nhập và quay lại</a></section></main>;
  }

  const order = result?.order;
  const payment = result?.payment;
  const state = order?.status === 'paid' ? 'paid' : payment?.status || order?.status || 'pending';
  const copy = statusCopy[state] || statusCopy.pending;
  const returnedWithoutConfirmation = returnedFromCancel && state === 'pending' && Boolean(order);

  return <main className="container task06-result">
    <section className={`task06-result-card task06-result-${state}`} aria-live="polite">
      <span className="eyebrow">KẾT QUẢ THANH TOÁN</span>
      <h1>{error && !order ? 'Không tải được trạng thái thanh toán'
        : loading && !order ? 'Đang tải trạng thái đơn hàng…'
          : returnedWithoutConfirmation ? 'Bạn đã quay lại từ trang thanh toán' : copy.title}</h1>
      <p>{error || (returnedWithoutConfirmation
        ? 'Đơn hàng vẫn đang chờ máy chủ xác nhận. Bạn có thể mở lại phiên từ chi tiết đơn.'
        : copy.detail)}</p>
      {order && <dl className="task06-result-details">
        <div><dt>Mã đơn</dt><dd>{order.order_code}</dd></div>
        <div><dt>Tổng tiền</dt><dd>{money(order.total_amount)}</dd></div>
        <div><dt>Trạng thái đơn</dt><dd>{statusLabel[order.status] || 'Đang chờ xác nhận'}</dd></div>
        {payment && <div><dt>Lượt thanh toán</dt><dd>{statusLabel[payment.status] || 'Đang chờ xác nhận'}</dd></div>}
      </dl>}
      <div className="task06-result-actions">
        <button className="task05-button task05-button-primary" disabled={loading} onClick={() => setRefreshCount(value => value + 1)}>
          {loading ? 'Đang kiểm tra…' : 'Kiểm tra lại'}
        </button>
        <a className="task05-button task05-button-quiet" href={`/orders/${encodeURIComponent(orderId)}`}>Chi tiết đơn hàng</a>
        <a className="task05-button task05-button-quiet" href="/">Về cửa hàng</a>
      </div>
    </section>
  </main>;
}
