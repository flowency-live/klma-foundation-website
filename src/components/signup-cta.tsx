import { site } from '@/site.config';

/**
 * Join CTA.
 *
 * Deliberately a mailto link, not a form. A form needs somewhere to POST to,
 * and there is no backend yet — a form that silently discards addresses is
 * worse than no form. This gets the page live today and collects real
 * addresses in a real inbox.
 *
 * When the SNS-backed endpoint exists, swap this component for a form that
 * posts to it. Nothing else on the page needs to change.
 */
export function SignupCta() {
  const subject = encodeURIComponent("I'm in");
  const body = encodeURIComponent(
    [
      "I'd like to hear what happens next with KLMA Foundation.",
      '',
      'Name:',
      'Where you are:',
      'Venue / band / just someone who turns up:',
    ].join('\n'),
  );

  return (
    <div className="mt-10 max-w-[540px]">
      <p className="font-label text-[.64rem] uppercase tracking-[.15em]">
        Email us and we&rsquo;ll tell you what happens next.
      </p>

      <a
        className="group mt-4 flex flex-wrap items-center justify-between gap-4 border-b-2 border-foreground py-4 transition-colors hover:border-primary"
        href={`mailto:${site.contactEmail}?subject=${subject}&body=${body}`}
        data-testid="link-join-email"
      >
        <span className="min-w-0 break-all font-display text-[clamp(1.1rem,2.2vw,1.6rem)] font-bold uppercase">
          {site.contactEmail}
        </span>
        <span className="shrink-0 bg-primary px-4 py-3 font-label text-[.65rem] font-semibold uppercase tracking-[.1em] text-background transition-colors group-hover:bg-foreground">
          I&rsquo;m in →
        </span>
      </a>

      <p className="mt-4 font-label text-[.62rem] uppercase leading-[1.5] tracking-[.1em] opacity-70">
        No list, no newsletter platform, no tracking. Just a reply from a person.
      </p>
    </div>
  );
}
