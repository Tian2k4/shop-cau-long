import StorefrontFooter from './StorefrontFooter.jsx';
import StorefrontHeader from './StorefrontHeader.jsx';

export default function StorefrontLayout({ children }) {
  return (
    <div className="shop-app">
      <StorefrontHeader />
      {children}
      <StorefrontFooter />
    </div>
  );
}
