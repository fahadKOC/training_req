export const Swatch = ({ color }: { color: string }) => (
  <span aria-hidden className="inline-block size-2.5 shrink-0 rounded-xs" style={{ background: color }} />
);
