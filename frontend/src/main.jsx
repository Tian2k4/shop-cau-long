import { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { mockCategories, mockProducts } from './data/mockProducts.js';
import './styles.css';
import './task05/styles.css';
import './task06/styles.css';
import './auth.css';
import './auth-status.css';
import { AuthPage, AuthStatus, OAuthCallbackPage } from './AuthPage.jsx';
import { TOKEN_KEY, apiRequest } from './apiClient.js';
import {
  CartPage,
  CheckoutPage,
  OrderDetailPage,
  OrderHistoryPage,
} from './task05/Task05Pages.jsx';
import { PaymentResultPage } from './task06/PaymentResultPage.jsx';

const artworkByCategory = {
  'vot-cau-long': 'racket',
  'giay-cau-long': 'shoe',
  'ong-cau-long': 'shuttle',
  'cuoc-dan-vot': 'string',
  'phu-kien': 'bag',
};
const colorByCategory = {
  'vot-cau-long': '#116457',
  'giay-cau-long': '#bc7046',
  'ong-cau-long': '#b99b58',
  'cuoc-dan-vot': '#628a96',
  'phu-kien': '#466b73',
};
const specLabels = {
  weight: 'Trọng lượng',
  balance: 'Điểm cân bằng',
  stiffness: 'Độ cứng',
  max_string_tension: 'Mức căng tối đa',
  upper: 'Thân giày',
  sole: 'Đế giày',
  fit: 'Phom giày',
  quantity: 'Số lượng',
  material: 'Chất liệu',
  level: 'Cấp độ',
  diameter: 'Đường kính',
  gauge: 'Đặc tính',
  capacity: 'Sức chứa',
  size: 'Kích thước',
  length: 'Chiều dài',
};
function toStorefrontProduct(product) {
  const category = product.category && typeof product.category === 'object'
    ? product.category : product.preview ? mockCategories.find(item => item.id === product.category_id) : null;
  const categorySlug = category?.slug || '';
  const hasDiscount = Number.isFinite(product.discount_price)
    && product.discount_price > 0
    && product.discount_price < product.price;

  return {
    ...product,
    databaseId: !product.preview && Number.isInteger(Number(product.id)) ? Number(product.id) : null,
    id: product.slug || String(product.id),
    category: category?.name || 'Sản phẩm',
    price: hasDiscount ? product.discount_price : product.price,
    old: hasDiscount ? product.price : null,
    color: colorByCategory[categorySlug] || '#116457',
    art: artworkByCategory[categorySlug] || 'bag',
    tag: hasDiscount ? 'GIẢM GIÁ' : product.stock > 0 ? 'HÀNG MỚI' : null,
    specs: Object.entries(product.specs || {}).map(([key, value]) => `${specLabels[key] || key}: ${value}`),
  };
}
const previewProducts = mockProducts.map(product => toStorefrontProduct({ ...product, preview: true }));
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
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => setImageFailed(false), [product.thumbnail_url]);

  const color = product.color;
  const imageUrl = product.thumbnail_url && !imageFailed ? product.thumbnail_url : null;
  let drawing;
  if (product.art === 'racket') drawing = <g transform="rotate(-29 170 155)"><ellipse cx="170" cy="108" rx="49" ry="75" fill="white" stroke={color} strokeWidth="9" /><ellipse cx="170" cy="108" rx="40" ry="66" fill="#f8fbfb" stroke={color} strokeWidth="2" />{[-28, -14, 0, 14, 28].map(x => <line key={x} x1={170 + x} x2={170 + x} y1="45" y2="171" stroke="#b8d0cf" strokeWidth="2" />)}{[72, 90, 108, 126, 144].map(y => <line key={y} x1="130" x2="210" y1={y} y2={y} stroke="#b8d0cf" strokeWidth="2" />)}<path d="M170 184v75" stroke={color} strokeWidth="11" /><path d="M170 246v51" stroke="#263c49" strokeWidth="16" strokeLinecap="round" /><path d="M162 262h16m-16 13h16m-16 13h16" stroke="#8db5ac" strokeWidth="2" /></g>;
  else if (product.art === 'shoe') drawing = <g transform="rotate(-8 170 180)"><path d="M68 200c32-7 47-38 61-70 17 9 33 25 43 42 18 25 42 28 77 33 18 3 24 17 23 31H70c-14-8-16-23-2-36Z" fill="white" stroke={color} strokeWidth="8" /><path d="M72 224h200" stroke="#344a52" strokeWidth="9" /><path d="m122 156 45 20m-59-5 49 19m-61-3 49 18" stroke={color} strokeWidth="5" /><path d="M202 203h54" stroke={color} strokeWidth="6" /></g>;
  else if (product.art === 'shuttle') drawing = <g transform="rotate(-25 170 165)"><path d="m137 167-60-100 85 49 9 68" fill="white" stroke={color} strokeWidth="5" /><path d="m149 169 17-112 34 91-33 37" fill="white" stroke={color} strokeWidth="5" /><path d="m166 170 57-90-10 103-45 12" fill="white" stroke={color} strokeWidth="5" /><path d="m141 175 28 17 10 29-18 17-30-25z" fill="#f8e6c1" stroke={color} strokeWidth="5" /></g>;
  else if (product.art === 'bag') drawing = <g><rect x="95" y="100" width="150" height="170" rx="20" fill="white" stroke={color} strokeWidth="8" /><path d="M130 104V83c0-23 79-23 79 0v21" fill="none" stroke={color} strokeWidth="8" /><rect x="111" y="182" width="118" height="65" rx="12" fill="#e7f0ef" stroke={color} strokeWidth="5" /><path d="M160 112v142" stroke="#bed4d1" strokeWidth="4" /></g>;
  else drawing = <g><circle cx="170" cy="165" r="95" fill="white" stroke={color} strokeWidth="10" /><circle cx="170" cy="165" r="65" fill="none" stroke="#c2d5d5" strokeWidth="4" /><circle cx="170" cy="165" r="35" fill="none" stroke="#c2d5d5" strokeWidth="4" /><path d="M75 165h190M170 70v190" stroke={color} strokeWidth="3" /></g>;
  return <div className={`product-art${large ? ' product-art-large' : ''}`} style={{ '--art-color': color }}>{imageUrl ? <img className="product-photo" src={imageUrl} alt={`Hình sản phẩm ${product.name}`} onError={() => setImageFailed(true)} /> : <svg viewBox="0 0 340 340" role="img" aria-label={`Hình minh họa ${product.name}`}><circle cx="170" cy="170" r="137" fill="none" stroke={color} strokeOpacity=".15" /><circle cx="170" cy="170" r="116" fill="none" stroke={color} strokeOpacity=".15" />{drawing}</svg>}</div>;
}

