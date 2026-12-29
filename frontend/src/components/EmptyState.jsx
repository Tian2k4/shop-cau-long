import { useId } from 'react';

export default function EmptyState({ title = 'Chưa có dữ liệu', description, action }) {
  const titleId = useId();

  return (
    <section className="shop-state" aria-labelledby={titleId}>
      <h2 id={titleId}>{title}</h2>
      {description && <p>{description}</p>}
      {action}
    </section>
  );
}
