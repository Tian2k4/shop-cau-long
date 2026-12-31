import { mockCategories, mockProducts } from '../data/mockProducts.js';
import Badge from '../components/Badge.jsx';
import Button from '../components/Button.jsx';
import Card from '../components/Card.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import StorefrontLayout from '../components/StorefrontLayout.jsx';

const formatPrice = value => `${new Intl.NumberFormat('vi-VN').format(value)} ₫`;

function ProductListPage() {
  const activeProducts = mockProducts.filter(product => product.is_active);

  if (activeProducts.length === 0) {
    return <main className="shop-container shop-main"><EmptyState title="Chưa có sản phẩm" description="Danh sách sản phẩm sẽ xuất hiện tại đây." /></main>;
  }

  return (
    <main className="shop-container shop-main">
      <div className="shop-page-heading">
        <div>
          <p className="shop-eyebrow">CỬA HÀNG CẦU LÔNG</p>
          <h1>Sản phẩm</h1>
          <p className="shop-lead">Dữ liệu minh họa cho các danh mục cầu lông.</p>
        </div>
        <Badge tone="info">DỮ LIỆU MOCK</Badge>
      </div>
      <Card className="shop-list-panel">
        <p className="shop-list-count">{activeProducts.length} sản phẩm · {mockCategories.length} danh mục</p>
        <ul className="shop-product-links">
          {activeProducts.map(product => {
            const category = mockCategories.find(item => item.id === product.category_id);

            return (
              <li key={product.id}>
                <a href={`/products/${product.id}`}>
                  <span><strong>{product.name}</strong><small>{category?.name ?? 'Danh mục khác'}</small></span>
                  <span className="shop-list-price">{formatPrice(product.discount_price ?? product.price)}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </Card>
    </main>
  );
}

function ProductDetailPage({ product }) {
  if (!product) {
    return (
      <main className="shop-container shop-main">
        <ErrorState
          title="Không tìm thấy sản phẩm"
          description="Mã sản phẩm không có trong dữ liệu minh họa hiện tại."
          action={<Button onClick={() => { location.href = '/products'; }}>Về danh sách sản phẩm</Button>}
        />
      </main>
    );
  }

  const category = mockCategories.find(item => item.id === product.category_id);

  return (
    <main className="shop-container shop-main">
      <p className="shop-breadcrumb"><a href="/products">Sản phẩm</a><span aria-hidden="true">/</span>{category?.name}</p>
      <Card className="shop-detail-panel">
        <p className="shop-eyebrow">{category?.name ?? 'Sản phẩm cầu lông'}</p>
        <h1>{product.name}</h1>
        <p className="shop-detail-price">{formatPrice(product.discount_price ?? product.price)}</p>
        <dl className="shop-spec-list">
          <div><dt>Mã sản phẩm</dt><dd>{product.id}</dd></div>
          <div><dt>Tồn kho</dt><dd>{product.stock}</dd></div>
          {Object.entries(product.specs).map(([key, value]) => (
            <div key={key}><dt>{key}</dt><dd>{Array.isArray(value) ? value.join(', ') : String(value)}</dd></div>
          ))}
        </dl>
        <a className="shop-back-link" href="/products">← Quay lại danh sách</a>
      </Card>
    </main>
  );
}

export default function ProductPages() {
  const pathname = location.pathname;
  const isListRoute = pathname === '/products' || pathname === '/products/';
  const routeId = isListRoute ? null : pathname.slice('/products/'.length);
  const product = routeId === null ? null : mockProducts.find(item => String(item.id) === routeId || item.slug === routeId);

  return (
    <StorefrontLayout>
      {isListRoute ? <ProductListPage /> : <ProductDetailPage product={product} />}
    </StorefrontLayout>
  );
}
