import { Card } from "@/components/ui/card";

export function SettingRow({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return <Card title={title} hint={hint}><div className="max-w-sm">{children}</div></Card>;
}
