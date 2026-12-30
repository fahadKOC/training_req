import { Icon, type IconName } from "./icon";

const styles = {
  primary: "bg-brand text-white hover:bg-navy",
  secondary: "border border-slate-300 bg-white text-navy hover:bg-slate-50",
  danger: "bg-red-700 text-white hover:bg-red-800",
};

export function Button({
  variant = "secondary", icon, children, className = "", ...props
}: React.ComponentProps<"button"> & { variant?: keyof typeof styles; icon?: IconName }) {
  return (
    <button type="button" {...props}
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:opacity-60 ${styles[variant]} ${className}`}>
      {icon && <Icon name={icon} className="size-4" />}
      {children}
    </button>
  );
}
