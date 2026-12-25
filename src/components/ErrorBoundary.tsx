import {Component, type ErrorInfo, type ReactNode} from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {hasError: false};

  static getDerivedStateFromError(): ErrorBoundaryState {
    return {hasError: true};
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('UI ErrorBoundary caught:', error, info.componentStack);
  }

  private handleReset = () => {
    this.setState({hasError: false});
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-2xl border border-white/[0.12] bg-[#0a0a0e]/85 p-6 text-center text-[#d4d4dc]">
          <p className="text-sm font-medium text-[#f4f3ef]">Something went wrong loading this section.</p>
          <p className="mt-1 text-xs text-[#9a9aa3]">Please try again in a moment.</p>
          <button
            type="button"
            onClick={this.handleReset}
            className="mt-4 px-4 py-2 rounded-xl border border-white/[0.16] text-xs font-medium text-[#f4f3ef] hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
