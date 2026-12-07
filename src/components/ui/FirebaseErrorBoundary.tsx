import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { ClayCard } from './ClayCard';
import { ClayButton } from './ClayButton';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class FirebaseErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info.componentStack);
  }

  private handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-screen items-center justify-center px-4 py-12">
        <ClayCard className="w-full max-w-md p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/12 text-rose-500">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-[color:var(--tx)]">
            មានបញ្ហាបច្ចេកទេសបន្តិច / Something went wrong
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[color:var(--mut)]">
            សូមព្យាយាមម្ដងទៀត ឬផ្ទុកទំព័រឡើងវិញ។ Please try again or reload the page.
          </p>
          <div className="mt-6 flex items-center justify-center gap-2.5">
            <ClayButton type="button" onClick={this.handleReset}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>ព្យាយាមម្ដងទៀត / Retry</span>
            </ClayButton>
            <ClayButton
              type="button"
              variant="secondary"
              onClick={() => window.location.reload()}
            >
              ផ្ទុកឡើងវិញ / Reload
            </ClayButton>
          </div>
        </ClayCard>
      </div>
    );
  }
}
