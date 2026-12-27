"use client";

import { useRef } from "react";
import { useApp } from "@/components/app-provider";
import { Icon } from "@/components/ui/icon";
import { SidebarContent } from "./sidebar";

export function MobileMenu() {
  const { t } = useApp();
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  return (
    <div className="lg:hidden">
      <button type="button" aria-label={t.openMenu} onClick={() => dialog.current?.showModal()}
        className="grid size-10 place-items-center rounded-md hover:bg-slate-100">
        <Icon name="menu" />
      </button>
      <dialog ref={dialog} aria-label={t.mainMenu} onClick={(e) => e.target === e.currentTarget && close()}
        className="fixed inset-y-0 start-0 end-auto m-0 h-dvh max-h-none w-72 max-w-[85vw] backdrop:bg-navy/50">
        <SidebarContent onNavigate={close} action={
          <button type="button" aria-label={t.closeMenu} onClick={close}
            className="grid size-10 place-items-center rounded-md outline-white hover:bg-white/10">
            <Icon name="close" />
          </button>
        } />
      </dialog>
    </div>
  );
}
