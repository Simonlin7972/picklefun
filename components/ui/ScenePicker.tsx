"use client";

import { SCENE_LIST, SCENES } from "@/lib/scenes";
import { useApp } from "@/lib/store";
import type { Bilingual } from "@/lib/zones";
import { ChevronDown } from "./icons";
import { glassTrigger, Menu, MenuItem, SheetMenu } from "./primitives";
import { tr } from "@/lib/i18n";
import { useLang } from "../useLang";

const LABEL: Bilingual = { zh: "場景", en: "Location", ja: "場所", vi: "Địa điểm", es: "Lugar", ko: "장소" };
const CLOSE: Bilingual = { zh: "關閉", en: "Close", ja: "閉じる", vi: "Đóng", es: "Cerrar", ko: "닫기" };

function Chevron({ open }: { open: boolean }) {
  return <ChevronDown className={`h-4 w-4 shrink-0 text-ink-secondary transition-transform ${open ? "rotate-180" : ""}`} />;
}

/** Every court, the one in use picked. With `keepOpen` the list stays up after a pick, to try another. */
function SceneRows({ keepOpen = false }: { keepOpen?: boolean }) {
  const lang = useLang();
  const scene = useApp((s) => s.scene);
  const setScene = useApp((s) => s.setScene);
  return SCENE_LIST.map((s) => (
    <MenuItem key={s.id} selected={s.id === scene} keepOpen={keepOpen} onSelect={() => setScene(s.id)}>
      {tr(s.name, lang)}
    </MenuItem>
  ));
}

/** The location menu: a pill like the other top-bar controls, opening a list of courts. */
export function ScenePicker() {
  const lang = useLang();
  const scene = useApp((s) => s.scene);
  return (
    <Menu
      kind="listbox"
      label={tr(LABEL, lang)}
      closeLabel={tr(CLOSE, lang)}
      caption
      panelClassName="min-w-48"
      button={(props, open) => (
        <button
          {...props}
          aria-label={`${tr(LABEL, lang)}: ${tr(SCENES[scene].name, lang)}`}
          className={`flex h-10 items-center gap-2 rounded-full pl-4 pr-3 text-sm font-medium pointer-coarse:h-11 ${glassTrigger(open)}`}
        >
          <span className="whitespace-nowrap">{tr(SCENES[scene].name, lang)}</span>
          <Chevron open={open} />
        </button>
      )}
    >
      <SceneRows />
    </Menu>
  );
}

/**
 * The same list of courts in a sheet, for a phone, whose top bar has no room for the button.
 * It stays up after a pick, with the court changing above it, so one location after another can be
 * tried; ✕ or a tap on the court goes back to the menu.
 */
export function SceneSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const lang = useLang();
  return (
    <SheetMenu kind="listbox" open={open} onClose={onClose} label={tr(LABEL, lang)} closeLabel={tr(CLOSE, lang)}>
      <SceneRows keepOpen />
    </SheetMenu>
  );
}
