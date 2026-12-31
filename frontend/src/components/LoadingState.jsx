export default function LoadingState({ label = 'Đang tải…' }) {
  return <p className="shop-loading" role="status" aria-live="polite">{label}</p>;
}
