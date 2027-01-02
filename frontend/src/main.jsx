import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { fetchCategories, fetchProduct, fetchProducts } from './storefrontApi.js';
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
import {
  createDemoCart,
  createDemoOrder,
  createDemoOrders,
} from './task05/mockData.js';
import { PaymentResultPage } from './task06/PaymentResultPage.jsx';

function readStorefrontFilters(searchString = location.search) {
  const params = new URLSearchParams(searchString);
  const parsePrice = value => {
    if (value === null || value.trim() === '') return '';
    const number = Number(value);
    return Number.isFinite(number) && number >= 0 ? String(number) : '';
  };
  const category = params.get('category');
  const sort = params.get('sort');
  const page = Number(params.get('page'));

  return {
    search: params.get('q') || '',
    category: category || '',
    minPrice: parsePrice(params.get('min_price')),
    maxPrice: parsePrice(params.get('max_price')),
    inStock: params.get('in_stock') === '1',
    sort: ['featured', 'low', 'high'].includes(sort) ? sort : 'featured',
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}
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
  if (!product || product.id == null || !product.name || !Number.isFinite(Number(product.price))) {
    throw new Error('Dữ liệu sản phẩm từ máy chủ không đúng định dạng.');
  }
  const category = product.category && typeof product.category === 'object' ? product.category : null;
  const categorySlug = category?.slug || product.category_slug || '';
  const categoryName = category?.name || (typeof product.category === 'string' ? product.category : '') || 'Sản phẩm';
  const price = Number(product.price);
  const discountPrice = Number(product.discount_price);
  const hasDiscount = Number.isFinite(discountPrice)
    && discountPrice > 0
    && discountPrice < price;

  return {
    ...product,
    databaseId: Number.isInteger(Number(product.id)) ? Number(product.id) : null,
    id: product.slug || String(product.id),
    category: categoryName,
    categorySlug,
    price: hasDiscount ? discountPrice : price,
    old: hasDiscount ? price : null,
    color: colorByCategory[categorySlug] || '#116457',
    art: artworkByCategory[categorySlug] || 'bag',
    tag: hasDiscount ? 'GIẢM GIÁ' : product.stock > 0 ? 'HÀNG MỚI' : null,
    specs: Object.entries(product.specs || {})
      .filter(([, value]) => value !== null && value !== undefined && value !== '')
      .map(([key, value]) => `${specLabels[key] || key}: ${Array.isArray(value) ? value.join(', ') : typeof value === 'object' ? JSON.stringify(value) : value}`),
  };
}
function selectedProductFromLocation() {
  const routeMatch = location.pathname.match(/^\/products\/([^/]+)\/?$/);
  if (routeMatch) {
    try {
      return decodeURIComponent(routeMatch[1]);
    } catch {
      return routeMatch[1];
    }
  }

  return new URLSearchParams(location.search).get('product');
}
function isStorefrontListRoute(route) {
  return route === '/' || route === '/products' || route === '/products/';
}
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
  useEffect(() => setImageFailed(false), [product?.thumbnail_url]);

  if (!product) return <div className={`product-art${large ? ' product-art-large' : ''}`} aria-hidden="true" />;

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

