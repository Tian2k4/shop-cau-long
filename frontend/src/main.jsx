import { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import './task05/styles.css';
import {
  CartPage,
  CheckoutPage,
  OrderDetailPage,
  OrderHistoryPage,
} from './task05/Task05Pages.jsx';
import {
  addDemoCartItem,
  createDemoCart,
  createDemoOrder,
  createDemoOrders,
} from './task05/mockData.js';

const products = [
  { id: 'aero-88', name: 'Vợt cầu lông Aero 88', category: 'Vợt cầu lông', price: 1890000, old: 2290000, stock: 12, color: '#116457', art: 'racket', tag: 'BÁN CHẠY', specs: ['Trọng lượng 4U', 'Cân bằng', 'Độ cứng trung bình'] },
  { id: 'court-pro', name: 'Giày Court Pro', category: 'Giày cầu lông', price: 1450000, stock: 8, color: '#bc7046', art: 'shoe', tag: 'HÀNG MỚI', specs: ['Đế cao su', 'Thoáng khí', 'Bám sân tốt'] },
  { id: 'drive-70', name: 'Vợt Drive 70', category: 'Vợt cầu lông', price: 2650000, stock: 5, color: '#356c9a', art: 'racket', specs: ['Trọng lượng 3U', 'Hơi nặng đầu', 'Khung cân bằng'] },
  { id: 'feather-12', name: 'Ống cầu Feather 12', category: 'Ống cầu lông', price: 329000, old: 390000, stock: 24, color: '#b99b58', art: 'shuttle', tag: 'GIẢM GIÁ', specs: ['12 quả', 'Lông vũ', 'Dùng tập luyện'] },
  { id: 'blade-lite', name: 'Vợt Blade Lite', category: 'Vợt cầu lông', price: 1390000, stock: 0, color: '#866d9a', art: 'racket', specs: ['Trọng lượng 5U', 'Nhẹ đầu', 'Dễ làm quen'] },
  { id: 'sportline', name: 'Túi vợt Sportline', category: 'Phụ kiện', price: 690000, old: 790000, stock: 14, color: '#466b73', art: 'bag', tag: 'GIẢM GIÁ', specs: ['Hai ngăn chính', 'Dây đeo điều chỉnh', 'Vải tổng hợp'] },
  { id: 'flex-court', name: 'Giày Flex Court', category: 'Giày cầu lông', price: 1190000, stock: 7, color: '#aa8954', art: 'shoe', specs: ['Đế cao su', 'Sử dụng trong nhà', 'Êm chân'] },
  { id: 'control-66', name: 'Cước Control 66', category: 'Phụ kiện', price: 180000, stock: 32, color: '#628a96', art: 'string', specs: ['Đường kính 0,66 mm', 'Sợi tổng hợp', 'Dùng đan vợt'] },
];
const categories = ['Tất cả', 'Vợt cầu lông', 'Giày cầu lông', 'Ống cầu lông', 'Phụ kiện'];
const money = value => `${new Intl.NumberFormat('vi-VN').format(value)} ₫`;

function Icon({ name, size = 20 }) {
  const shapes = {
    search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></>,
    bag: <><path d="M4 8h16l-1.3 13H5.3L4 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
    user: <><circle cx="12" cy="8" r="3.2" /><path d="M5.5 20a6.5 6.5 0 0 1 13 0" /></>,
    arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
    back: <path d="M20 12H4m6-6-6 6 6 6" />,
    filter: <><path d="M3 6h18M6 12h12m-9 6h6" /><circle cx="8" cy="6" r="1" fill="currentColor" /><circle cx="16" cy="12" r="1" fill="currentColor" /></>,
    check: <path d="m4 12 5 5L20 6" />,
    close: <path d="M5 5 19 19M19 5 5 19" />,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shapes[name]}</svg>;
}

function ProductArt({ product, large = false }) {
  const color = product.color;
  let drawing;
  if (product.art === 'racket') drawing = <g transform="rotate(-29 170 155)"><ellipse cx="170" cy="108" rx="49" ry="75" fill="white" stroke={color} strokeWidth="9" /><ellipse cx="170" cy="108" rx="40" ry="66" fill="#f8fbfb" stroke={color} strokeWidth="2" />{[-28, -14, 0, 14, 28].map(x => <line key={x} x1={170 + x} x2={170 + x} y1="45" y2="171" stroke="#b8d0cf" strokeWidth="2" />)}{[72, 90, 108, 126, 144].map(y => <line key={y} x1="130" x2="210" y1={y} y2={y} stroke="#b8d0cf" strokeWidth="2" />)}<path d="M170 184v75" stroke={color} strokeWidth="11" /><path d="M170 246v51" stroke="#263c49" strokeWidth="16" strokeLinecap="round" /><path d="M162 262h16m-16 13h16m-16 13h16" stroke="#8db5ac" strokeWidth="2" /></g>;
  else if (product.art === 'shoe') drawing = <g transform="rotate(-8 170 180)"><path d="M68 200c32-7 47-38 61-70 17 9 33 25 43 42 18 25 42 28 77 33 18 3 24 17 23 31H70c-14-8-16-23-2-36Z" fill="white" stroke={color} strokeWidth="8" /><path d="M72 224h200" stroke="#344a52" strokeWidth="9" /><path d="m122 156 45 20m-59-5 49 19m-61-3 49 18" stroke={color} strokeWidth="5" /><path d="M202 203h54" stroke={color} strokeWidth="6" /></g>;
  else if (product.art === 'shuttle') drawing = <g transform="rotate(-25 170 165)"><path d="m137 167-60-100 85 49 9 68" fill="white" stroke={color} strokeWidth="5" /><path d="m149 169 17-112 34 91-33 37" fill="white" stroke={color} strokeWidth="5" /><path d="m166 170 57-90-10 103-45 12" fill="white" stroke={color} strokeWidth="5" /><path d="m141 175 28 17 10 29-18 17-30-25z" fill="#f8e6c1" stroke={color} strokeWidth="5" /></g>;
  else if (product.art === 'bag') drawing = <g><rect x="95" y="100" width="150" height="170" rx="20" fill="white" stroke={color} strokeWidth="8" /><path d="M130 104V83c0-23 79-23 79 0v21" fill="none" stroke={color} strokeWidth="8" /><rect x="111" y="182" width="118" height="65" rx="12" fill="#e7f0ef" stroke={color} strokeWidth="5" /><path d="M160 112v142" stroke="#bed4d1" strokeWidth="4" /></g>;
  else drawing = <g><circle cx="170" cy="165" r="95" fill="white" stroke={color} strokeWidth="10" /><circle cx="170" cy="165" r="65" fill="none" stroke="#c2d5d5" strokeWidth="4" /><circle cx="170" cy="165" r="35" fill="none" stroke="#c2d5d5" strokeWidth="4" /><path d="M75 165h190M170 70v190" stroke={color} strokeWidth="3" /></g>;
  return <div className={`product-art${large ? ' product-art-large' : ''}`} style={{ '--art-color': color }}><svg viewBox="0 0 340 340" role="img" aria-label={`Hình minh họa ${product.name}`}><circle cx="170" cy="170" r="137" fill="none" stroke={color} strokeOpacity=".15" /><circle cx="170" cy="170" r="116" fill="none" stroke={color} strokeOpacity=".15" />{drawing}</svg></div>;
}

function Header({ home, search, setSearch, notice, openCart }) {
  return <><div className="top-strip"><div className="container strip-inner"><span>SHOP CẦU LÔNG · NHÓM 6767</span><span>Giao diện sản phẩm minh họa</span></div></div><header className="site-header"><div className="container header-inner"><button className="brand" onClick={home} aria-label="Về trang cửa hàng"><span className="brand-mark">S<span>✦</span></span><span className="brand-text">SMASH<small>ĐỒ CẦU LÔNG</small></span></button><nav className="header-nav" aria-label="Điều hướng chính"><button onClick={home}>Cửa hàng</button><button onClick={() => notice('Danh mục sẽ được kết nối ở task tiếp theo.')}>Danh mục</button><button onClick={() => notice('Trang giới thiệu đang được chuẩn bị.')}>Về chúng tôi</button></nav><label className="header-search"><Icon name="search" size={19} /><input aria-label="Tìm sản phẩm" placeholder="Tìm vợt, giày, phụ kiện..." value={search} onChange={e => setSearch(e.target.value)} /></label><div className="header-actions"><button aria-label="Tài khoản" onClick={() => notice('Đăng nhập sẽ được kết nối ở gói 02.')}><Icon name="user" /></button><button aria-label="Giỏ hàng" onClick={openCart}><Icon name="bag" /></button></div></div></header></>;
}

function ProductCard({ product, open, notice: addToCart }) {
  return <article className="product-card"><button className="product-image-button" onClick={() => open(product)} aria-label={`Xem chi tiết ${product.name}`}><ProductArt product={product} />{product.tag && <span className="product-badge">{product.tag}</span>}</button><div className="product-body"><span className="product-category">{product.category}</span><button className="product-title" onClick={() => open(product)}>{product.name}</button><div className="card-prices"><strong>{money(product.price)}</strong>{product.old && <del>{money(product.old)}</del>}</div><p className={`stock ${product.stock ? '' : 'out-of-stock'}`}>{product.stock ? `Còn ${product.stock} sản phẩm` : 'Hết hàng'}</p><button className="card-add" disabled={!product.stock} onClick={() => addToCart(product)}><Icon name="bag" size={18} />{product.stock ? 'Thêm vào giỏ' : 'Hết hàng'}</button></div></article>;
}

function Storefront({ open, notice, search, setSearch }) {
  const [category, setCategory] = useState('Tất cả');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState('featured');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const visible = useMemo(() => { const q = search.trim().toLocaleLowerCase('vi-VN'); const found = products.filter(p => (!q || `${p.name} ${p.category}`.toLocaleLowerCase('vi-VN').includes(q)) && (category === 'Tất cả' || p.category === category) && (!minPrice || p.price >= Number(minPrice) * 1000) && (!maxPrice || p.price <= Number(maxPrice) * 1000) && (!inStock || p.stock > 0)); if (sort === 'low') found.sort((a, b) => a.price - b.price); if (sort === 'high') found.sort((a, b) => b.price - a.price); return found; }, [search, category, minPrice, maxPrice, inStock, sort]);
  const reset = () => { setCategory('Tất cả'); setMinPrice(''); setMaxPrice(''); setInStock(false); setSearch(''); setSort('featured'); };
  return <><div className="hero"><div className="container hero-inner"><div className="hero-copy"><span className="eyebrow">DÀNH CHO NGƯỜI YÊU CẦU LÔNG</span><h1>Chọn đúng dụng cụ.<br /><em>Chơi theo cách của bạn.</em></h1><p>Khám phá giao diện cửa hàng với các sản phẩm minh họa. Danh mục thật sẽ được kết nối từ hệ thống quản lý sản phẩm.</p><a href="#products" className="hero-cta">Khám phá sản phẩm <Icon name="arrow" size={18} /></a></div><div className="hero-visual" aria-hidden="true"><ProductArt product={products[0]} large /><span className="hero-stamp">SMASH<br />YOUR<br />GAME</span></div></div></div><main id="products" className="container store-main"><div className="section-intro"><div><span className="eyebrow">BỘ SƯU TẬP</span><h2>Khám phá sản phẩm</h2><p>Vợt, giày và phụ kiện cho từng trận đấu của bạn.</p></div><span className="demo-pill">DỮ LIỆU MINH HỌA</span></div><div className="store-layout"><aside className={`filters ${filtersOpen ? 'filters-open' : ''}`} aria-label="Bộ lọc sản phẩm"><button className="mobile-filter-toggle" onClick={() => setFiltersOpen(!filtersOpen)} aria-expanded={filtersOpen}><Icon name="filter" /> Bộ lọc <span>{filtersOpen ? '−' : '+'}</span></button><div className="filter-content"><div className="filter-heading"><h3>Bộ lọc</h3><button onClick={reset}>Xóa lọc</button></div><fieldset><legend>Danh mục</legend><div className="category-options">{categories.map(item => <label key={item} className="radio-row"><input type="radio" name="category" checked={category === item} onChange={() => setCategory(item)} /><span>{item}</span></label>)}</div></fieldset><fieldset><legend>Khoảng giá (nghìn đồng)</legend><div className="price-fields"><label>Từ<input type="number" min="0" inputMode="numeric" placeholder="0" value={minPrice} onChange={e => setMinPrice(e.target.value)} /></label><span>—</span><label>Đến<input type="number" min="0" inputMode="numeric" placeholder="3.000" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} /></label></div></fieldset><fieldset><legend>Tình trạng</legend><label className="check-row"><input type="checkbox" checked={inStock} onChange={e => setInStock(e.target.checked)} /> Chỉ xem sản phẩm còn hàng</label></fieldset><button className="filter-apply" onClick={() => setFiltersOpen(false)}>Xem {visible.length} sản phẩm</button></div></aside><section className="results" aria-label="Danh sách sản phẩm"><div className="results-toolbar"><span><strong>{visible.length}</strong> sản phẩm</span><label>Sắp xếp<select value={sort} onChange={e => setSort(e.target.value)}><option value="featured">Nổi bật</option><option value="low">Giá thấp đến cao</option><option value="high">Giá cao đến thấp</option></select></label></div>{visible.length ? <div className="product-grid">{visible.map(product => <ProductCard key={product.id} product={product} open={open} notice={notice} />)}</div> : <div className="empty-state"><Icon name="search" size={34} /><h3>Chưa tìm thấy sản phẩm phù hợp</h3><p>Thử đổi từ khóa hoặc xóa bộ lọc để xem thêm sản phẩm.</p><button onClick={reset}>Xóa bộ lọc</button></div>}</section></div></main></>;
}