function Header({ home, search, setSearch, notice, openCart, openAuth }) {
  return <><div className="top-strip"><div className="container strip-inner"><span>SHOP CẦU LÔNG · NHÓM 6767</span><span>Giao diện sản phẩm minh họa</span></div></div><header className="site-header"><div className="container header-inner"><button className="brand" onClick={home} aria-label="Về trang cửa hàng"><span className="brand-mark">S<span>✦</span></span><span className="brand-text">SMASH<small>ĐỒ CẦU LÔNG</small></span></button><nav className="header-nav" aria-label="Điều hướng chính"><button onClick={home}>Cửa hàng</button><button onClick={() => notice('Danh mục sẽ được kết nối ở task tiếp theo.')}>Danh mục</button><button onClick={() => notice('Trang giới thiệu đang được chuẩn bị.')}>Về chúng tôi</button></nav><label className="header-search"><Icon name="search" size={19} /><input aria-label="Tìm sản phẩm" placeholder="Tìm vợt, giày, phụ kiện..." value={search} onChange={e => setSearch(e.target.value)} /></label><div className="header-actions"><AuthStatus /><button aria-label="Tài khoản" onClick={openAuth}><Icon name="user" /></button><button aria-label="Giỏ hàng" onClick={openCart}><Icon name="bag" /></button></div></div></header></>;
}

function ProductCard({ product, open, notice: addToCart }) {
  const isOutOfStock = product.stock === 0;
  const isDiscounted = product.old !== null;

  return <article className="product-card"><button className="product-image-button" onClick={() => open(product)} aria-label={`Xem chi tiết ${product.name}`}><ProductArt product={product} /><span className="product-badges">{isDiscounted && <span className="product-badge product-badge-sale">Khuyến mãi</span>}{isOutOfStock && <span className="product-badge product-badge-out-of-stock">Hết hàng</span>}</span></button><div className="product-body"><span className="product-category">{product.category}</span><button className="product-title" onClick={() => open(product)}>{product.name}</button><div className="card-prices"><strong>{money(product.price)}</strong>{product.old && <del>{money(product.old)}</del>}</div><p className={`stock ${product.stock ? '' : 'out-of-stock'}`}>{product.stock ? `Còn ${product.stock} sản phẩm` : 'Hết hàng'}</p><button className="card-add" disabled={!product.stock} onClick={() => addToCart(product)}><Icon name="bag" size={18} />{product.stock ? 'Thêm vào giỏ' : 'Hết hàng'}</button></div></article>;
}

