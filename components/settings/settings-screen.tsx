"use client";

import { useApp, useReport } from "@/components/app-provider";
import { SelectField, controlClass } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/page-header";
import { todayIso } from "@/lib/contracts";
import { setState } from "@/lib/store";
import type { Lang, Settings } from "@/lib/types";
import { SettingRow } from "./setting-row";

export function SettingsScreen() {
  const { lang, setLang, t, f } = useApp();
  const { dataset, settings } = useReport();
  const s = t.settings;
  const update = (patch: Partial<Settings>) => setState({ settings: { ...settings, ...patch } });
  return (
    <>
      <PageHeader title={t.nav.settings} intro={s.intro} />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <SettingRow title={s.language} hint={s.languageHint}>
          <SelectField label={s.language} value={lang} onChange={(v) => setLang(v as Lang)}
            options={[{ value: "en", label: "English" }, { value: "ar", label: "العربية" }]} />
        </SettingRow>
        <SettingRow title={s.alert} hint={s.alertHint}>
          <SelectField label={s.alert} value={String(settings.alertDays)} onChange={(v) => update({ alertDays: +v })}
            options={[30, 60, 90, 180].map((d) => ({ value: String(d), label: f.days(d) }))} />
        </SettingRow>
        <SettingRow title={s.date} hint={s.dateHint}>
          <SelectField label={s.date} value={settings.reportDate ? "fixed" : "today"}
            onChange={(v) => update({ reportDate: v === "fixed" ? todayIso() : null })}
            options={[{ value: "today", label: s.useToday }, { value: "fixed", label: s.useFixed }]} />
          {settings.reportDate && (
            <label className="mt-3 block">
              <span className="mb-1 block text-sm text-muted">{s.fixed}</span>
              <input type="date" className={controlClass} value={settings.reportDate}
                onChange={(e) => e.target.value && update({ reportDate: e.target.value })} />
            </label>
          )}
        </SettingRow>
        <SettingRow title={s.data} hint={s.dataHint}>
          <p className="text-sm">{dataset.fileName === null ? t.sampleData : s.lastFile(`\u2068${dataset.fileName}\u2069`)}</p>
        </SettingRow>
      </div>
    </>
  );
}
