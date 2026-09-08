import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

function toError(value: unknown): Error {
  if (value instanceof Error) return value;
  if (typeof value === 'string') return new Error(value);
  try {
    return new Error(JSON.stringify(value));
  } catch {
    return new Error(String(value));
  }
}

/**
 * Last line of defence. If the page throws, a visitor still sees the
 * strapline and a way to contact us rather than a white screen.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: unknown): State {
    return { error: toError(error) };
  }

  componentDidCatch(error: unknown, info: ErrorInfo): void {
    console.error('ErrorBoundary caught an error:', toError(error), info.componentStack);
  }

  render(): ReactNode {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background p-6 text-foreground">
        <div className="max-w-xl">
          <p className="font-label text-[.68rem] uppercase tracking-[.15em] text-primary">
            Something broke
          </p>
          <p className="mt-5 font-display text-[clamp(2.5rem,7vw,5rem)] font-extrabold uppercase leading-[.92]">
            Keep <span className="text-primary">LIVE</span>
            <br />
            Music <span className="text-primary">ALIVE.</span>
          </p>
          <p className="mt-6 text-[1rem] leading-[1.45]">
            This page hit an error, which is our fault and not yours. Reload and it will probably
            behave.
          </p>

          {import.meta.env.DEV ? (
            <pre className="mt-6 overflow-x-auto border-2 border-border p-3 text-left font-label text-xs">
              {error.message || String(error)}
            </pre>
          ) : null}

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-8 border-2 border-foreground px-4 py-3 font-label text-[.68rem] font-semibold uppercase tracking-[.13em] transition-colors hover:bg-foreground hover:text-background"
          >
            Reload the page
          </button>
        </div>
      </div>
    );
  }
}
