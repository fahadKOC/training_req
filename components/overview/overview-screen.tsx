"use client";

import { useApp } from "@/components/app-provider";
import { ContractBars } from "@/components/charts/contract-bars";
import { ContractTimeline } from "@/components/charts/contract-timeline";
import { MonthlyChart } from "@/components/charts/monthly-chart";
import { PageHeader } from "@/components/ui/page-header";
import { demoId } from "@/lib/demo";
import { ContractTable } from "./contract-table";
import { DemoButton } from "./demo-button";
import { ExpiryAlert } from "./expiry-alert";
import { FilterBar } from "./filter-bar";
import { StatCards } from "./stat-cards";

export function OverviewScreen() {
  const { lang, t } = useApp();
  return (
    <>
      <PageHeader title={t.appName} intro={t.overviewIntro} actions={<DemoButton key={lang} />} />
      <ExpiryAlert />
      <FilterBar />
      <StatCards />
      <div id={demoId("charts")} className="grid scroll-mt-28 grid-cols-1 gap-5 xl:grid-cols-3">
        <MonthlyChart className="xl:col-span-2" />
        <ContractBars />
      </div>
      <div id={demoId("timeline")} className="scroll-mt-28"><ContractTimeline /></div>
      <div id={demoId("details")} className="scroll-mt-28"><ContractTable /></div>
    </>
  );
}
