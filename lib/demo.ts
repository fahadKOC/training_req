import { getStatus, isInForce, sumAll } from "./contracts";
import type { Contract, Lang } from "./types";

/** The parts of the overview screen that the demo scrolls to. */
export type DemoSection = "top" | "charts" | "timeline" | "details";

/** One recording. Each cue moves the page when that share of the recording has played. */
export interface DemoClip {
  src: string;
  cues: { at: number; section: DemoSection }[];
}

export const demoId = (section: DemoSection) => `demo-${section}`;

export const demoClips = (lang: Lang): DemoClip[] => [
  { src: `/demo/${lang}/intro.wav`, cues: [{ at: 0, section: "top" }] },
  { src: `/demo/${lang}/overview.wav`, cues: [] },
  {
    src: `/demo/${lang}/charts.wav`,
    cues: [{ at: 0, section: "charts" }, { at: 0.48, section: "timeline" }, { at: 0.72, section: "details" }],
  },
  { src: `/demo/${lang}/closing.wav`, cues: [{ at: 0, section: "top" }] },
];

/** The recordings say fixed numbers, so the demo is only offered while the screen shows the same ones. */
export function demoMatches(contracts: Contract[], months: string[], today: string, alertDays: number) {
  const expiring = contracts.filter((c) => getStatus(c, today, alertDays) === "expiring");
  return contracts.length === 3 && months.length === 18
    && contracts.every((c) => isInForce(c, today))
    && sumAll(contracts, months) === 1_619_650
    && expiring.length === 1 && expiring[0].expiry === "2027-02-28";
}
