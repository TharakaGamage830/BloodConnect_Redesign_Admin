import React from 'react';
import { useNavigate } from 'react-router-dom';

const NotFoundPage = () => {
  const navigate = useNavigate();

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
        fontSize: '8rem',
        fontWeight: '900',
        lineHeight: 1,
        background: 'linear-gradient(135deg, #e74c3c, #ff6b6b)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        marginBottom: '0.5rem'
      }}>
        404
      </div>
      <h1 style={{ fontSize: '1.75rem', fontWeight: '600', marginBottom: '0.75rem', color: '#e0e0e0' }}>
        Page Not Found
      </h1>
      <p style={{ fontSize: '1rem', color: '#9ca3af', maxWidth: '400px', marginBottom: '2rem', lineHeight: 1.6 }}>
        The page you're looking for doesn't exist or has been moved. Let's get you back on track.
      </p>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button
          onClick={() => navigate('/')}
          style={{
            padding: '0.75rem 2rem',
            borderRadius: '9999px',
            border: 'none',
            background: 'linear-gradient(135deg, #e74c3c, #c0392b)',
            color: '#fff',
            fontWeight: '600',
            fontSize: '0.95rem',
            cursor: 'pointer',
            transition: 'transform 0.2s, box-shadow 0.2s',
            boxShadow: '0 4px 15px rgba(231, 76, 60, 0.3)'
          }}
          onMouseEnter={e => { e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = '0 6px 20px rgba(231, 76, 60, 0.4)'; }}
          onMouseLeave={e => { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = '0 4px 15px rgba(231, 76, 60, 0.3)'; }}
        >
          Go Home
        </button>
        <button
          onClick={() => navigate(-1)}
          style={{
            padding: '0.75rem 2rem',
            borderRadius: '9999px',
            border: '1px solid rgba(255,255,255,0.2)',
            background: 'transparent',
            color: '#e0e0e0',
            fontWeight: '600',
            fontSize: '0.95rem',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
          onMouseEnter={e => { e.target.style.background = 'rgba(255,255,255,0.1)'; }}
          onMouseLeave={e => { e.target.style.background = 'transparent'; }}
        >
          Go Back
        </button>
      </div>
    </div>
  );
};

export default NotFoundPage;
