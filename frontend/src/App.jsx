import { useEffect, useState } from 'react';

export default function App() {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [apiStatus, setApiStatus] = useState('Checking backend...');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/health')
      .then(async (response) => {
        if (!response.ok) throw new Error(`Health check failed (${response.status})`);
        const data = await response.json();
        setApiStatus(data.status === 'ok' ? 'Backend connected' : 'Backend responded');
      })
      .catch(() => setApiStatus('Backend connection failed'));
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    if (!name.trim()) {
      setMessage('Please enter your name.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/greet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim() }),
      });
      const data = await response.json();
      if (!response.ok) {
        const detail = Array.isArray(data.detail)
          ? data.detail.map((item) => item.msg).join(', ')
          : data.detail || 'Request failed';
        throw new Error(detail);
      }
      setMessage(data.message);
    } catch (error) {
      setMessage(`Could not contact the backend: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <section className="panel">
        <div className="eyebrow">AWS EKS · CI/CD DEMO</div>
        <h1>React + FastAPI</h1>
        <p className="intro">
          A simple full-stack application deployed with Docker, Amazon ECR,
          Amazon EKS and GitHub Actions.
        </p>

        <div className="status-row">
          <span className={`status-dot ${apiStatus === 'Backend connected' ? 'online' : ''}`} />
          <span>{apiStatus}</span>
        </div>

        <form onSubmit={handleSubmit}>
          <label htmlFor="name">Your name</label>
          <input
            id="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Enter your name"
            maxLength={80}
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Sending...' : 'Call FastAPI'}
          </button>
        </form>

        {message && <div className="result" role="status">{message}</div>}
        <div className="footer">Frontend: React · Backend: FastAPI · Platform: Kubernetes</div>
      </section>
    </main>
  );
}
