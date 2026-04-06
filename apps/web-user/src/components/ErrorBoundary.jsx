import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5', padding: '1rem' }}>
          <div style={{ background: '#fff', borderRadius: 8, padding: '2.5rem', maxWidth: 480, width: '100%', textAlign: 'center', boxShadow: '0 4px 24px rgba(0,0,0,0.1)' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
            <h2 style={{ color: '#c62828', marginBottom: '0.75rem' }}>Terjadi Kesalahan</h2>
            <p style={{ color: '#666', marginBottom: '1.5rem', fontSize: '0.9rem', lineHeight: 1.6 }}>
              Aplikasi mengalami error yang tidak terduga. Silakan muat ulang halaman.
            </p>
            <details style={{ marginBottom: '1.5rem', textAlign: 'left' }}>
              <summary style={{ cursor: 'pointer', fontSize: '0.8rem', color: '#888' }}>Detail error</summary>
              <pre style={{ fontSize: '0.75rem', color: '#c62828', marginTop: 8, overflowX: 'auto', whiteSpace: 'pre-wrap' }}>
                {this.state.error?.message}
              </pre>
            </details>
            <button
              onClick={() => window.location.reload()}
              style={{ background: '#1a237e', color: '#fff', border: 'none', padding: '0.625rem 1.5rem', borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
