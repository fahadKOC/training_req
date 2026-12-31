"use client";

import { useEffect, useRef, useState } from "react";
import { useApp, useReport } from "@/components/app-provider";
import { Button } from "@/components/ui/button";
import { demoClips, demoId, demoMatches, type DemoSection } from "@/lib/demo";

function scrollToSection(section: DemoSection) {
  const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  if (section === "top") window.scrollTo({ top: 0, behavior });
  else document.getElementById(demoId(section))?.scrollIntoView({ behavior, block: "start" });
}

/** Opens the app full screen, plays the recorded explanation and moves the page with it. */
export function DemoButton() {
  const { lang, t } = useApp();
  const { all, dataset, today, settings, resetFilters } = useReport();
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);

  // Leaving the screen stops the sound.
  useEffect(() => () => stopRef.current?.(), []);

  const start = () => {
    stopRef.current?.();
    const clips = demoClips(lang);
    const audio = new Audio();
    let clip = 0;
    let cue = 0;

    const finish = () => {
      audio.pause();
      audio.ontimeupdate = audio.onended = audio.onerror = null;
      document.removeEventListener("fullscreenchange", onFullscreen);
      stopRef.current = null;
      setPlaying(false);
    };
    const fail = () => {
      finish();
      setFailed(true);
    };
    const onFullscreen = () => {
      if (!document.fullscreenElement) finish();
    };
    const runCues = () => {
      const { cues } = clips[clip];
      const share = audio.duration ? audio.currentTime / audio.duration : 0;
      while (cue < cues.length && share >= cues[cue].at) scrollToSection(cues[cue++].section);
    };
    const play = () => {
      cue = 0;
      audio.src = clips[clip].src;
      runCues();
      // Stopping while a recording loads also rejects; that is not a failure.
      audio.play().catch(() => stopRef.current === finish && fail());
    };

    audio.ontimeupdate = runCues;
    audio.onerror = fail;
    audio.onended = () => {
      clip += 1;
      if (clip < clips.length) play();
      else finish();
    };
    document.addEventListener("fullscreenchange", onFullscreen);
    stopRef.current = finish;
    setFailed(false);
    setPlaying(true);
    resetFilters();
    // Some browsers, such as Safari on iPhone, have no full screen. The demo still plays there.
    document.documentElement.requestFullscreen?.().catch(() => {});
    play();
  };

  const stop = () => {
    stopRef.current?.();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  };

  if (!demoMatches(all, dataset.months, today, settings.alertDays)) return null;
  return (
    <div>
      <Button variant="primary" icon="play" disabled={playing} onClick={start}>{t.demo.start}</Button>
      {failed && <p role="alert" className="mt-2 text-sm text-red-800">{t.demo.failed}</p>}
      {playing && (
        <Button icon="close" onClick={stop} className="fixed inset-x-0 bottom-4 z-30 mx-auto w-fit shadow-lg print:hidden">{t.demo.stop}</Button>
      )}
    </div>
  );
}
