// When a message under the stage stops being true. Every notice and error the record bar can show is
// matched here with the state that makes it stale, so a message never outlives its reason (tested in
// notice-core.test.ts). Informational notices also go away by themselves after a while.
// A message is kept in the language it was shown in, so match it against every dictionary.
import type { RecordMode } from "@shared/types";
import { messageTemplates, tIn, type Key } from "../../../shared/i18n";
import { needsScreen } from "./layout-core";

/** The English forms (what the tests and the logs read); show them with t() of the same key. */
export const PICK_NOTICE = tIn("en", "record.notice.pick");
export const WINDOW_CLOSED_NOTICE = tIn("en", "record.notice.windowClosed");
export const NAME_CARD_NOTICE = tIn("en", "record.notice.nameCard");
export const SAVED_NOTICE = tIn("en", "record.notice.saved");

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const cache = new Map<string, RegExp>();
/** A template as a pattern: every {variable} matches anything. */
const pattern = (tpl: string) => {
  let re = cache.get(tpl);
  if (!re) { re = new RegExp(`^${tpl.split(/\{\w+\}/).map(esc).join("[\\s\\S]*?")}$`); cache.set(tpl, re); }
  return re;
};
const is = (msg: string, ...keys: Key[]) => keys.some((k) => messageTemplates(k).some((f) => pattern(f).test(msg)));
export const isRecordingFolderProblem = (msg: string) => is(msg, "record.notice.folderMissing", "record.notice.folderReadonly");

export interface MessageState {
  mode: RecordMode;
  sourceId: string | null;
  status: "idle" | "countdown" | "recording" | "paused" | "stopping";
  /** the recordings folder is usable (null: not known yet) */
  folderOk: boolean | null;
  /** the name card is switched on */
  nameCard: boolean;
}

/** Whether a message no longer applies. */
export function isStale(msg: string, s: MessageState): boolean {
  const screenGone = !needsScreen(s.mode) || !!s.sourceId;
  if (is(msg, "record.notice.pick", "record.notice.windowClosed", "record.notice.windowClosedShort")) return screenGone;
  if (is(msg, "record.picker.captureFailed")) return screenGone;
  if (isRecordingFolderProblem(msg)) return s.folderOk === true;
  // about the take that was running: once it has ended the message has no subject
  if (is(msg, "record.notice.noComputerSound", "record.notice.noComputerSoundWhy", "record.disk.minutes", "record.disk.low")) {
    return s.status === "idle";
  }
  if (is(msg, "record.notice.nameCard")) return s.nameCard;
  return false;
}

/** How long an informational notice stays (ms); null = until dismissed or stale. Errors never time out. */
export function noticeLifetimeMs(msg: string): number | null {
  if (is(msg, "record.notice.saved")) return 12_000;
  if (is(msg, "record.notice.nameCard")) return 8_000;
  if (is(msg, "shell.recovered")) return 20_000;
  return null;
}
