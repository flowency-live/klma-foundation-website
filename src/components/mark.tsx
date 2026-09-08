/** The KLMA wordmark: boxed K plus the stacked name. */
export function Mark() {
  return (
    <div className="flex items-center gap-3" data-testid="brand-mark">
      <span
        className="grid size-9 shrink-0 place-items-center border-2 border-foreground font-display text-2xl leading-none"
        aria-hidden="true"
      >
        K
      </span>
      <span className="font-label text-[.67rem] font-semibold leading-[1.08] tracking-[.13em]">
        KLMA
        <br />
        FOUNDATION
      </span>
    </div>
  );
}
