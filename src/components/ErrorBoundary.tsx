import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode; onReset?: () => void }, State> {
  constructor(props: { children: React.ReactNode; onReset?: () => void }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(err: unknown): State {
    return {
      hasError: true,
      message: err instanceof Error ? err.message : 'خطای پیش‌بینی‌نشده رخ داد',
    };
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-12 max-w-lg rounded-2xl border border-rose-200 bg-rose-50/70 p-6 text-center dark:border-rose-900/50 dark:bg-rose-950/30">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-900/60 dark:text-rose-300">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h2 className="mb-1 text-base font-bold text-slate-900 dark:text-slate-100">
            بروز خطای موقت در نمایش این بخش
          </h2>
          <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">
            ورودی با ساختار غیرمنتظره پردازش نشد. می‌توانید بدون از دست دادن اطلاعات صفحه را بازنشانی کنید.
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0a77a8] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#08618a]"
          >
            <RotateCcw className="h-4 w-4" />
            بازنشانی صفحه
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
