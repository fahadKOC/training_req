export function StatCard({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="min-w-0 rounded-lg border border-line bg-white p-4 sm:p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-xl font-semibold wrap-break-word sm:text-2xl">{value}</p>
      <p className="mt-1 text-sm text-muted">{note}</p>
    </div>
  );
}
