import { useState } from 'react';
import { formatMoney, getItemsTotal } from './mockData.js';

function PageHeading({ eyebrow, title, description, children }) {
  return (
    <div className="task05-heading">
      <div>
        <span className="task05-eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children && <div className="task05-heading-actions">{children}</div>}
    </div>
  );
}

function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <section className="task05-empty" aria-live="polite">
      <span className="task05-empty-icon" aria-hidden="true">◇</span>
      <h2>{title}</h2>
      <p>{description}</p>
      <button className="task05-button task05-button-primary" onClick={onAction}>
        {actionLabel}
      </button>
    </section>
  );
}

function ProductPlaceholder({ item }) {
  return (
    <div className="task05-product-placeholder" role="img" aria-label={`Ảnh minh họa ${item.name}`}>
      <span>{item.category || 'Sản phẩm'}</span>
    </div>
  );
}

function QuantityStepper({ item, onChange }) {
  return (
    <div className="task05-quantity" aria-label={`Số lượng ${item.name}`}>
      <button
        type="button"
        aria-label={`Giảm số lượng ${item.name}`}
        disabled={item.quantity <= 1}
        onClick={() => onChange(item.quantity - 1)}
      >
        −
      </button>
      <output>{item.quantity}</output>
      <button
        type="button"
        aria-label={`Tăng số lượng ${item.name}`}
        disabled={item.quantity >= item.availableQuantity}
        onClick={() => onChange(item.quantity + 1)}
      >
        +
      </button>
    </div>
  );
}

