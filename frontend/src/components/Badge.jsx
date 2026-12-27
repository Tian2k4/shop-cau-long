export default function Badge({ tone = 'info', className = '', children }) {
  return <span className={`shop-badge shop-badge--${tone} ${className}`.trim()}>{children}</span>;
}