function ProductDetail({ product, home, notice: addToCart }) {
  const [quantity, setQuantity] = useState(1);
  useEffect(() => setQuantity(1), [product.id]);
  return <main className="container detail-main"><nav className="breadcrumbs" aria-label="Đường dẫn trang"><button onClick={home}>Trang chủ</button><span>/</span><button onClick={home}>{product.category}</button><span>/</span><span>{product.name}</span></nav><div className="detail-layout"><div className="detail-gallery"><ProductArt product={product} large /><div className="detail-thumbs"><div className="detail-thumb"><ProductArt product={product} /></div><span>Hình minh họa sản phẩm</span></div></div><div className="detail-info"><span className="eyebrow">{product.category.toUpperCase()}</span><h1>{product.name}</h1><p className="detail-subtitle">Sản phẩm minh họa cho giao diện cửa hàng</p><div className="detail-price"><strong>{money(product.price)}</strong>{product.old && <del>{money(product.old)}</del>}</div><p className={`detail-stock ${product.stock ? '' : 'out-of-stock'}`}><Icon name="check" size={18} />{product.stock ? `Còn ${product.stock} sản phẩm` : 'Hết hàng'}</p><p className="detail-description">Mẫu bố cục chi tiết sản phẩm. Thông tin thật sẽ được lấy từ API sản phẩm khi nhóm tích hợp.</p><div className="detail-buy"><label>Số lượng</label><div className="detail-buy-row"><div className="quantity"><button aria-label="Giảm số lượng" disabled={!product.stock || quantity <= 1} onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button><output aria-label="Số lượng">{quantity}</output><button aria-label="Tăng số lượng" disabled={!product.stock || quantity >= product.stock} onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}>+</button></div><button className="detail-add" disabled={!product.stock} onClick={() => addToCart(product, quantity)}><Icon name="bag" />{product.stock ? 'Thêm vào giỏ' : 'Hết hàng'}</button></div></div><div className="detail-note">Thông tin và giá trên trang này chỉ để duyệt giao diện.</div></div></div><div className="detail-bottom"><h2>Thông tin sản phẩm</h2><p>Phần mô tả và thông số sẽ được nối với dữ liệu thật khi hoàn thành API.</p><h3>Thông số tham khảo</h3><ul>{product.specs.map(spec => <li key={spec}>{spec}</li>)}</ul><button className="back-link" onClick={home}><Icon name="back" size={18} /> Quay lại danh sách</button></div></main>;
}

