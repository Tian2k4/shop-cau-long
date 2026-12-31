export default function StorefrontHeader() {
  return (
    <header className="shop-header">
      <div className="shop-container shop-header__inner">
        <a className="shop-brand" href="/" aria-label="Cửa hàng cầu lông, trang chủ">SMASH<span>SHOP CẦU LÔNG</span></a>
        <nav className="shop-nav" aria-label="Điều hướng chính">
          <a href="/products" aria-current={location.pathname.startsWith('/products') ? 'page' : undefined}>Sản phẩm</a>
          <a href="/status">Kết nối hệ thống</a>
        </nav>
      </div>
    </header>
  );
}
