import { useId, useRef, useState, type FormEvent } from 'react';

type Status = 'idle' | 'submitting' | 'success' | 'error';

/** Cheap client-side sanity check. The Function re-validates properly. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const MESSAGES: Record<string, string> = {
  invalid_email: "That doesn't look like an email address. Have another go.",
  rate_limited: "You've tried a few times. Give it a minute and try again.",
  server_error: 'Something broke at our end. Try again in a moment.',
  network: "Couldn't reach us — check your connection and try again.",
};

export function SignupForm() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  const emailId = useId();

  // Bots fill every field they find. Humans never see this one.
  const honeypotRef = useRef<HTMLInputElement>(null);
  // Bots also submit instantly. Anything under 2s is almost certainly scripted.
  const mountedAt = useRef(Date.now());

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmed = email.trim();
    if (!EMAIL_PATTERN.test(trimmed)) {
      setStatus('error');
      setMessage(MESSAGES.invalid_email);
      return;
    }

    setStatus('submitting');
    setMessage('');

    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: trimmed,
          website: honeypotRef.current?.value ?? '',
          elapsedMs: Date.now() - mountedAt.current,
        }),
      });

      if (response.ok) {
        setStatus('success');
        setMessage("You're on the list. Thank you for showing up.");
        setEmail('');
        return;
      }

      const body = (await response.json().catch(() => ({}))) as { error?: string };
      setStatus('error');
      setMessage(MESSAGES[body.error ?? ''] ?? MESSAGES.server_error);
    } catch {
      setStatus('error');
      setMessage(MESSAGES.network);
    }
  };

  const submitting = status === 'submitting';

  return (
    <form className="mt-10 max-w-[540px]" onSubmit={handleSubmit} noValidate>
      <label className="font-label text-[.64rem] uppercase tracking-[.15em]" htmlFor={emailId}>
        Leave your email. We&rsquo;ll tell you what happens next.
      </label>

      <div className="form-field mt-3 flex items-center gap-3">
        <input
          id={emailId}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          disabled={submitting}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (status !== 'idle') {
              setStatus('idle');
              setMessage('');
            }
          }}
          placeholder="you@somewhere.local"
          aria-describedby={`${emailId}-status`}
          aria-invalid={status === 'error'}
          className="min-w-0 flex-1 bg-transparent py-4 font-display text-[1.25rem] font-bold uppercase outline-none placeholder:text-foreground/40 disabled:opacity-60"
          data-testid="input-email"
        />

        <button
          className="shrink-0 bg-primary px-4 py-3 font-label text-[.65rem] font-semibold uppercase tracking-[.1em] text-background transition-colors hover:bg-foreground disabled:cursor-not-allowed disabled:opacity-60"
          type="submit"
          disabled={submitting}
          data-testid="button-submit-email"
        >
          {submitting ? 'Sending…' : 'I’m in →'}
        </button>
      </div>

      {/* Honeypot: off-screen rather than display:none, which some bots detect. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[-9999px] h-0 w-0 overflow-hidden"
      >
        <label htmlFor={`${emailId}-website`}>Leave this field empty</label>
        <input
          ref={honeypotRef}
          id={`${emailId}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <p
        id={`${emailId}-status`}
        className={`mt-4 min-h-5 font-label text-[.68rem] uppercase tracking-[.08em] transition-opacity ${
          status === 'error' ? 'font-bold text-foreground' : 'text-primary'
        } ${message ? 'opacity-100' : 'opacity-0'}`}
        role="status"
        aria-live="polite"
        data-testid="status-email-submission"
      >
        {message || ' '}
      </p>
    </form>
  );
}
