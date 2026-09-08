import { Mark } from '@/components/mark';
import { Marquee } from '@/components/marquee';
import { Reveal } from '@/components/reveal';
import { SignupForm } from '@/components/signup-form';

const principles = [
  {
    number: '01',
    title: 'The rooms',
    copy: 'Grassroots means the corner of the pub.',
    note: 'The low ceiling. The sticky floor. The room that knows every chorus.',
  },
  {
    number: '02',
    title: 'The rule',
    copy: 'Nobody pays to be found.',
    note: 'No pay-to-play. No gatekeeping disguised as a platform.',
  },
  {
    number: '03',
    title: 'The measure',
    copy: 'Success is people through the door.',
    note: 'One more person in the room is a meaningful result.',
  },
] as const;

export default function App() {
  return (
    <div className="klma-page">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:border-2 focus:border-foreground focus:bg-background focus:px-4 focus:py-2 focus:font-label focus:text-[.7rem] focus:uppercase focus:tracking-[.13em]"
      >
        Skip to content
      </a>

      <header
        className="relative z-10 mx-auto flex max-w-[1500px] items-center justify-between border-b-2 border-foreground px-5 py-5 sm:px-8 lg:px-12"
        data-testid="site-header"
      >
        <Mark />
        <nav
          className="hidden items-center gap-8 font-label text-[.67rem] font-semibold uppercase tracking-[.16em] sm:flex"
          aria-label="Main"
        >
          <a className="arrow-link flex items-center gap-2" href="#why" data-testid="link-why">
            Why this matters <span aria-hidden="true">↘</span>
          </a>
          <a
            className="arrow-link flex items-center gap-2"
            href="#principles"
            data-testid="link-principles"
          >
            Our principles <span aria-hidden="true">↘</span>
          </a>
        </nav>
        <a
          className="border-2 border-foreground px-3 py-2 font-label text-[.65rem] font-semibold uppercase tracking-[.13em] transition-colors hover:bg-foreground hover:text-background"
          href="#join"
          data-testid="link-join"
        >
          Join the list
        </a>
      </header>

      <main id="main">
        <section
          className="hero-grid relative mx-auto min-h-[min(780px,calc(100dvh-79px))] max-w-[1500px] px-5 pb-16 pt-14 sm:px-8 sm:pt-20 lg:px-12 lg:pb-24"
          aria-labelledby="hero-heading"
        >
          <div className="flex items-start justify-between gap-5">
            <p className="max-w-[290px] font-label text-[.68rem] font-semibold uppercase leading-[1.45] tracking-[.12em] sm:max-w-[340px] sm:text-[.76rem]">
              For the rooms where
              <br className="hidden sm:block" /> live music actually happens
            </p>
            <p className="hidden max-w-[170px] text-right font-label text-[.62rem] uppercase leading-[1.5] tracking-[.12em] sm:block">
              A public invitation
              <br />
              to keep showing up
            </p>
          </div>

          <div className="relative mt-24 sm:mt-32 lg:mt-28">
            <p className="mb-4 font-label text-[.68rem] uppercase tracking-[.17em] text-primary sm:text-[.75rem]">
              A foundation for what comes next
            </p>
            <h1
              id="hero-heading"
              className="hero-title font-display font-extrabold"
              data-testid="text-hero-heading"
            >
              Keep <em>LIVE</em>
              <br />
              Music <em>ALIVE.</em>
            </h1>
            <div className="mt-14 flex max-w-[850px] flex-col gap-7 sm:mt-16 sm:flex-row sm:items-end sm:justify-between">
              <p className="max-w-[480px] text-[1.08rem] leading-[1.38] sm:text-[1.2rem]">
                Pubs, clubs, social clubs and back rooms — where bands play to thirty people on a
                Tuesday. Those rooms are closing. We&rsquo;re here to keep them open.
              </p>
              <div className="flex shrink-0 items-center gap-4 font-label text-[.64rem] uppercase tracking-[.14em]">
                <span
                  className="grid size-10 place-items-center border-2 border-primary text-xl text-primary"
                  aria-hidden="true"
                >
                  ↓
                </span>
                <span>
                  Scroll to
                  <br />
                  find out why
                </span>
              </div>
            </div>
          </div>

          <div
            className="absolute bottom-7 right-5 hidden size-28 items-center justify-center border-2 border-primary text-center font-label text-[.56rem] font-semibold uppercase leading-[1.2] tracking-[.11em] text-primary sm:flex lg:right-12"
            role="img"
            aria-label="Forming in 2026"
          >
            <span
              className="stamp absolute inset-2 flex items-center justify-center"
              aria-hidden="true"
            >
              FORMING
              <br />
              2026
            </span>
          </div>
        </section>

        <Marquee />

        <section
          id="why"
          className="mx-auto grid max-w-[1500px] gap-14 border-b-2 border-foreground px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[.8fr_1.2fr] lg:gap-20 lg:px-12 lg:py-36"
          aria-labelledby="why-heading"
        >
          <Reveal>
            <p className="font-label text-[.67rem] font-semibold uppercase tracking-[.14em] text-primary">
              01 / The situation
            </p>
            <h2
              id="why-heading"
              className="mt-5 max-w-[470px] font-display text-[clamp(3.3rem,7vw,7rem)] font-extrabold uppercase leading-[.92] tracking-[.02em]"
            >
              The room
              <br />
              <span className="text-primary">is the point.</span>
            </h2>
          </Reveal>
          <Reveal delay={1} className="flex flex-col justify-end">
            <p className="max-w-[640px] font-display text-[clamp(1.8rem,3.5vw,3.5rem)] font-bold uppercase leading-[1.02] tracking-[.02em]">
              Before the stage lights, the streams and the sold-out signs, there is a room.
            </p>
            <div className="mt-9 grid max-w-[630px] gap-8 border-t-2 border-foreground pt-7 sm:grid-cols-2">
              <p className="text-[.98rem] leading-[1.45]">
                A room with a low ceiling and a short stage. A room where a new band can be loud,
                strange and unproven. A room where the regulars make space.
              </p>
              <p className="text-[.98rem] leading-[1.45]">
                KLMA Foundation is forming to back those rooms — the places that make a local music
                scene feel like a scene.
              </p>
            </div>
          </Reveal>
        </section>

        <Marquee reverse />

        <section
          id="principles"
          className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-36"
          aria-labelledby="principles-heading"
        >
          <Reveal>
            <div className="mb-12 flex items-end justify-between gap-6 border-b-2 border-foreground pb-5">
              <h2
                id="principles-heading"
                className="font-display text-[clamp(3.3rem,7vw,7rem)] font-extrabold uppercase leading-[.92] tracking-[.02em]"
              >
                Three things
                <br />
                <span className="text-primary">we know.</span>
              </h2>
              <span className="hidden font-label text-[.65rem] uppercase tracking-[.15em] sm:block">
                The working principles
              </span>
            </div>
          </Reveal>

          {principles.map((principle, index) => (
            <Reveal key={principle.number} delay={(index + 1) as 1 | 2 | 3}>
              <article
                className="principle-row grid gap-6 border-b-2 border-foreground px-0 py-8 sm:grid-cols-[100px_1fr_1fr] sm:items-start sm:gap-8 sm:py-10"
                data-testid={`principle-${principle.number}`}
              >
                <p className="principle-index font-label text-[.75rem] font-semibold tracking-[.1em] text-primary">
                  {principle.number}
                </p>
                <div>
                  <h3 className="font-display text-[clamp(2.1rem,4vw,4rem)] font-extrabold uppercase leading-none tracking-[.02em]">
                    {principle.title}
                  </h3>
                  <p className="mt-3 font-display text-[1.35rem] leading-[1.05] sm:text-[1.65rem]">
                    {principle.copy}
                  </p>
                </div>
                <p className="max-w-[300px] text-[.96rem] leading-[1.42] sm:justify-self-end">
                  {principle.note}
                </p>
              </article>
            </Reveal>
          ))}
        </section>

        <section
          id="join"
          className="border-y-2 border-foreground bg-secondary text-foreground"
          aria-labelledby="join-heading"
        >
          <div className="mx-auto grid max-w-[1500px] gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1.05fr_.95fr] lg:gap-20 lg:px-12 lg:py-36">
            <Reveal>
              <p className="font-label text-[.67rem] font-semibold uppercase tracking-[.14em] text-primary">
                02 / The invitation
              </p>
              <h2
                id="join-heading"
                className="mt-6 max-w-[680px] font-display text-[clamp(4rem,8vw,8.5rem)] font-extrabold uppercase leading-[.92] tracking-[.02em]"
              >
                We&rsquo;re
                <br />
                <span className="text-primary">forming.</span>
              </h2>
              <p className="mt-10 max-w-[540px] font-display text-[clamp(1.65rem,2.8vw,2.7rem)] font-bold uppercase leading-[1.02] tracking-[.02em]">
                Come and help.
              </p>
            </Reveal>
            <Reveal delay={1} className="flex flex-col justify-end">
              <p className="max-w-[470px] text-[1.05rem] leading-[1.4]">
                Founding members: local groups, venues, artists, people who turn up.
              </p>
              <SignupForm />
            </Reveal>
          </div>
        </section>
      </main>

      <footer
        className="mx-auto max-w-[1500px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12"
        data-testid="site-footer"
      >
        <div className="grid gap-12 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <Mark />
            <p className="mt-8 font-display text-[clamp(2rem,4vw,4rem)] font-extrabold leading-[.9] tracking-[.02em]">
              Keep showing up.
              <br />
              Keep <span className="text-primary">LIVE</span> Music{' '}
              <span className="text-primary">ALIVE.</span>
            </p>
          </div>
          <div className="flex flex-col gap-5 sm:items-end">
            <p className="font-label text-[.68rem] uppercase tracking-[.13em]">
              A not-for-profit, forming 2026
            </p>
            <a
              className="arrow-link flex items-center gap-2 font-label text-[.68rem] uppercase tracking-[.13em]"
              href="#main"
              data-testid="link-back-to-top"
            >
              Back to the top <span aria-hidden="true">↑</span>
            </a>
          </div>
        </div>
        <div className="mt-14 flex flex-col justify-between gap-3 border-t-2 border-foreground pt-4 font-label text-[.59rem] uppercase tracking-[.12em] sm:flex-row">
          <span>For musicians, venues &amp; people who turn up</span>
          <span>KLMA / 2026</span>
        </div>
      </footer>
    </div>
  );
}