function Storefront({ open, notice, search, setSearch, products }) {
  const categories = ['Tất cả', ...new Set(products.map(product => product.category))];
  const [category, setCategory] = useState('Tất cả');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState('featured');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const visible = useMemo(() => { const q = search.trim().toLocaleLowerCase('vi-VN'); const found = products.filter(p => (!q || `${p.name} ${p.category}`.toLocaleLowerCase('vi-VN').includes(q)) && (category === 'Tất cả' || p.category === category) && (!minPrice || p.price >= Number(minPrice) * 1000) && (!maxPrice || p.price <= Number(maxPrice) * 1000) && (!inStock || p.stock > 0)); if (sort === 'low') found.sort((a, b) => a.price - b.price); if (sort === 'high') found.sort((a, b) => b.price - a.price); return found; }, [products, search, category, minPrice, maxPrice, inStock, sort]);
  const reset = () => { setCategory('Tất cả'); setMinPrice(''); setMaxPrice(''); setInStock(false); setSearch(''); setSort('featured'); };
  return <><div className="hero"><div className="container hero-inner"><div className="hero-copy"><span className="eyebrow">DÀNH CHO NGƯỜI YÊU CẦU LÔNG</span><h1>Chọn đúng dụng cụ.<br /><em>Chơi theo cách của bạn.</em></h1><p>Khám phá các sản phẩm và dụng cụ cầu lông tại cửa hàng.</p><a href="#products" className="hero-cta">Khám phá sản phẩm <Icon name="arrow" size={18} /></a></div><div className="hero-visual" aria-hidden="true">{products[0] && <ProductArt product={products[0]} large />}<span className="hero-stamp">SMASH<br />YOUR<br />GAME</span></div></div></div><main id="products" className="container store-main"><div className="section-intro"><div><span className="eyebrow">BỘ SƯU TẬP</span><h2>Khám phá sản phẩm</h2><p>Vợt, giày và phụ kiện cho từng trận đấu của bạn.</p></div><span className="demo-pill">CỬA HÀNG</span></div><div className="store-layout"><aside className={`filters ${filtersOpen ? 'filters-open' : ''}`} aria-label="Bộ lọc sản phẩm"><button className="mobile-filter-toggle" onClick={() => setFiltersOpen(!filtersOpen)} aria-expanded={filtersOpen}><Icon name="filter" /> Bộ lọc <span>{filtersOpen ? '−' : '+'}</span></button><div className="filter-content"><div className="filter-heading"><h3>Bộ lọc</h3><button onClick={reset}>Xóa lọc</button></div><fieldset><legend>Danh mục</legend><div className="category-options">{categories.map(item => <label key={item} className="radio-row"><input type="radio" name="category" checked={category === item} onChange={() => setCategory(item)} /><span>{item}</span></label>)}</div></fieldset><fieldset><legend>Khoảng giá (nghìn đồng)</legend><div className="price-fields"><label>Từ<input type="number" min="0" inputMode="numeric" placeholder="0" value={minPrice} onChange={e => setMinPrice(e.target.value)} /></label><span>—</span><label>Đến<input type="number" min="0" inputMode="numeric" placeholder="3.000" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} /></label></div></fieldset><fieldset><legend>Tình trạng</legend><label className="check-row"><input type="checkbox" checked={inStock} onChange={e => setInStock(e.target.checked)} /> Chỉ xem sản phẩm còn hàng</label></fieldset><button className="filter-apply" onClick={() => setFiltersOpen(false)}>Xem {visible.length} sản phẩm</button></div></aside><section className="results" aria-label="Danh sách sản phẩm"><div className="results-toolbar"><span><strong>{visible.length}</strong> sản phẩm</span><label>Sắp xếp<select value={sort} onChange={e => setSort(e.target.value)}><option value="featured">Nổi bật</option><option value="low">Giá thấp đến cao</option><option value="high">Giá cao đến thấp</option></select></label></div>{visible.length ? <div className="product-grid">{visible.map(product => <ProductCard key={product.id} product={product} open={open} notice={notice} />)}</div> : <div className="empty-state"><Icon name="search" size={34} /><h3>Chưa tìm thấy sản phẩm phù hợp</h3><p>Thử đổi từ khóa hoặc xóa bộ lọc để xem thêm sản phẩm.</p><button onClick={reset}>Xóa bộ lọc</button></div>}</section></div></main></>;
}

