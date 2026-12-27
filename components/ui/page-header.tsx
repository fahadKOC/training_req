export function PageHeader({ title, intro, actions }: {
  title: string; intro: string; actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold text-balance">{title}</h1>
        <p className="mt-1 text-sm text-muted">{intro}</p>
      </div>
      {actions && <div className="flex flex-wrap gap-2 print:hidden">{actions}</div>}
    </div>
  );
}
