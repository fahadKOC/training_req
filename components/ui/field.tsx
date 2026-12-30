export const controlClass =
  "min-h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-navy";

export function SelectField({ label, value, options, onChange, className = "" }: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <label className={`block min-w-0 ${className}`}>
      <span className="mb-1 block text-sm text-muted">{label}</span>
      <select className={controlClass} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

interface LabelledProps {
  label: string;
  hint?: string;
  invalid?: boolean;
}

function Labelled({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

const inputClass = `${controlClass} aria-invalid:border-red-700`;

export function TextField({ label, hint, invalid, ...props }: LabelledProps & React.ComponentProps<"input">) {
  return (
    <Labelled label={label} hint={hint}>
      <input type="text" {...props} aria-invalid={invalid || undefined} className={inputClass} />
    </Labelled>
  );
}

export function TextAreaField({ label, hint, invalid, ...props }: LabelledProps & React.ComponentProps<"textarea">) {
  return (
    <Labelled label={label} hint={hint}>
      <textarea {...props} aria-invalid={invalid || undefined} className={inputClass} />
    </Labelled>
  );
}
