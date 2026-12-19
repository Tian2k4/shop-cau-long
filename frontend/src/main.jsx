import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const messages = {
  checking: 'Đang kiểm tra kết nối…',
  ready: 'Laravel đã kết nối cơ sở dữ liệu.',
  unavailable: 'Đã vào Laravel, nhưng cơ sở dữ liệu chưa phản hồi.',
  offline: 'Chưa kết nối được API Laravel.',
  timedOut: 'Hệ thống phản hồi quá chậm. Thử lại sau.',
};

function App() {
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState('checking');

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort('timeout'), 12000);

    async function check() {
      try {
        const response = await fetch('/api/health', {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
        const data = await response.json();
        if (controller.signal.aborted) return;

        if (response.ok && data.status === 'ok' && data.database === 'connected') {
          setStatus('ready');
        } else if (response.status === 503 && data.database === 'unavailable') {
          setStatus('unavailable');
        } else {
          setStatus('offline');
        }
      } catch {
        if (controller.signal.reason === 'timeout') {
          setStatus('timedOut');
        } else if (!controller.signal.aborted) {
          setStatus('offline');
        }
      } finally {
        clearTimeout(timer);
      }
    }

    check();
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [attempt]);

  return (
    <main>
      <p className="eyebrow">NHÓM 6767</p>
      <h1>Shop Cầu Lông</h1>
      <p>Bộ khung React và Laravel</p>
      <section aria-labelledby="connection-title">
        <h2 id="connection-title">Kết nối hệ thống</h2>
        <p role="status">{messages[status]}</p>
        <button
          type="button"
          disabled={status === 'checking'}
          onClick={() => {
            setStatus('checking');
            setAttempt(current => current + 1);
          }}
        >
          Kiểm tra lại
        </button>
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
