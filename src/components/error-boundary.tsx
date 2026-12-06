import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}
interface State {
  error: Error | null;
}

// ponytail: class component satu-satunya di repo; React belum punya hook error boundary.
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <div className="mx-auto flex min-h-dvh max-w-[720px] flex-col justify-center gap-4 px-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">TERJADI KESALAHAN</p>
        <h1 className="text-[40px] font-bold tracking-[-0.03em]">Halaman gagal dimuat.</h1>
        <p className="text-sm text-muted">
          Coba muat ulang, atau kembali ke dashboard. Jika berulang, catat pesan di bawah.
        </p>
        <pre className="overflow-auto rounded-card bg-surface p-4 text-xs text-muted">{String(error.message)}</pre>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex h-[46px] cursor-pointer items-center rounded-pill bg-ink px-6 text-sm font-semibold text-white"
          >
            Muat ulang
          </button>
          <button
            type="button"
            onClick={() => (window.location.href = "/")}
            className="inline-flex h-[46px] cursor-pointer items-center rounded-pill border border-border px-6 text-sm font-semibold text-ink"
          >
            Kembali ke dashboard
          </button>
        </div>
      </div>
    );
  }
}