function Storefront({ open, notice, search, setSearch, products, productsStatus, productsError, retryProducts, categories, categoriesStatus, categoriesError, retryCategories, pagination, onFiltersChange }) {
  const initialFilters = readStorefrontFilters();
  const [category, setCategory] = useState(initialFilters.category);
  const [minPrice, setMinPrice] = useState(initialFilters.minPrice);
  const [maxPrice, setMaxPrice] = useState(initialFilters.maxPrice);
  const [inStock, setInStock] = useState(initialFilters.inStock);
  const [sort, setSort] = useState(initialFilters.sort);
  const [page, setPage] = useState(initialFilters.page);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const previousSearch = useRef(search);

  useEffect(() => {
    if (categoriesStatus !== 'success' || !category) return;
    const match = categories.find(item => item.slug === category || String(item.id) === category || item.name === category);
    const value = match ? (match.slug || String(match.id)) : category;
    if (value !== category) setCategory(value);
  }, [categories, categoriesStatus, category]);

  useEffect(() => {
    if (previousSearch.current !== search) setPage(1);
    previousSearch.current = search;
  }, [search]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search.trim()) params.set('q', search.trim());
    if (category) params.set('category', category);
    if (minPrice !== '') params.set('min_price', minPrice);
    if (maxPrice !== '') params.set('max_price', maxPrice);
    if (inStock) params.set('in_stock', '1');
    if (sort !== 'featured') params.set('sort', sort);
    if (page > 1) params.set('page', String(page));
    const query = params.toString();
    const nextUrl = location.pathname + (query ? '?' + query : '');
    if (location.pathname + location.search !== nextUrl) history.replaceState(history.state, '', nextUrl);
    onFiltersChange({ q: search.trim(), category, min_price: minPrice, max_price: maxPrice, in_stock: inStock, sort, page });
  }, [search, category, minPrice, maxPrice, inStock, sort, page]);

  const reset = () => {
    setCategory(''); setMinPrice(''); setMaxPrice(''); setInStock(false);
    setSearch(''); setSort('featured'); setPage(1);
  };
  const total = pagination.total ?? products.length;
  const currentPage = pagination.currentPage ?? page;
  const lastPage = pagination.lastPage ?? 1;
  const changeFilter = setter => value => { setter(value); setPage(1); };

  return <>
    <div className="hero"><div className="container hero-inner">
      <div className="hero-copy"><span className="eyebrow">D&#192;NH CHO NG&#431;&#7900;I Y&#202;U C&#7846;U L&#212;NG</span><h1>Ch&#7885;n &#273;&#250;ng d&#7909;ng c&#7909;.<br /><em>Ch&#417;i theo c&#225;ch c&#7911;a b&#7841;n.</em></h1><p>Kh&#225;m ph&#225; c&#225;c s&#7843;n ph&#7849;m c&#7847;u l&#244;ng t&#7915; c&#7917;a h&#224;ng.</p><a href="#products" className="hero-cta">Kh&#225;m ph&#225; s&#7843;n ph&#7849;m <Icon name="arrow" size={18} /></a></div>
      <div className="hero-visual" aria-hidden="true">{products[0] && <ProductArt product={products[0]} large />}<span className="hero-stamp">SMASH<br />YOUR<br />GAME</span></div>
    </div></div>
    <main id="products" className="container store-main">
      <div className="section-intro"><div><span className="eyebrow">B&#7896; S&#431;U T&#7852;P</span><h2>Kh&#225;m ph&#225; s&#7843;n ph&#7849;m</h2><p>V&#7907;t, gi&#224;y v&#224; ph&#7909; ki&#7879;n cho t&#7915;ng tr&#7853;n &#273;&#7845;u c&#7911;a b&#7841;n.</p></div><span className="demo-pill">C&#7916;A H&#192;NG C&#7846;U L&#212;NG</span></div>
      <div className="store-layout">
        <aside className={(filtersOpen ? 'filters filters-open' : 'filters')} aria-label="B&#7897; l&#7885;c s&#7843;n ph&#7849;m">
          <button className="mobile-filter-toggle" onClick={() => setFiltersOpen(!filtersOpen)} aria-expanded={filtersOpen}><Icon name="filter" /> B&#7897; l&#7885;c <span>{filtersOpen ? '?' : '+'}</span></button>
          <div className="filter-content"><div className="filter-heading"><h3>B&#7897; l&#7885;c</h3><button onClick={reset}>X&#243;a l&#7885;c</button></div>
            <fieldset><legend>Danh m&#7909;c</legend><div className="category-options">
              <label className="radio-row"><input type="radio" name="category" checked={!category} onChange={() => { setCategory(''); setPage(1); }} /><span>T&#7845;t c&#7843;</span></label>
              {categoriesStatus === 'loading' && <p role="status">&#272;ang t&#7843;i danh m&#7909;c&#8230;</p>}
              {categoriesStatus === 'error' && <div role="alert"><p>{categoriesError}</p><button type="button" onClick={retryCategories}>Th&#7917; t&#7843;i l&#7841;i danh m&#7909;c</button></div>}
              {categories.map(item => { const value = item.slug || String(item.id); return <label key={item.id ?? value} className="radio-row"><input type="radio" name="category" checked={category === value} onChange={() => { setCategory(value); setPage(1); }} /><span>{item.name}</span></label>; })}
            </div></fieldset>
            <fieldset><legend>Kho&#7843;ng gi&#225; (ngh&#236;n &#273;&#7891;ng)</legend><div className="price-fields"><label>T&#7915;<input type="number" min="0" inputMode="numeric" placeholder="0" value={minPrice} onChange={event => changeFilter(setMinPrice)(event.target.value)} /></label><span>-</span><label>&#272;&#7871;n<input type="number" min="0" inputMode="numeric" placeholder="3.000" value={maxPrice} onChange={event => changeFilter(setMaxPrice)(event.target.value)} /></label></div></fieldset>
            <fieldset><legend>T&#236;nh tr&#7841;ng</legend><label className="check-row"><input type="checkbox" checked={inStock} onChange={event => changeFilter(setInStock)(event.target.checked)} /> Ch&#7881; xem s&#7843;n ph&#7849;m c&#242;n h&#224;ng</label></fieldset>
            <button className="filter-apply" onClick={() => setFiltersOpen(false)}>Xem {total} s&#7843;n ph&#7849;m</button>
          </div>
        </aside>
        <section className="results" aria-label="Danh s&#225;ch s&#7843;n ph&#7849;m"><div className="results-toolbar"><span><strong>{total}</strong> s&#7843;n ph&#7849;m</span><label>S&#7855;p x&#7871;p<select value={sort} onChange={event => changeFilter(setSort)(event.target.value)}><option value="featured">N&#7893;i b&#7853;t</option><option value="low">Gi&#225; th&#7845;p &#273;&#7871;n cao</option><option value="high">Gi&#225; cao &#273;&#7871;n th&#7845;p</option></select></label></div>
          {productsStatus === 'loading' ? <div className="empty-state" role="status"><h3>&#272;ang t&#7843;i s&#7843;n ph&#7849;m&#8230;</h3><p>&#272;ang k&#7871;t n&#7889;i d&#7919; li&#7879;u c&#7917;a h&#224;ng.</p></div>
            : productsStatus === 'error' ? <div className="empty-state" role="alert"><h3>Ch&#432;a t&#7843;i &#273;&#432;&#7907;c s&#7843;n ph&#7849;m</h3><p>{productsError}</p><button onClick={retryProducts}>Th&#7917; t&#7843;i l&#7841;i</button></div>
              : products.length ? <div className="product-grid">{products.map(product => <ProductCard key={product.id} product={product} open={open} notice={notice} />)}</div>
                : <div className="empty-state"><Icon name="search" size={34} /><h3>Ch&#432;a t&#236;m th&#7845;y s&#7843;n ph&#7849;m ph&#249; h&#7907;p</h3><p>Th&#7917; &#273;&#7893;i t&#7915; kh&#243;a ho&#7863;c x&#243;a b&#7897; l&#7885;c &#273;&#7875; xem th&#234;m s&#7843;n ph&#7849;m.</p><button onClick={reset}>X&#243;a b&#7897; l&#7885;c</button></div>}
          {productsStatus === 'success' && lastPage > 1 && <nav className="results-pagination" aria-label="Ph&#226;n trang s&#7843;n ph&#7849;m"><button disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>Trang tr&#432;&#7899;c</button><span>Trang {currentPage} / {lastPage}</span><button disabled={currentPage >= lastPage} onClick={() => setPage(currentPage + 1)}>Trang sau</button></nav>}
        </section>
      </div>
    </main>
  </>;
}

function ProductDetail({ product, home, notice: addToCart }) {
  const [quantity, setQuantity] = useState(1);
  const stock = Number(product.stock);
  const inStock = Number.isFinite(stock) && stock > 0;
  useEffect(() => setQuantity(1), [product.id]);
  return <main className="container detail-main"><nav className="breadcrumbs" aria-label="Đường dẫn trang"><button onClick={home}>Trang chủ</button><span>/</span><button onClick={home}>{product.category}</button><span>/</span><span>{product.name}</span></nav><div className="detail-layout"><div className="detail-gallery"><ProductArt product={product} large /><div className="detail-thumbs"><div className="detail-thumb"><ProductArt product={product} /></div><span>Hình sản phẩm</span></div></div><div className="detail-info"><span className="eyebrow">{product.category.toUpperCase()}</span><h1>{product.name}</h1><p className="detail-subtitle">Thông tin sản phẩm từ dữ liệu cửa hàng</p><div className="detail-price"><strong>{money(product.price)}</strong>{product.old && <del>{money(product.old)}</del>}</div><p className={`detail-stock ${product.stock ? '' : 'out-of-stock'}`}><Icon name="check" size={18} />{product.stock ? `Còn ${product.stock} sản phẩm` : 'Hết hàng'}</p><p className="detail-description">Giá bán và tồn kho được lấy từ API; máy chủ sẽ kiểm tra lại tồn kho khi thêm sản phẩm vào giỏ.</p><div className="detail-buy"><label>Số lượng</label><div className="detail-buy-row"><div className="quantity"><button aria-label="Giảm số lượng" disabled={!product.stock || quantity <= 1} onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button><output aria-label="Số lượng">{quantity}</output><button aria-label="Tăng số lượng" disabled={!product.stock || quantity >= product.stock} onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}>+</button></div><button className="detail-add" disabled={!product.stock} onClick={() => addToCart(product, quantity)}><Icon name="bag" />{product.stock ? 'Thêm vào giỏ' : 'Hết hàng'}</button></div></div><div className="detail-note">Sản phẩm và thông số được tải từ API danh mục, sản phẩm.</div></div></div><div className="detail-bottom"><h2>Thông tin sản phẩm</h2><p>Giá bán, khuyến mãi, tồn kho và thông số được cập nhật theo dữ liệu cửa hàng.</p><h3>Thông số</h3><ul>{product.specs.map(spec => <li key={spec}>{spec}</li>)}</ul><button className="back-link" onClick={home}><Icon name="back" size={18} /> Quay lại danh sách</button></div></main>;
}

function StatusPage() {
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState('checking');
  useEffect(() => { let active = true; const controller = new AbortController(); const timer = setTimeout(() => controller.abort('timeout'), 12000); fetch('/api/health', { signal: controller.signal, headers: { Accept: 'application/json' } }).then(async response => { const data = await response.json(); if (active) setStatus(response.ok && data.database === 'connected' ? 'ready' : 'unavailable'); }).catch(() => { if (active) setStatus(controller.signal.reason === 'timeout' ? 'timedOut' : 'offline'); }).finally(() => clearTimeout(timer)); return () => { active = false; clearTimeout(timer); controller.abort(); }; }, [attempt]);
  return <main className="container status-page"><a href="/">← Cửa hàng</a><h1>Kết nối hệ thống</h1><p role="status">{status === 'checking' ? 'Đang kiểm tra kết nối…' : status === 'ready' ? 'Laravel đã kết nối cơ sở dữ liệu.' : status === 'unavailable' ? 'Đã vào Laravel, nhưng cơ sở dữ liệu chưa phản hồi.' : status === 'timedOut' ? 'Hệ thống phản hồi quá chậm. Thử lại sau.' : 'Chưa kết nối được API Laravel.'}</p><button className="hero-cta" disabled={status === 'checking'} onClick={() => { setStatus('checking'); setAttempt(value => value + 1); }}>Kiểm tra lại</button></main>;
}

function AdminPage() {
  const emptyForm = { id: null, category_id: '', name: '', slug: '', price: '', discount_price: '', stock: '', thumbnail_url: '', specs: {}, weight: '', balance: '', stiffness: '', max_string_tension: '', is_active: true };
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [categoryForm, setCategoryForm] = useState({ id: null, name: '', slug: '', supports_stringing: false });
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});

  const load = async () => {
    setMessage('');
    setErrors({});
    try {
      const hasToken = Boolean(sessionStorage.getItem(TOKEN_KEY));
      const [categoryResponse, productResponse] = await Promise.all([
        apiRequest('/api/v1/categories'),
        hasToken ? apiRequest('/api/v1/admin/products?per_page=100') : Promise.resolve(null),
      ]);
      if (!categoryResponse.ok) throw new Error('Không tải được danh mục.');
      setCategories((await categoryResponse.json()).data);
      if (!productResponse) {
        setProducts([]);
        return;
      }
      if (!productResponse.ok) {
        const data = await productResponse.json();
        throw new Error(data.message || 'Bạn không có quyền truy cập khu vực quản trị.');
      }
      setProducts((await productResponse.json()).data);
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
      specs: Object.fromEntries(Object.entries({
        ...form.specs,
        weight: form.weight,
        balance: form.balance,
        stiffness: form.stiffness,
        max_string_tension: form.max_string_tension,
      }).filter(([, value]) => value !== '')),
      is_active: form.is_active,
    };
    const method = form.id ? 'PATCH' : 'POST';
    const url = form.id ? `/api/v1/admin/products/${form.id}` : '/api/v1/admin/products';
    try {
      const response = await apiRequest(url, { method, body: payload });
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
    specs: product.specs || {},
    weight: product.specs?.weight || '',
    balance: product.specs?.balance || '',
    stiffness: product.specs?.stiffness || '',
    max_string_tension: product.specs?.max_string_tension || '',
    is_active: product.is_active,
  });

  const remove = async product => {
    if (!window.confirm(`Xóa sản phẩm "${product.name}"?`)) return;
    try {
      const response = await apiRequest(`/api/v1/admin/products/${product.id}`, { method: 'DELETE' });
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
      const response = await apiRequest(url, { method, body: categoryForm });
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
      const response = await apiRequest(`/api/v1/admin/categories/${category.id}`, { method: 'DELETE' });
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
    {!sessionStorage.getItem(TOKEN_KEY) && <div className="admin-message" role="status">Đăng nhập bằng tài khoản Admin để quản lý dữ liệu. <a href="/login">Đăng nhập</a></div>}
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
        <label>Tên danh mục<input value={categoryForm.name} onChange={event => setCategoryForm({ ...categoryForm, name: event.target.value })} />{fieldError('name') && <span className="field-error">{fieldError('name')}</span>}</label>
        <label>Slug<input value={categoryForm.slug} onChange={event => setCategoryForm({ ...categoryForm, slug: event.target.value })} />{fieldError('slug') && <span className="field-error">{fieldError('slug')}</span>}</label>
        <label className="admin-check"><input type="checkbox" checked={categoryForm.supports_stringing} onChange={event => setCategoryForm({ ...categoryForm, supports_stringing: event.target.checked })} /> Hỗ trợ đan cước</label>
        <div className="admin-form-actions"><button type="submit">{categoryForm.id ? 'Lưu danh mục' : 'Thêm danh mục'}</button>{categoryForm.id && <button type="button" className="admin-secondary" onClick={() => setCategoryForm({ id: null, name: '', slug: '', supports_stringing: false })}>Hủy</button>}</div>
      </form>
      {categories.length > 0 && <div className="admin-category-list"><h2>Danh mục</h2>{categories.map(category => <div key={category.id}><span>{category.name}</span><button type="button" onClick={() => setCategoryForm({ id: category.id, name: category.name, slug: category.slug, supports_stringing: category.supports_stringing })}>Sửa</button><button type="button" className="admin-delete" onClick={() => removeCategory(category)}>Xóa</button></div>)}</div>}
      </div>
      <section className="admin-table-wrap"><h2>Danh sách sản phẩm</h2>{products.length ? <div className="admin-table"><table><thead><tr><th>Tên</th><th>Danh mục</th><th>Giá</th><th>Tồn</th><th>Trạng thái</th><th></th></tr></thead><tbody>{products.map(product => <tr key={product.id}><td>{product.name}</td><td>{product.category?.name}</td><td>{new Intl.NumberFormat('vi-VN').format(product.discount_price ?? product.price)} ₫</td><td>{product.stock}</td><td>{product.is_active ? 'Đang bán' : 'Ẩn'}</td><td><button onClick={() => edit(product)}>Sửa</button><button className="admin-delete" onClick={() => remove(product)}>Xóa</button></td></tr>)}</tbody></table></div> : <p className="admin-empty">Chưa có sản phẩm để hiển thị.</p>}</section>
    </div>
  </main>;
}

function App() {
  const [selected, setSelected] = useState(selectedProductFromLocation);
  const [route, setRoute] = useState(() => location.pathname);
  const [search, setSearch] = useState(() => readStorefrontFilters().search);
  const [toast, setToast] = useState('');
  const [products, setProducts] = useState([]);
  const [productsStatus, setProductsStatus] = useState('idle');
  const [productsError, setProductsError] = useState('');
  const [pagination, setPagination] = useState({ currentPage: 1, lastPage: 1, total: 0 });
  const [listQuery, setListQuery] = useState(readStorefrontFilters);
  const [productLoadAttempt, setProductLoadAttempt] = useState(0);
  const [categories, setCategories] = useState([]);
  const [categoriesStatus, setCategoriesStatus] = useState('idle');
  const [categoriesError, setCategoriesError] = useState('');
  const [categoryLoadAttempt, setCategoryLoadAttempt] = useState(0);
  const [detailProduct, setDetailProduct] = useState(null);
  const [detailStatus, setDetailStatus] = useState('idle');
  const [detailError, setDetailError] = useState('');
  const [detailLoadAttempt, setDetailLoadAttempt] = useState(0);
  const [cartItems, setCartItems] = useState(createDemoCart);
  const [cartIsLive, setCartIsLive] = useState(false);
  const [orders, setOrders] = useState(createDemoOrders);
  const [submittingOrder, setSubmittingOrder] = useState(false);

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
    createdAt: order.created_at ? new Date(order.created_at).toLocaleString('vi-VN') : '',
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
          setCartIsLive(false);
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
          if (cartData?.items) {
            setCartItems(mapCartItems(cartData.items));
            setCartIsLive(true);
          }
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
  useEffect(() => { const pop = () => { const filters = readStorefrontFilters(); setRoute(location.pathname); setSelected(selectedProductFromLocation()); setSearch(filters.search); setListQuery(filters); }; window.addEventListener('popstate', pop); return () => window.removeEventListener('popstate', pop); }, []);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''), 3800); return () => clearTimeout(timer); }, [toast]);
  useEffect(() => {
    if (!isStorefrontListRoute(route) || selected) return undefined;
    const controller = new AbortController();
    setProductsStatus('loading');
    setProductsError('');
    fetchProducts(listQuery, controller.signal)
      .then(result => {
        setProducts(result.products.map(toStorefrontProduct));
        setPagination(result.pagination);
        setProductsStatus('success');
      })
      .catch(error => {
        if (error.name === 'AbortError') return;
        setProducts([]);
        setProductsError(error.message || 'Có lỗi khi tải sản phẩm.');
        setProductsStatus('error');
      });
    return () => controller.abort();
  }, [route, selected, listQuery, productLoadAttempt]);
  useEffect(() => {
    if (!isStorefrontListRoute(route) || selected) return undefined;
    const controller = new AbortController();
    setCategoriesStatus('loading');
    setCategoriesError('');
    fetchCategories(controller.signal)
      .then(rows => {
        setCategories(rows);
        setCategoriesStatus('success');
      })
      .catch(error => {
        if (error.name === 'AbortError') return;
        setCategories([]);
        setCategoriesError(error.message || 'Có lỗi khi tải danh mục.');
        setCategoriesStatus('error');
      });
    return () => controller.abort();
  }, [route, selected, categoryLoadAttempt]);
  useEffect(() => {
    if (!selected) {
      setDetailProduct(null);
      setDetailStatus('idle');
      setDetailError('');
      return undefined;
    }
    const controller = new AbortController();
    setDetailProduct(null);
    setDetailStatus('loading');
    setDetailError('');
    fetchProduct(selected, controller.signal)
      .then(productData => {
        setDetailProduct(toStorefrontProduct(productData));
        setDetailStatus('success');
      })
      .catch(error => {
        if (error.name === 'AbortError') return;
        setDetailError(error.status === 404
          ? 'Không tìm thấy sản phẩm này. Sản phẩm có thể đã bị xóa hoặc đường dẫn không còn hợp lệ.'
          : error.message || 'Có lỗi khi tải chi tiết sản phẩm.');
        setDetailStatus('error');
      });
    return () => controller.abort();
  }, [selected, detailLoadAttempt]);
  if (route === '/login') return <AuthPage mode="login" />;
  if (route === '/register') return <AuthPage mode="register" />;
  if (route === '/oauth/callback') return <OAuthCallbackPage />;
  if (route === '/admin') return <><Header home={() => { location.href = '/'; }} search="" setSearch={() => {}} notice={setToast} openCart={() => { location.href = '/cart'; }} openAuth={() => { location.href = '/login'; }} /><AdminPage /><footer className="site-footer"><div className="container footer-inner"><div><strong>SMASH</strong><span>Đồ cầu lông cho cuộc chơi của bạn.</span></div><p>Quản trị · Nhóm 6767</p></div></footer></>;
  if (route === '/status') return <StatusPage />;
  const product = detailProduct;
  const navigate = path => { history.pushState({}, '', path); const next = new URL(path, location.origin); setRoute(next.pathname); setSelected(selectedProductFromLocation(next.search)); setSearch(readStorefrontFilters(next.search).search); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const home = () => navigate(location.search ? `/${location.search}` : '/');
  const open = item => navigate(`/products/${encodeURIComponent(item.id)}${location.search}`);
  const updateSearch = value => { setSearch(value); if (selected) home(); };
  const addToCart = async (item, quantity = 1) => {
    const token = sessionStorage.getItem(TOKEN_KEY);
    const returnPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (!token) {
      window.location.assign(`/login?next=${encodeURIComponent(returnPath)}`);
      return;
    }
    if (!item.databaseId) {
      setToast('Không xác định được mã sản phẩm để thêm vào giỏ hàng.');
      return;
    }

    try {
      const response = await apiRequest('/api/cart/items', {
        method: 'POST',
        body: { product_id: item.databaseId, quantity },
        loginRedirect: returnPath,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setToast(data.message || 'Không thể thêm sản phẩm vào giỏ hàng.');
        return;
      }
      setCartItems(mapCartItems(data.items));
      setCartIsLive(true);
      setToast(`Đã thêm ${quantity} ${item.name} vào giỏ hàng.`);
    } catch {
      setToast('Không thể kết nối máy chủ giỏ hàng.');
    }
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
        setCartIsLive(true);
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
        if (response.ok) {
          setCartItems(mapCartItems(data.items));
          setCartIsLive(true);
        }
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

    const order = createDemoOrder(cartItems);
    setOrders(current => [order, ...current]);
    setCartItems([]);
    setToast('Đơn demo chỉ được lưu trong bộ nhớ trình duyệt; đăng nhập để lưu vào hệ thống.');
    navigate(`/orders/${encodeURIComponent(order.id)}`);
  };
  const orderDetailMatch = route.match(/^\/orders\/([^/]+)$/);
  let task05Page = null;
  if (route === '/payment/result') {
    task05Page = <PaymentResultPage />;
  } else if (route === '/cart') {
    task05Page = <CartPage items={cartItems} isDemo={!cartIsLive} onChangeQuantity={updateQuantity} onRemove={removeCartItem} onNavigate={navigate} />;
  } else if (route === '/checkout') {
    task05Page = <CheckoutPage items={cartItems} onNavigate={navigate} onConfirm={confirmOrder} submitting={submittingOrder} />;
  } else if (route === '/orders') {
    task05Page = <OrderHistoryPage orders={orders} onOpenOrder={id => navigate(`/orders/${encodeURIComponent(id)}`)} onNavigate={navigate} />;
  } else if (orderDetailMatch) {
    const order = orders.find(item => item.id === orderDetailMatch[1]);
    task05Page = <OrderDetailPage order={order} onNavigate={navigate} />;
  }
  return (
    <>
      <Header home={home} search={search} setSearch={updateSearch} notice={setToast} openCart={() => navigate('/cart')} openAuth={() => navigate('/login')} />
      {task05Page || (selected
        ? detailStatus === 'loading'
          ? <main className="container detail-main"><div className="empty-state" role="status"><h2>Đang tải chi tiết sản phẩm…</h2></div></main>
          : detailStatus === 'error'
            ? <main className="container detail-main"><div className="empty-state" role="alert"><h2>Chưa tải được sản phẩm</h2><p>{detailError}</p><button onClick={() => setDetailLoadAttempt(attempt => attempt + 1)}>Thử tải lại</button><button className="back-link" onClick={home}>Quay lại cửa hàng</button></div></main>
            : product && <ProductDetail product={product} home={home} notice={addToCart} />
        : <Storefront
          open={open}
          notice={addToCart}
          search={search}
          setSearch={setSearch}
          products={products}
          productsStatus={productsStatus}
          productsError={productsError}
          retryProducts={() => setProductLoadAttempt(attempt => attempt + 1)}
          categories={categories}
          categoriesStatus={categoriesStatus}
          categoriesError={categoriesError}
          retryCategories={() => setCategoryLoadAttempt(attempt => attempt + 1)}
          pagination={pagination}
          onFiltersChange={setListQuery}
        />)}
      <footer className="site-footer">
        <div className="container footer-inner">
          <div><strong>SMASH</strong><span>Đồ cầu lông cho cuộc chơi của bạn.</span></div>
          <p>Shop cầu lông · Nhóm 6767</p>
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
