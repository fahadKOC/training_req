/** The notes of a contract as text, keeping its line breaks. A dash means there are none. */
export function NoteText({ value }: { value?: string }) {
  return value ? <bdi className="whitespace-pre-line wrap-anywhere">{value}</bdi> : <span className="text-muted">–</span>;
}
