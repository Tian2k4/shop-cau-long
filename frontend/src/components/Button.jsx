export default function Button({ className = '', variant = 'primary', type = 'button', ...props }) {
  return <button className={`shop-button shop-button--${variant} ${className}`.trim()} type={type} {...props} />;
}