function ProductDetail({ product, home, notice: addToCart }) {
  const [quantity, setQuantity] = useState(1);
  useEffect(() => setQuantity(1), [product.id]);
  return <main className="container detail-main"><nav className="breadcrumbs" aria-label="Đường dẫn trang"><button onClick={home}>Trang chủ</button><span>/</span><button onClick={home}>{product.category}</button><span>/</span><span>{product.name}</span></nav><div className="detail-layout"><div className="detail-gallery"><ProductArt product={product} large /><div className="detail-thumbs"><div className="detail-thumb"><ProductArt product={product} /></div><span>Hình minh họa sản phẩm</span></div></div><div className="detail-info"><span className="eyebrow">{product.category.toUpperCase()}</span><h1>{product.name}</h1><p className="detail-subtitle">Thông tin sản phẩm cửa hàng</p><div className="detail-price"><strong>{money(product.price)}</strong>{product.old && <del>{money(product.old)}</del>}</div><p className={`detail-stock ${product.stock ? '' : 'out-of-stock'}`}><Icon name="check" size={18} />{product.stock ? `Còn ${product.stock} sản phẩm` : 'Hết hàng'}</p><p className="detail-description">Xem giá và số lượng còn hàng trước khi đặt mua.</p><div className="detail-buy"><label>Số lượng</label><div className="detail-buy-row"><div className="quantity"><button aria-label="Giảm số lượng" disabled={!product.stock || quantity <= 1} onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button><output aria-label="Số lượng">{quantity}</output><button aria-label="Tăng số lượng" disabled={!product.stock || quantity >= product.stock} onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}>+</button></div><button className="detail-add" disabled={!product.stock} onClick={() => addToCart(product, quantity)}><Icon name="bag" />{product.stock ? 'Thêm vào giỏ' : 'Hết hàng'}</button></div></div><div className="detail-note">Giá và tồn kho được kiểm tra lại khi tạo đơn.</div></div></div><div className="detail-bottom"><h2>Thông tin sản phẩm</h2><p>Thông số do cửa hàng cung cấp.</p><h3>Thông số</h3><ul>{product.specs.map(spec => <li key={spec}>{spec}</li>)}</ul><button className="back-link" onClick={home}><Icon name="back" size={18} /> Quay lại danh sách</button></div></main>;
}

function StatusPage() {
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState('checking');
  useEffect(() => { let active = true; const controller = new AbortController(); const timer = setTimeout(() => controller.abort('timeout'), 12000); fetch('/api/health', { signal: controller.signal, headers: { Accept: 'application/json' } }).then(async response => { const data = await response.json(); if (active) setStatus(response.ok && data.database === 'connected' ? 'ready' : 'unavailable'); }).catch(() => { if (active) setStatus(controller.signal.reason === 'timeout' ? 'timedOut' : 'offline'); }).finally(() => clearTimeout(timer)); return () => { active = false; clearTimeout(timer); controller.abort(); }; }, [attempt]);
  return <main className="container status-page"><a href="/">← Cửa hàng</a><h1>Kết nối hệ thống</h1><p role="status">{status === 'checking' ? 'Đang kiểm tra kết nối…' : status === 'ready' ? 'Laravel đã kết nối cơ sở dữ liệu.' : status === 'unavailable' ? 'Đã vào Laravel, nhưng cơ sở dữ liệu chưa phản hồi.' : status === 'timedOut' ? 'Hệ thống phản hồi quá chậm. Thử lại sau.' : 'Chưa kết nối được API Laravel.'}</p><button className="hero-cta" disabled={status === 'checking'} onClick={() => { setStatus('checking'); setAttempt(value => value + 1); }}>Kiểm tra lại</button></main>;
}

