import React, { Component, ErrorInfo, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class RootErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in PMBM App:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            backgroundColor: '#0c2217',
            color: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            fontFamily: 'sans-serif',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              maxWidth: '520px',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(46, 139, 87, 0.5)',
              borderRadius: '16px',
              padding: '32px',
              backdropFilter: 'blur(10px)',
            }}
          >
            <div style={{ fontSize: '40px', marginBottom: '16px' }}>🏫</div>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#86efac', marginBottom: '8px' }}>
              PMBM Online MA Raudlatut Tholibin
            </h2>
            <p style={{ fontSize: '14px', color: '#d1fae5', lineHeight: 1.6, marginBottom: '20px' }}>
              Aplikasi siap dimuat kembali. Silakan klik tombol di bawah untuk menyegarkan tampilan formulir PMBM.
            </p>
            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.clear();
                } catch {
                  // ignore
                }
                window.location.reload();
              }}
              style={{
                backgroundColor: '#2E8B57',
                color: '#ffffff',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '10px',
                fontWeight: 'bold',
                cursor: 'pointer',
                fontSize: '14px',
              }}
            >
              🔄 Muat Ulang Formulir PMBM
            </button>
            {this.state.error && (
              <pre
                style={{
                  marginTop: '16px',
                  padding: '10px',
                  backgroundColor: 'rgba(0,0,0,0.4)',
                  borderRadius: '8px',
                  fontSize: '11px',
                  color: '#fca5a5',
                  textAlign: 'left',
                  overflowX: 'auto',
                }}
              >
                {this.state.error.toString()}
              </pre>
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>
  );
}