function StatusPage() {
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState('checking');
  useEffect(() => { let active = true; const controller = new AbortController(); const timer = setTimeout(() => controller.abort('timeout'), 12000); fetch('/api/health', { signal: controller.signal, headers: { Accept: 'application/json' } }).then(async response => { const data = await response.json(); if (active) setStatus(response.ok && data.database === 'connected' ? 'ready' : 'unavailable'); }).catch(() => { if (active) setStatus(controller.signal.reason === 'timeout' ? 'timedOut' : 'offline'); }).finally(() => clearTimeout(timer)); return () => { active = false; clearTimeout(timer); controller.abort(); }; }, [attempt]);
  return <main className="container status-page"><a href="/">← Cửa hàng</a><h1>Kết nối hệ thống</h1><p role="status">{status === 'checking' ? 'Đang kiểm tra kết nối…' : status === 'ready' ? 'Laravel đã kết nối cơ sở dữ liệu.' : status === 'unavailable' ? 'Đã vào Laravel, nhưng cơ sở dữ liệu chưa phản hồi.' : status === 'timedOut' ? 'Hệ thống phản hồi quá chậm. Thử lại sau.' : 'Chưa kết nối được API Laravel.'}</p><button className="hero-cta" disabled={status === 'checking'} onClick={() => { setStatus('checking'); setAttempt(value => value + 1); }}>Kiểm tra lại</button></main>;
}