function ItemRows({ items, editable = false, onChangeQuantity, onRemove }) {
  return (
    <div className="task05-item-list">
      {items.map(item => (
        <article className="task05-item" key={item.id || item.productId}>
          <ProductPlaceholder item={item} />
          <div className="task05-item-main">
            <div className="task05-item-heading">
              <div>
                <span className="task05-item-category">{item.category || 'Sản phẩm'}</span>
                <h3>{item.name}</h3>
              </div>
              {editable && (
                <button
                  type="button"
                  className="task05-remove"
                  aria-label={`Xóa ${item.name} khỏi giỏ hàng`}
                  onClick={() => onRemove(item.id)}
                >
                  Xóa
                </button>
              )}
            </div>
            <p className="task05-item-price">{formatMoney(item.unitPrice)} <span>/ sản phẩm</span></p>
            <div className="task05-item-footer">
              {editable
                ? <QuantityStepper item={item} onChange={quantity => onChangeQuantity(item.id, quantity)} />
                : <span className="task05-readonly-quantity">Số lượng: {item.quantity}</span>}
              <strong>{formatMoney(item.unitPrice * item.quantity)}</strong>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function TotalSummary({ items, actionLabel, onAction, actionDisabled = false, actionType = 'button', note }) {
  const total = getItemsTotal(items);

  return (
    <aside className="task05-summary">
      <h2>Tóm tắt đơn hàng</h2>
      <div className="task05-summary-row">
        <span>Tạm tính</span>
        <strong>{formatMoney(total)}</strong>
      </div>
      <div className="task05-summary-row task05-summary-total">
        <span>Tổng cộng</span>
        <strong>{formatMoney(total)}</strong>
      </div>
      <p className="task05-summary-note">{note || 'Phí giao hàng chưa được tính trong bản xem trước.'}</p>
      {actionLabel && (
        <button
          type={actionType}
          className="task05-button task05-button-primary task05-summary-action"
          disabled={actionDisabled}
          onClick={onAction}
        >
          {actionLabel}
        </button>
      )}
    </aside>
  );
}

function OrderStatusBadge({ status }) {
  const labels = {
    pending: 'Chờ thanh toán',
    pending_payment: 'Chờ thanh toán',
    paid: 'Đã thanh toán',
    cancelled: 'Đã hủy',
    failed: 'Thanh toán thất bại',
  };

  return <span className="task05-status-badge">{labels[status] || status || 'Chờ thanh toán'}</span>;
}

function OrderItems({ items }) {
  return <ItemRows items={items} />;
}

export function CartPage({ items, onChangeQuantity, onRemove, onNavigate }) {
  return (
    <main className="container task05-page">
      <PageHeading
        eyebrow="TASK 05"
        title="Giỏ hàng"
        description="Kiểm tra sản phẩm và số lượng trước khi tiếp tục."
      >
        <button className="task05-button task05-button-quiet" onClick={() => onNavigate('/orders')}>
          Lịch sử đơn hàng
        </button>
      </PageHeading>

      {items.length === 0 ? (
        <EmptyState
          title="Giỏ hàng đang trống"
          description="Các sản phẩm bạn thêm sẽ xuất hiện tại đây."
          actionLabel="Tiếp tục xem cửa hàng"
          onAction={() => onNavigate('/')}
        />
      ) : (
        <div className="task05-layout">
          <section aria-label="Sản phẩm trong giỏ hàng">
            <ItemRows
              items={items}
              editable
              onChangeQuantity={onChangeQuantity}
              onRemove={onRemove}
            />
          </section>
          <TotalSummary
            items={items}
            actionLabel="Tiếp tục xác nhận"
            actionDisabled={items.length === 0}
            onAction={() => onNavigate('/checkout')}
          />
        </div>
      )}
    </main>
  );
}

export function CheckoutPage({ items, onNavigate, onConfirm, submitting = false }) {
  const [shippingName, setShippingName] = useState('');
  const [shippingPhone, setShippingPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [note, setNote] = useState('');

  const handleSubmit = event => {
    event.preventDefault();
    onConfirm({
      shipping_name: shippingName.trim(),
      shipping_phone: shippingPhone.trim(),
      shipping_address: shippingAddress.trim(),
      note: note.trim() || null,
    });
  };

  return (
    <main className="container task05-page">
      <PageHeading
        eyebrow="TASK 05"
        title="Xác nhận đặt hàng"
        description="Nhập thông tin nhận hàng và rà soát giỏ hàng trước khi tạo đơn."
      />
      {items.length === 0 ? (
        <EmptyState
          title="Chưa có sản phẩm để xác nhận"
          description="Giỏ hàng trống hoặc đơn hàng đã được tạo."
          actionLabel="Quay lại giỏ hàng"
          onAction={() => onNavigate('/cart')}
        />
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="task05-layout">
            <section className="task05-card" aria-label="Thông tin giao hàng và sản phẩm">
              <h2 className="task05-section-title">Thông tin giao hàng</h2>
              <div className="task05-form-fields" style={{ display: 'grid', gap: '12px', marginBottom: '20px' }}>
                <label>
                  Họ và tên người nhận
                  <input required value={shippingName} onChange={e => setShippingName(e.target.value)} placeholder="Nguyễn Văn A" />
                </label>
                <label>
                  Số điện thoại
                  <input required value={shippingPhone} onChange={e => setShippingPhone(e.target.value)} placeholder="0901234567" />
                </label>
                <label>
                  Địa chỉ giao hàng
                  <input required value={shippingAddress} onChange={e => setShippingAddress(e.target.value)} placeholder="123 Lê Lợi, Quận 1, TP.HCM" />
                </label>
                <label>
                  Ghi chú (tùy chọn)
                  <input value={note} onChange={e => setNote(e.target.value)} placeholder="Giao giờ hành chính" />
                </label>
              </div>
              <h2 className="task05-section-title">Sản phẩm</h2>
              <OrderItems items={items} />
              <button type="button" className="task05-button task05-button-quiet" onClick={() => onNavigate('/cart')}>
                Quay lại giỏ hàng
              </button>
            </section>
            <TotalSummary
              items={items}
              actionType="submit"
              actionLabel={submitting ? 'Đang tạo đơn...' : 'Xác nhận tạo đơn'}
              actionDisabled={submitting}
              note="Tổng tiền được tính lại 100% ở máy chủ. Bước thanh toán Stripe sẽ do gói 06 xử lý."
            />
          </div>
        </form>
      )}
    </main>
  );
}

export function OrderHistoryPage({ orders, onOpenOrder, onNavigate }) {
  return (
    <main className="container task05-page">
      <PageHeading
        eyebrow="TASK 05"
        title="Lịch sử đơn hàng"
        description="Đơn hàng được tải từ tài khoản của bạn."
      >
        <button className="task05-button task05-button-quiet" onClick={() => onNavigate('/cart')}>
          Mở giỏ hàng
        </button>
      </PageHeading>
      {orders.length === 0 ? (
        <EmptyState
          title="Chưa có đơn hàng"
          description="Đơn hàng sẽ hiển thị tại đây sau khi được tạo."
          actionLabel="Quay lại cửa hàng"
          onAction={() => onNavigate('/')}
        />
      ) : (
        <div className="task05-order-list">
          {orders.map(order => (
            <article className="task05-order-card" key={order.id}>
              <div className="task05-order-card-top">
                <div>
                  <span className="task05-item-category">MÃ ĐƠN</span>
                  <h2>{order.code || order.id}</h2>
                  <time dateTime={order.createdAt}>
                    {order.createdAt ? new Date(order.createdAt).toLocaleString('vi-VN') : '—'}
                  </time>
                </div>
                <OrderStatusBadge status={order.status} />
              </div>
              <div className="task05-order-card-bottom">
                <span>{order.items.length} sản phẩm</span>
                <strong>{formatMoney(order.total ?? getItemsTotal(order.items))}</strong>
                <button
                  className="task05-button task05-button-outline"
                  onClick={() => onOpenOrder(order.id)}
                >
                  Xem chi tiết
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export function OrderDetailPage({ order, onNavigate, onCheckout, checkoutLoading = false }) {
  if (!order) {
    return (
      <main className="container task05-page">
        <EmptyState
          title="Đang tải hoặc không tìm thấy đơn hàng"
          description="Đơn hàng chỉ hiển thị khi thuộc tài khoản đang đăng nhập."
          actionLabel="Về lịch sử đơn hàng"
          onAction={() => onNavigate('/orders')}
        />
      </main>
    );
  }

  const total = order.totalAmount ?? order.total ?? getItemsTotal(order.items);
  const statusLabels = {
    pending: ['Chờ thanh toán', 'Đơn hàng đã tạo và đang chờ thanh toán.'],
    paid: ['Đã thanh toán', 'Máy chủ đã xác nhận thanh toán thành công.'],
    cancelled: ['Đã hủy', 'Phiên thanh toán đã kết thúc hoặc hết hạn.'],
    failed: ['Thanh toán thất bại', 'Thanh toán chưa hoàn tất.'],
  };
  const [statusTitle, statusDescription] = statusLabels[order.status] || [order.status, 'Trạng thái đơn hàng hiện tại.'];

  return (
    <main className="container task05-page">
      <PageHeading
        eyebrow="CHI TIẾT ĐƠN HÀNG"
        title={order.code || order.id}
        description={order.createdAt ? `Ngày tạo: ${new Date(order.createdAt).toLocaleString('vi-VN')}` : ''}
      >
        <button className="task05-button task05-button-quiet" onClick={() => onNavigate('/orders')}>
          Lịch sử đơn hàng
        </button>
      </PageHeading>
      <section className="task05-order-status-panel">
        <div>
          <span className="task05-item-category">TRẠNG THÁI ĐƠN</span>
          <h2>{statusTitle}</h2>
          <p>{statusDescription}</p>
        </div>
        <OrderStatusBadge status={order.status} />
      </section>
      {order.status === 'pending' && (
        <p className="task05-checkout-note">
          <button
            type="button"
            className="task05-button task05-button-primary"
            disabled={checkoutLoading}
            onClick={() => onCheckout(order.id)}
          >
            {checkoutLoading ? 'Đang mở thanh toán...' : 'Thanh toán bằng Stripe test'}
          </button>
        </p>
      )}
      <section className="task05-card task05-detail-card">
        <h2 className="task05-section-title">Sản phẩm trong đơn</h2>
        <OrderItems items={order.items} />
        <div className="task05-detail-total">
          <span>Tổng cộng</span>
          <strong>{formatMoney(total)}</strong>
        </div>
      </section>
    </main>
  );
}
