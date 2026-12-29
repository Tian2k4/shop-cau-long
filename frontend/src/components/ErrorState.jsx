import { useId } from 'react';

export default function ErrorState({ title = 'Không thể tải nội dung', description, action }) {
  const titleId = useId();

  return (
    <section className="shop-state shop-state--error" role="alert" aria-labelledby={titleId}>
      <h2 id={titleId}>{title}</h2>
      {description && <p>{description}</p>}
      {action}
    </section>
  );
}
