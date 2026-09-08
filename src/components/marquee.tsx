const PHRASE = 'LIVE MUSIC BELONGS HERE';

/**
 * Scrolling band between sections.
 *
 * The track is duplicated because the keyframe translates by -50%: the
 * second copy is what fills the gap as the first scrolls away. Change the
 * copy count and you must change the keyframe in index.css to match.
 */
export function Marquee({ reverse = false }: { reverse?: boolean }) {
  return (
    <div
      className="overflow-hidden border-y-2 border-foreground bg-primary py-3 text-background"
      role="presentation"
    >
      <div className={`marquee-track ${reverse ? 'reverse' : ''}`} aria-hidden="true">
        {[0, 1, 2, 3].map((item) => (
          <span
            className="marquee-word font-label text-[clamp(.8rem,1.3vw,1.05rem)] font-bold tracking-[.18em]"
            key={item}
          >
            {PHRASE}
          </span>
        ))}
      </div>
    </div>
  );
}
