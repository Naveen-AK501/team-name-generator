import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Callsign runtime error:', error, info);
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, message: '' });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="error-fallback" role="alert">
          <div className="error-fallback-card">
            <AlertTriangle size={32} color="#b91c1c" style={{ marginBottom: 12 }} />
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', margin: '0 0 8px' }}>
              Something tripped our generator
            </h1>
            <p style={{ color: 'var(--ink-secondary)', margin: '0 0 20px', fontSize: '0.92rem' }}>
              {this.state.message}
            </p>
            <button type="button" className="generate-btn" onClick={this.handleReset} style={{ margin: '0 auto' }}>
              <RefreshCw size={16} />
              Try again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
