import { useId } from 'react';

export default function Input({ id, label, className = '', ...props }) {
  const generatedId = useId();
  const inputId = id ?? props.name ?? generatedId;

  return (
    <label className={`shop-field ${className}`.trim()} htmlFor={inputId}>
      <span className="shop-field__label">{label}</span>
      <input className="shop-input" id={inputId} {...props} />
    </label>
  );
}