function AdminPage() {
  const emptyForm = { id: null, category_id: '', name: '', slug: '', price: '', discount_price: '', stock: '', thumbnail_url: '', weight: '', balance: '', stiffness: '', max_string_tension: '', is_active: true };
  const [token, setToken] = useState('');
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [categoryForm, setCategoryForm] = useState({ id: null, name: '', slug: '', supports_stringing: false });
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});

  const headers = () => ({ 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${token}` });

  const load = async () => {
    setMessage('');
    setErrors({});
    try {
      const [categoryResponse, productResponse] = await Promise.all([
        fetch('/api/v1/categories', { headers: { Accept: 'application/json' } }),
        token ? fetch('/api/v1/admin/products', { headers: headers() }) : Promise.resolve(null),
      ]);
      if (!categoryResponse.ok) throw new Error('Không tải được danh mục.');
      setCategories((await categoryResponse.json()).data);
      if (productResponse) {
        if (!productResponse.ok) {
          const data = await productResponse.json();
          throw new Error(data.message || 'Bạn không có quyền truy cập khu vực quản trị.');
        }
        setProducts((await productResponse.json()).data);
      }
    } catch (error) {
      setMessage(error.message);
    }
  };

  useEffect(() => { load(); }, []);

  const submit = async event => {
    event.preventDefault();
    setMessage('');
    setErrors({});
    const payload = {
      category_id: Number(form.category_id),
      name: form.name,
      slug: form.slug,
      price: Number(form.price),
      discount_price: form.discount_price === '' ? null : Number(form.discount_price),
      stock: Number(form.stock),
      thumbnail_url: form.thumbnail_url || null,
      specs: { weight: form.weight, balance: form.balance, stiffness: form.stiffness, max_string_tension: form.max_string_tension },
      is_active: form.is_active,
    };
    const method = form.id ? 'PATCH' : 'POST';
    const url = form.id ? `/api/v1/admin/products/${form.id}` : '/api/v1/admin/products';
    try {
      const response = await fetch(url, { method, headers: headers(), body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) {
        setErrors(data.errors || {});
        throw new Error(data.message || 'Lưu sản phẩm thất bại.');
      }
      setMessage(data.message);
      setForm(emptyForm);
      await load();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const edit = product => setForm({
    id: product.id,
    category_id: String(product.category_id),
    name: product.name,
    slug: product.slug,
    price: String(product.price),
    discount_price: product.discount_price == null ? '' : String(product.discount_price),
    stock: String(product.stock),
    thumbnail_url: product.thumbnail_url || '',
    weight: product.specs?.weight || '',
    balance: product.specs?.balance || '',
    stiffness: product.specs?.stiffness || '',
    max_string_tension: product.specs?.max_string_tension || '',
    is_active: product.is_active,
  });

  const remove = async product => {
    if (!window.confirm(`Xóa sản phẩm "${product.name}"?`)) return;
    try {
      const response = await fetch(`/api/v1/admin/products/${product.id}`, { method: 'DELETE', headers: headers() });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Xóa sản phẩm thất bại.');
      setMessage(data.message);
      await load();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const fieldError = name => errors[name]?.[0];

  const submitCategory = async event => {
    event.preventDefault();
    setMessage('');
    setErrors({});
    const method = categoryForm.id ? 'PATCH' : 'POST';
    const url = categoryForm.id ? `/api/v1/admin/categories/${categoryForm.id}` : '/api/v1/admin/categories';
    try {
      const response = await fetch(url, { method, headers: headers(), body: JSON.stringify(categoryForm) });
      const data = await response.json();
      if (!response.ok) {
        setErrors(data.errors || {});
        throw new Error(data.message || 'Lưu danh mục thất bại.');
      }
      setMessage(data.message);
      setCategoryForm({ id: null, name: '', slug: '', supports_stringing: false });
      await load();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const removeCategory = async category => {
    if (!window.confirm(`Xóa danh mục "${category.name}"?`)) return;
    try {
      const response = await fetch(`/api/v1/admin/categories/${category.id}`, { method: 'DELETE', headers: headers() });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Xóa danh mục thất bại.');
      setMessage(data.message);
      await load();
    } catch (error) {
      setMessage(error.message);
    }
  };

  return <main className="container admin-main">
    <div className="admin-heading"><div><span className="eyebrow">GÓI 03 · QUẢN TRỊ SẢN PHẨM</span><h1>Quản lý danh mục và sản phẩm</h1></div><a className="back-link" href="/">← Về cửa hàng</a></div>
    <section className="admin-token"><label>Bearer token Admin<input type="password" value={token} onChange={event => setToken(event.target.value)} placeholder="Dán token từ gói 02" /></label><button onClick={load}>Kết nối API</button></section>
    {message && <div className={`admin-message ${Object.keys(errors).length ? 'admin-message-error' : ''}`} role="alert">{message}</div>}
    <div className="admin-layout">
      <div className="admin-left">
      <form className="admin-form" onSubmit={submit}>
        <h2>{form.id ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm'}</h2>
        <label>Danh mục<select value={form.category_id} onChange={event => setForm({ ...form, category_id: event.target.value })}><option value="">Chọn danh mục</option>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select>{fieldError('category_id') && <span className="field-error">{fieldError('category_id')}</span>}</label>
        <div className="admin-form-grid"><label>Tên sản phẩm<input value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} />{fieldError('name') && <span className="field-error">{fieldError('name')}</span>}</label><label>Slug<input value={form.slug} onChange={event => setForm({ ...form, slug: event.target.value })} />{fieldError('slug') && <span className="field-error">{fieldError('slug')}</span>}</label></div>
        <div className="admin-form-grid"><label>Giá (VND)<input type="number" min="0" value={form.price} onChange={event => setForm({ ...form, price: event.target.value })} />{fieldError('price') && <span className="field-error">{fieldError('price')}</span>}</label><label>Giá khuyến mãi<input type="number" min="0" value={form.discount_price} onChange={event => setForm({ ...form, discount_price: event.target.value })} />{fieldError('discount_price') && <span className="field-error">{fieldError('discount_price')}</span>}</label></div>
        <div className="admin-form-grid"><label>Tồn kho<input type="number" min="0" value={form.stock} onChange={event => setForm({ ...form, stock: event.target.value })} />{fieldError('stock') && <span className="field-error">{fieldError('stock')}</span>}</label><label>Ảnh URL<input type="url" value={form.thumbnail_url} onChange={event => setForm({ ...form, thumbnail_url: event.target.value })} />{fieldError('thumbnail_url') && <span className="field-error">{fieldError('thumbnail_url')}</span>}</label></div>
        <div className="admin-form-grid"><label>Trọng lượng<input value={form.weight} onChange={event => setForm({ ...form, weight: event.target.value })} placeholder="3U / 4U / 5U" /></label><label>Điểm cân bằng<input value={form.balance} onChange={event => setForm({ ...form, balance: event.target.value })} /></label></div>
        <div className="admin-form-grid"><label>Độ cứng<input value={form.stiffness} onChange={event => setForm({ ...form, stiffness: event.target.value })} /></label><label>Mức căng tối đa<input value={form.max_string_tension} onChange={event => setForm({ ...form, max_string_tension: event.target.value })} /></label></div>
        <label className="admin-check"><input type="checkbox" checked={form.is_active} onChange={event => setForm({ ...form, is_active: event.target.checked })} /> Đang bán</label>
        <div className="admin-form-actions"><button type="submit">{form.id ? 'Lưu thay đổi' : 'Thêm sản phẩm'}</button>{form.id && <button type="button" className="admin-secondary" onClick={() => setForm(emptyForm)}>Hủy</button>}</div>
      </form>
      <form className="admin-category-form" onSubmit={submitCategory}>
        <h2>{categoryForm.id ? 'Cập nhật danh mục' : 'Thêm danh mục'}</h2>
        <label>Tên danh mục<input value={categoryForm.name} onChange={event => setCategoryForm({ ...categoryForm, name: event.target.value })} /></label>
        <label>Slug<input value={categoryForm.slug} onChange={event => setCategoryForm({ ...categoryForm, slug: event.target.value })} /></label>
        <label className="admin-check"><input type="checkbox" checked={categoryForm.supports_stringing} onChange={event => setCategoryForm({ ...categoryForm, supports_stringing: event.target.checked })} /> Hỗ trợ đan cước</label>
        <div className="admin-form-actions"><button type="submit">{categoryForm.id ? 'Lưu danh mục' : 'Thêm danh mục'}</button>{categoryForm.id && <button type="button" className="admin-secondary" onClick={() => setCategoryForm({ id: null, name: '', slug: '', supports_stringing: false })}>Hủy</button>}</div>
      </form>
      {categories.length > 0 && <div className="admin-category-list"><h2>Danh mục</h2>{categories.map(category => <div key={category.id}><span>{category.name}</span><button onClick={() => setCategoryForm({ id: category.id, name: category.name, slug: category.slug, supports_stringing: category.supports_stringing })}>Sửa</button><button className="admin-delete" onClick={() => removeCategory(category)}>Xóa</button></div>)}</div>}
      </div>
      <section className="admin-table-wrap"><h2>Danh sách sản phẩm</h2>{products.length ? <div className="admin-table"><table><thead><tr><th>Tên</th><th>Danh mục</th><th>Giá</th><th>Tồn</th><th>Trạng thái</th><th></th></tr></thead><tbody>{products.map(product => <tr key={product.id}><td>{product.name}</td><td>{product.category?.name}</td><td>{new Intl.NumberFormat('vi-VN').format(product.discount_price || product.price)} ₫</td><td>{product.stock}</td><td>{product.is_active ? 'Đang bán' : 'Ẩn'}</td><td><button onClick={() => edit(product)}>Sửa</button><button className="admin-delete" onClick={() => remove(product)}>Xóa</button></td></tr>)}</tbody></table></div> : <p className="admin-empty">Nhập token Admin và kết nối để tải sản phẩm.</p>}</section>
    </div>
  </main>;
}

function App() {
  const [selected, setSelected] = useState(() => new URLSearchParams(location.search).get('product'));
  const [route, setRoute] = useState(() => location.pathname);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');
  const [products, setProducts] = useState([]);
  const [catalogState, setCatalogState] = useState("loading");
  const [catalogAttempt, setCatalogAttempt] = useState(0);
  const [cartItems, setCartItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [startingCheckout, setStartingCheckout] = useState(false);

  const mapCartItems = apiItems => (apiItems || []).map(item => ({
    id: item.id,
    productId: item.product_id,
    name: item.name,
    category: item.category || 'Sản phẩm',
    unitPrice: item.unit_price,
    quantity: item.quantity,
    availableQuantity: item.available_quantity ?? item.quantity,
  }));

  const mapOrder = order => ({
    id: String(order.id),
    code: order.order_code,
    status: order.status,
    totalAmount: order.total_amount,
    createdAt: order.created_at || '',
    shippingName: order.shipping_name,
    shippingPhone: order.shipping_phone,
    shippingAddress: order.shipping_address,
    items: (order.items || []).map(item => ({
      id: item.id,
      name: item.product_name,
      unitPrice: item.unit_price,
      quantity: item.quantity,
    })),
  });

  useEffect(() => {
    let active = true;
    const syncAccountData = () => {
      const token = sessionStorage.getItem(TOKEN_KEY);
      if (!token) {
        if (active) {
          setCartItems([]);
          setOrders([]);
        }
        return;
      }
      Promise.all([
        apiRequest('/api/cart').then(r => (r.ok ? r.json() : null)),
        apiRequest('/api/orders').then(r => (r.ok ? r.json() : null)),
      ])
        .then(([cartData, ordersData]) => {
          if (!active) return;
          if (cartData?.items) setCartItems(mapCartItems(cartData.items));
          if (ordersData?.orders) setOrders(ordersData.orders.map(mapOrder));
        })
        .catch(() => {});
    };

    syncAccountData();
    window.addEventListener('shop:auth-expired', syncAccountData);
    window.addEventListener('storage', syncAccountData);
    return () => {
      active = false;
      window.removeEventListener('shop:auth-expired', syncAccountData);
      window.removeEventListener('storage', syncAccountData);
    };
  }, [route]);
  useEffect(() => { const pop = () => { setRoute(location.pathname); setSelected(new URLSearchParams(location.search).get('product')); }; window.addEventListener('popstate', pop); return () => window.removeEventListener('popstate', pop); }, []);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''), 3800); return () => clearTimeout(timer); }, [toast]);
  useEffect(() => {
    const controller = new AbortController();
    setCatalogState('loading');
    async function loadCatalog() {
      try {
        const all = [];
        let page = 1;
        let lastPage = 1;
        do {
          const response = await fetch(`/api/v1/products?per_page=100&page=${page}`, {
            headers: { Accept: 'application/json' }, signal: controller.signal,
          });
          if (!response.ok) throw new Error('Không tải được sản phẩm.');
          const data = await response.json();
          if (!Array.isArray(data.data)) throw new Error('Dữ liệu sản phẩm không hợp lệ.');
          all.push(...data.data);
          lastPage = Number(data.last_page) || 1;
          page += 1;
        } while (page <= lastPage);
        if (!controller.signal.aborted) {
          setProducts(all.map(toStorefrontProduct));
          setCatalogState('ready');
        }
      } catch {
        if (!controller.signal.aborted) setCatalogState('error');
      }
    }
    loadCatalog();
    return () => controller.abort();
  }, [catalogAttempt]);
  if (route === '/login') return <AuthPage mode="login" />;
  if (route === '/register') return <AuthPage mode="register" />;
  if (route === '/oauth/callback') return <OAuthCallbackPage />;
  if (route === '/admin') return <><Header home={() => { location.href = '/'; }} search="" setSearch={() => {}} notice={setToast} openCart={() => { location.href = '/cart'; }} openAuth={() => { location.href = '/login'; }} /><AdminPage /><footer className="site-footer"><div className="container footer-inner"><div><strong>SMASH</strong><span>Đồ cầu lông cho cuộc chơi của bạn.</span></div><p>Quản trị · Nhóm 6767</p></div></footer></>;
  if (route === '/status') return <StatusPage />;
  const showingPreview = catalogState !== 'ready' || products.length === 0;
  const displayedProducts = showingPreview ? previewProducts : products;
  const product = displayedProducts.find(item => item.id === selected);
  const navigate = path => { history.pushState({}, '', path); setRoute(window.location.pathname); setSelected(null); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const home = () => navigate('/');
  const open = item => { history.pushState({}, '', `/?product=${encodeURIComponent(item.id)}`); setRoute('/'); setSelected(item.id); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const updateSearch = value => { setSearch(value); if (selected) home(); };
  const addToCart = async (item, quantity = 1) => {
    if (item.preview) {
      setToast('Đây là sản phẩm minh họa. Hãy thêm sản phẩm thật trong trang Admin.');
      return;
    }
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (token) {
      if (!item.databaseId) {
        setToast('Sản phẩm này chưa được tải từ dữ liệu cửa hàng. Vui lòng tải lại trang.');
        return;
      }
      try {
        const response = await apiRequest('/api/cart/items', {
          method: 'POST',
          body: { product_id: item.databaseId, quantity },
        });
        const data = await response.json();
        if (!response.ok) {
          setToast(data.message || 'Không thể thêm sản phẩm vào giỏ hàng.');
          return;
        }
        setCartItems(mapCartItems(data.items));
        setToast(`Đã thêm ${quantity} ${item.name} vào giỏ hàng.`);
      } catch {
        setToast('Không thể kết nối máy chủ giỏ hàng.');
      }
      return;
    }

    const returnPath = `/?product=${encodeURIComponent(item.id)}`;
    navigate(`/login?next=${encodeURIComponent(returnPath)}`);
  };
  const updateQuantity = async (id, quantity) => {
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (token) {
      try {
        const response = await apiRequest(`/api/cart/items/${id}`, {
          method: 'PATCH',
          body: { quantity },
        });
        const data = await response.json();
        if (!response.ok) {
          setToast(data.message || 'Không thể cập nhật số lượng.');
          return;
        }
        setCartItems(mapCartItems(data.items));
      } catch {
        setToast('Không thể cập nhật giỏ hàng.');
      }
      return;
    }
    setCartItems(items => items.map(item => (
      item.id === id
        ? { ...item, quantity: Math.min(item.availableQuantity, Math.max(1, quantity)) }
        : item
    )));
  };
  const removeCartItem = async id => {
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (token) {
      try {
        const response = await apiRequest(`/api/cart/items/${id}`, { method: 'DELETE' });
        const data = await response.json();
        if (response.ok) setCartItems(mapCartItems(data.items));
      } catch {
        setToast('Không thể xóa sản phẩm khỏi giỏ.');
      }
      return;
    }
    setCartItems(items => items.filter(item => item.id !== id));
  };
  const confirmOrder = async shippingInfo => {
    if (cartItems.length === 0) return;
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (token) {
      setSubmittingOrder(true);
      try {
        const response = await apiRequest('/api/orders', {
          method: 'POST',
          body: shippingInfo,
        });
        const data = await response.json();
        if (!response.ok) {
          setToast(data.message || 'Không thể tạo đơn hàng.');
          return;
        }
        const created = mapOrder(data.order);
        setOrders(current => [created, ...current]);
        setCartItems([]);
        setToast(`Đã tạo đơn ${created.code} (chờ thanh toán).`);
        navigate(`/orders/${encodeURIComponent(created.id)}`);
      } catch {
        setToast('Lỗi kết nối khi tạo đơn hàng.');
      } finally {
        setSubmittingOrder(false);
      }
      return;
    }

    setToast('Bạn cần đăng nhập để tạo đơn hàng thật.');
    navigate(`/login?next=${encodeURIComponent('/checkout')}`);
  };
  const startCheckout = async orderId => {
    if (!sessionStorage.getItem(TOKEN_KEY)) {
      navigate(`/login?next=${encodeURIComponent(`/orders/${orderId}`)}`);
      return;
    }

    setStartingCheckout(true);
    try {
      const response = await apiRequest(`/api/v1/orders/${encodeURIComponent(orderId)}/checkout-session`, {
        method: 'POST',
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.checkout_url) {
        setToast(data.message || 'Không thể khởi tạo thanh toán Stripe test.');
        return;
      }
      window.location.assign(data.checkout_url);
    } catch {
      setToast('Không thể kết nối máy chủ thanh toán. Đơn hàng vẫn được lưu trong lịch sử.');
    } finally {
      setStartingCheckout(false);
    }
  };
  const orderDetailMatch = route.match(/^\/orders\/([^/]+)$/);
  let task05Page = null;
  if (route === '/payment/result') {
    task05Page = <PaymentResultPage />;
  } else if (route === '/cart') {
    task05Page = <CartPage items={cartItems} onChangeQuantity={updateQuantity} onRemove={removeCartItem} onNavigate={navigate} />;
  } else if (route === '/checkout') {
    task05Page = <CheckoutPage items={cartItems} onNavigate={navigate} onConfirm={confirmOrder} submitting={submittingOrder} />;
  } else if (route === '/orders') {
    task05Page = <OrderHistoryPage orders={orders} onOpenOrder={id => navigate(`/orders/${encodeURIComponent(id)}`)} onNavigate={navigate} />;
  } else if (orderDetailMatch) {
    const order = orders.find(item => item.id === orderDetailMatch[1]);
    task05Page = <OrderDetailPage order={order} onNavigate={navigate} onCheckout={startCheckout} checkoutLoading={startingCheckout} />;
  }
  return (
    <>
      <Header home={home} search={search} setSearch={updateSearch} notice={setToast} openCart={() => navigate('/cart')} openAuth={() => navigate('/login')} />
      {!task05Page && showingPreview && <div className="container" role="status" style={{ paddingTop: 16, paddingBottom: 8 }}>
        {catalogState === 'error' ? 'Không kết nối được API. Đang hiển thị sản phẩm minh họa.'
          : catalogState === 'loading' ? 'Đang tải API. Tạm hiển thị sản phẩm minh họa.'
            : 'Cửa hàng chưa có sản phẩm trong cơ sở dữ liệu. Đang hiển thị sản phẩm minh họa.'}
        {' '}<button onClick={() => setCatalogAttempt(value => value + 1)}>Tải lại</button>
      </div>}
      {task05Page || (product
        ? <ProductDetail product={product} home={home} notice={addToCart} />
        : <Storefront open={open} notice={addToCart} search={search} setSearch={setSearch} products={displayedProducts} />)}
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
