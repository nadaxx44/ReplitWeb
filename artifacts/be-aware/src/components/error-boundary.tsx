import React from "react";

type Props = { children: React.ReactNode };
type State = { hasError: boolean; errorMessage?: string };

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: unknown): State {
    return {
      hasError: true,
      errorMessage: error instanceof Error ? error.message : String(error),
    };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo) {
    if (typeof console !== "undefined") {
      console.error("[ErrorBoundary]", error, info);
    }
    try {
      const url = new URL("/api/analytics/event", window.location.origin);
      void fetch(url.toString(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "client_error",
          path: typeof window !== "undefined" ? window.location.pathname : undefined,
          metadata: {
            message: error instanceof Error ? error.message : String(error),
          },
        }),
        keepalive: true,
      }).catch(() => {});
    } catch {
      /* noop */
    }
  }

  private reset = () => {
    this.setState({ hasError: false, errorMessage: undefined });
    if (typeof window !== "undefined") {
      window.location.reload();
    }
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg border border-slate-200 p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-red-50 text-red-600 mx-auto mb-4 flex items-center justify-center text-2xl">
            !
          </div>
          <h1 className="text-xl font-bold text-slate-900 mb-2">
            Something went wrong
          </h1>
          <p className="text-sm text-slate-600 mb-1">
            حدث خطأ غير متوقع. يرجى تحديث الصفحة والمحاولة مرة أخرى.
          </p>
          <p className="text-sm text-slate-600 mb-6">
            An unexpected error occurred. Please refresh the page and try again.
          </p>
          <button
            onClick={this.reset}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F4C81] text-white font-semibold text-sm hover:bg-[#0d3f6c] transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0F4C81]"
          >
            Reload / تحديث
          </button>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
