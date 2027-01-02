const API_BASE = '/api/v1';

export class StorefrontApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'StorefrontApiError';
    this.status = status;
  }
}

async function getJson(path, signal) {
  let response;
  try {
    response = await fetch(path, {
      headers: { Accept: 'application/json' },
      signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new StorefrontApiError('Không thể kết nối máy chủ cửa hàng. Hãy kiểm tra mạng rồi thử lại.');
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message = payload?.message || `Máy chủ trả về HTTP ${response.status}.`;
    throw new StorefrontApiError(message, response.status);
  }

  if (payload === null) {
    throw new StorefrontApiError('Máy chủ trả về dữ liệu không hợp lệ.');
  }

  return payload;
}

function collectionRows(payload, name) {
  const rows = Array.isArray(payload)
    ? payload
    : payload?.data?.data
      || payload?.data?.[name === 'danh mục' ? 'categories' : 'products']
      || payload?.[name === 'danh mục' ? 'categories' : 'products']
      || payload?.data;
  if (Array.isArray(rows)) return rows;
  if (Array.isArray(rows?.data)) return rows.data;
  throw new StorefrontApiError(`Dữ liệu ${name} từ máy chủ không đúng định dạng.`);
}

function paginationFrom(payload, page, rowCount) {
  const meta = payload?.meta || payload?.data?.meta || {};
  const currentPage = Number(meta.current_page ?? meta.currentPage ?? payload?.current_page ?? payload?.currentPage ?? payload?.data?.current_page ?? page) || page;
  const lastPage = Number(meta.last_page ?? meta.lastPage ?? payload?.last_page ?? payload?.lastPage ?? payload?.data?.last_page ?? payload?.data?.lastPage ?? 1) || 1;
  const total = Number(meta.total ?? payload?.total ?? payload?.data?.total ?? rowCount) || 0;
  return { currentPage, lastPage, total };
}

export async function fetchCategories(signal) {
  const payload = await getJson(`${API_BASE}/categories`, signal);
  return collectionRows(payload, 'danh mục');
}

export async function fetchProducts(query, signal) {
  const params = new URLSearchParams();
  const search = query.q ?? query.search;
  const minPrice = query.min_price ?? query.minPrice;
  const maxPrice = query.max_price ?? query.maxPrice;
  if (search?.trim()) params.set('q', search.trim());
  if (query.category) params.set('category', query.category);
  if (minPrice !== '' && minPrice !== undefined && Number.isFinite(Number(minPrice))) params.set('min_price', String(Math.round(Number(minPrice) * 1000)));
  if (maxPrice !== '' && maxPrice !== undefined && Number.isFinite(Number(maxPrice))) params.set('max_price', String(Math.round(Number(maxPrice) * 1000)));
  if (query.in_stock ?? query.inStock) params.set('in_stock', '1');
  if (query.sort) params.set('sort', query.sort);
  params.set('page', String(query.page || 1));

  const payload = await getJson(`${API_BASE}/products?${params.toString()}`, signal);
  const products = collectionRows(payload, 'sản phẩm');
  return {
    products,
    pagination: paginationFrom(payload, Number(query.page) || 1, products.length),
  };
}

export async function fetchProduct(idOrSlug, signal) {
  const payload = await getJson(`${API_BASE}/products/${encodeURIComponent(idOrSlug)}`, signal);
  const product = payload?.data?.product || payload?.product || payload?.data?.data || payload?.data;
  if (!product || typeof product !== 'object' || Array.isArray(product)) {
    throw new StorefrontApiError('Chi tiết sản phẩm từ máy chủ không đúng định dạng.');
  }
  return product;
}
