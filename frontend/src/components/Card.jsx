export default function Card({ as: Element = 'div', className = '', ...props }) {
  return <Element className={`shop-card ${className}`.trim()} {...props} />;
}