function App() {
  const [selected, setSelected] = useState(() => new URLSearchParams(location.search).get('product'));
  const [route, setRoute] = useState(() => location.pathname);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');
  const [cartItems, setCartItems] = useState(createDemoCart);
  const [orders, setOrders] = useState(createDemoOrders);
  useEffect(() => { const pop = () => { setRoute(location.pathname); setSelected(new URLSearchParams(location.search).get('product')); }; window.addEventListener('popstate', pop); return () => window.removeEventListener('popstate', pop); }, []);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''), 3800); return () => clearTimeout(timer); }, [toast]);
  if (route === '/status') return <StatusPage />;
  const product = products.find(item => item.id === selected);
  const navigate = path => { history.pushState({}, '', path); setRoute(path); setSelected(null); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const home = () => navigate('/');
  const open = item => { history.pushState({}, '', `/?product=${encodeURIComponent(item.id)}`); setRoute('/'); setSelected(item.id); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const updateSearch = value => { setSearch(value); if (selected) home(); };
  const addToCart = (item, quantity = 1) => {
    const updatedItems = addDemoCartItem(cartItems, item, quantity);
    if (updatedItems === cartItems) {
      setToast(item.stock > 0
        ? `Giỏ hàng demo đã đạt tồn kho của ${item.name}.`
        : `${item.name} hiện đã hết hàng demo.`);
      return;
    }

    const existing = cartItems.find(cartItem => cartItem.productId === item.id);
    const updated = updatedItems.find(cartItem => cartItem.productId === item.id);
    const addedQuantity = updated.quantity - (existing?.quantity || 0);
    setCartItems(updatedItems);
    setToast(`Đã thêm ${addedQuantity} ${item.name} vào giỏ hàng demo.`);
  };
  const updateQuantity = (id, quantity) => setCartItems(items => items.map(item => (
    item.id === id
      ? { ...item, quantity: Math.min(item.availableQuantity, Math.max(1, quantity)) }
      : item
  )));
  const removeCartItem = id => setCartItems(items => items.filter(item => item.id !== id));
  const confirmDemoOrder = () => {
    if (cartItems.length === 0) return;
    const order = createDemoOrder(cartItems);
    setOrders(current => [order, ...current]);
    setCartItems([]);
    setToast('Đơn demo chỉ được lưu trong bộ nhớ trình duyệt; chưa gửi đến Backend.');
    navigate(`/orders/${encodeURIComponent(order.id)}`);
  };
  const orderDetailMatch = route.match(/^\/orders\/([^/]+)$/);
  let task05Page = null;
  if (route === '/cart') {
    task05Page = <CartPage items={cartItems} onChangeQuantity={updateQuantity} onRemove={removeCartItem} onNavigate={navigate} />;
  } else if (route === '/checkout') {
    task05Page = <CheckoutPage items={cartItems} onNavigate={navigate} onConfirm={confirmDemoOrder} />;
  } else if (route === '/orders') {
    task05Page = <OrderHistoryPage orders={orders} onOpenOrder={id => navigate(`/orders/${encodeURIComponent(id)}`)} onNavigate={navigate} />;
  } else if (orderDetailMatch) {
    const order = orders.find(item => item.id === orderDetailMatch[1]);
    task05Page = <OrderDetailPage order={order} onNavigate={navigate} />;
  }
  return (
    <>
      <Header home={home} search={search} setSearch={updateSearch} notice={setToast} openCart={() => navigate('/cart')} />
      {task05Page || (product
        ? <ProductDetail product={product} home={home} notice={addToCart} />
        : <Storefront open={open} notice={addToCart} search={search} setSearch={setSearch} />)}
      <footer className="site-footer">
        <div className="container footer-inner">
          <div><strong>SMASH</strong><span>Đồ cầu lông cho cuộc chơi của bạn.</span></div>
          <p>Giao diện demo · Nhóm 6767</p>
          <a href="/status">Kiểm tra hệ thống</a>
        </div>
      </footer>
      {toast && (
        <div className="toast" role="status">
          <span>{toast}</span>
          <button onClick={() => setToast('')} aria-label="Đóng thông báo"><Icon name="close" size={18} /></button>
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
