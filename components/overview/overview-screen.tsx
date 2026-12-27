"use client";

import { useApp } from "@/components/app-provider";
import { ContractBars } from "@/components/charts/contract-bars";
import { ContractTimeline } from "@/components/charts/contract-timeline";
import { MonthlyChart } from "@/components/charts/monthly-chart";
import { PageHeader } from "@/components/ui/page-header";
import { ContractTable } from "./contract-table";
import { ExpiryAlert } from "./expiry-alert";
import { FilterBar } from "./filter-bar";
import { StatCards } from "./stat-cards";

export function OverviewScreen() {
  const { t } = useApp();
  return (
    <>
      <PageHeader title={t.appName} intro={t.overviewIntro} />
      <ExpiryAlert />
      <FilterBar />
      <StatCards />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <MonthlyChart className="xl:col-span-2" />
        <ContractBars />
      </div>
      <ContractTimeline />
      <ContractTable />
    </>
  );
}
