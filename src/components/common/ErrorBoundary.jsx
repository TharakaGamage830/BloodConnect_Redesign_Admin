import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
          color: '#fff',
          fontFamily: "'Inter', 'Segoe UI', sans-serif",
          padding: '2rem',
          textAlign: 'center'
        }}>
          <div style={{
            fontSize: '4rem',
            marginBottom: '1rem'
          }}>
            ⚠️
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '600', marginBottom: '0.75rem', color: '#e0e0e0' }}>
            Something Went Wrong
          </h1>
          <p style={{ fontSize: '1rem', color: '#9ca3af', maxWidth: '400px', marginBottom: '2rem', lineHeight: 1.6 }}>
            An unexpected error occurred. This has been logged and we're working on a fix.
          </p>
          {process.env.NODE_ENV === 'development' && this.state.error && (
            <pre style={{
              background: 'rgba(231,76,60,0.1)',
              border: '1px solid rgba(231,76,60,0.3)',
              borderRadius: '8px',
              padding: '1rem',
              maxWidth: '600px',
              overflow: 'auto',
              fontSize: '0.8rem',
              color: '#ff6b6b',
              marginBottom: '2rem',
              textAlign: 'left'
            }}>
              {this.state.error.toString()}
            </pre>
          )}
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              onClick={this.handleReload}
              style={{
                padding: '0.75rem 2rem',
                borderRadius: '9999px',
                border: 'none',
                background: 'linear-gradient(135deg, #e74c3c, #c0392b)',
                color: '#fff',
                fontWeight: '600',
                fontSize: '0.95rem',
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(231, 76, 60, 0.3)'
              }}
            >
              Reload Page
            </button>
            <button
              onClick={this.handleGoHome}
              style={{
                padding: '0.75rem 2rem',
                borderRadius: '9999px',
                border: '1px solid rgba(255,255,255,0.2)',
                background: 'transparent',
                color: '#e0e0e0',
                fontWeight: '600',
                fontSize: '0.95rem',
                cursor: 'pointer'
              }}
            >
              Go Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
