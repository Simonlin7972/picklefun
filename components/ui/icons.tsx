import type { ComponentProps, FunctionComponent } from "react";
import { ArrowLeft as ArrowLeftBase } from "@phosphor-icons/react/dist/ssr/ArrowLeft";
import { ClockCounterClockwise as ClockCounterClockwiseBase } from "@phosphor-icons/react/dist/ssr/ClockCounterClockwise";
import { DeviceMobile as DeviceMobileBase } from "@phosphor-icons/react/dist/ssr/DeviceMobile";
import { FloppyDisk as FloppyDiskBase } from "@phosphor-icons/react/dist/ssr/FloppyDisk";
import { PencilSimple as PencilSimpleBase } from "@phosphor-icons/react/dist/ssr/PencilSimple";
import { StopCircle as StopCircleBase } from "@phosphor-icons/react/dist/ssr/StopCircle";
import { Trophy as TrophyBase } from "@phosphor-icons/react/dist/ssr/Trophy";
import { UsersThree as UsersThreeBase } from "@phosphor-icons/react/dist/ssr/UsersThree";
import { ArrowCounterClockwise as ArrowCounterClockwiseBase } from "@phosphor-icons/react/dist/ssr/ArrowCounterClockwise";
import { ArrowsClockwise as ArrowsClockwiseBase } from "@phosphor-icons/react/dist/ssr/ArrowsClockwise";
import { ArrowsLeftRight as ArrowsLeftRightBase } from "@phosphor-icons/react/dist/ssr/ArrowsLeftRight";
import { ArrowUpRight as ArrowUpRightBase } from "@phosphor-icons/react/dist/ssr/ArrowUpRight";
import { BookOpenText as BookOpenTextBase } from "@phosphor-icons/react/dist/ssr/BookOpenText";
import { CaretDown as CaretDownBase } from "@phosphor-icons/react/dist/ssr/CaretDown";
import { CaretLeft as CaretLeftBase } from "@phosphor-icons/react/dist/ssr/CaretLeft";
import { CaretRight as CaretRightBase } from "@phosphor-icons/react/dist/ssr/CaretRight";
import { Check as CheckBase } from "@phosphor-icons/react/dist/ssr/Check";
import { Coffee as CoffeeBase } from "@phosphor-icons/react/dist/ssr/Coffee";
import { DotsThree as DotsThreeBase } from "@phosphor-icons/react/dist/ssr/DotsThree";
import { DotsSixVertical as DotsSixVerticalBase } from "@phosphor-icons/react/dist/ssr/DotsSixVertical";
import { DownloadSimple as DownloadSimpleBase } from "@phosphor-icons/react/dist/ssr/DownloadSimple";
import { Export as ExportBase } from "@phosphor-icons/react/dist/ssr/Export";
import { FileText as FileTextBase } from "@phosphor-icons/react/dist/ssr/FileText";
import { HandTap as HandTapBase } from "@phosphor-icons/react/dist/ssr/HandTap";
import { Info as InfoBase } from "@phosphor-icons/react/dist/ssr/Info";
import { Keyboard as KeyboardBase } from "@phosphor-icons/react/dist/ssr/Keyboard";
import { MapPin as MapPinBase } from "@phosphor-icons/react/dist/ssr/MapPin";
import { MagnifyingGlassPlus as MagnifyingGlassPlusBase } from "@phosphor-icons/react/dist/ssr/MagnifyingGlassPlus";
import { MusicNotes as MusicNotesBase } from "@phosphor-icons/react/dist/ssr/MusicNotes";
import { Pause as PauseBase } from "@phosphor-icons/react/dist/ssr/Pause";
import { ClipboardText as ClipboardTextBase } from "@phosphor-icons/react/dist/ssr/ClipboardText";
import { Play as PlayBase } from "@phosphor-icons/react/dist/ssr/Play";
import { Trash as TrashBase } from "@phosphor-icons/react/dist/ssr/Trash";
import { Timer as TimerBase } from "@phosphor-icons/react/dist/ssr/Timer";
import { Printer as PrinterBase } from "@phosphor-icons/react/dist/ssr/Printer";
import { Question as QuestionBase } from "@phosphor-icons/react/dist/ssr/Question";
import { SkipBack as SkipBackBase } from "@phosphor-icons/react/dist/ssr/SkipBack";
import { SkipForward as SkipForwardBase } from "@phosphor-icons/react/dist/ssr/SkipForward";
import { Ruler as RulerBase } from "@phosphor-icons/react/dist/ssr/Ruler";
import { SpeakerHigh as SpeakerHighBase } from "@phosphor-icons/react/dist/ssr/SpeakerHigh";
import { SpeakerSlash as SpeakerSlashBase } from "@phosphor-icons/react/dist/ssr/SpeakerSlash";
import { Sparkle as SparkleBase } from "@phosphor-icons/react/dist/ssr/Sparkle";
import { Star as StarBase } from "@phosphor-icons/react/dist/ssr/Star";
import { Translate as TranslateBase } from "@phosphor-icons/react/dist/ssr/Translate";
import { X as XBase } from "@phosphor-icons/react/dist/ssr/X";

/**
 * The site's icons: Phosphor (phosphoricons.com) in its duotone weight, which lays a
 * faint fill under the outline in the same colour. They take `currentColor`, so a
 * text colour class tints them, and size from a width and height class. Each is
 * decorative unless given its own label.
 */
type PhosphorIcon = typeof PlayBase;
export type Icon = FunctionComponent<ComponentProps<PhosphorIcon>>;

function duotone(Base: PhosphorIcon, name: string, weight: "duotone" | "regular" = "duotone"): Icon {
  const Duotone: Icon = (props) => <Base weight={weight} aria-hidden={props["aria-label"] ? undefined : true} {...props} />;
  Duotone.displayName = name;
  return Duotone;
}

export const ArrowLeft = duotone(ArrowLeftBase, "ArrowLeft", "regular");
export const ClockCounterClockwise = duotone(ClockCounterClockwiseBase, "ClockCounterClockwise");
export const DeviceMobile = duotone(DeviceMobileBase, "DeviceMobile");
export const FloppyDisk = duotone(FloppyDiskBase, "FloppyDisk");
export const PencilSimple = duotone(PencilSimpleBase, "PencilSimple");
export const StopCircle = duotone(StopCircleBase, "StopCircle");
export const Trophy = duotone(TrophyBase, "Trophy");
export const UsersThree = duotone(UsersThreeBase, "UsersThree");
export const ArrowCounterClockwise = duotone(ArrowCounterClockwiseBase, "ArrowCounterClockwise");
export const ArrowsClockwise = duotone(ArrowsClockwiseBase, "ArrowsClockwise");
export const ArrowsLeftRight = duotone(ArrowsLeftRightBase, "ArrowsLeftRight");
export const ArrowUpRight = duotone(ArrowUpRightBase, "ArrowUpRight", "regular");
export const BookOpenText = duotone(BookOpenTextBase, "BookOpenText");
// Duotone fills in the chevrons and sets the tick, the cross, the dots and the download arrow on a
// square; these marks read better as bare lines.
export const ChevronDown = duotone(CaretDownBase, "ChevronDown", "regular");
export const ChevronLeft = duotone(CaretLeftBase, "ChevronLeft", "regular");
export const ChevronRight = duotone(CaretRightBase, "ChevronRight", "regular");
export const Check = duotone(CheckBase, "Check", "regular");
export const ClipboardText = duotone(ClipboardTextBase, "ClipboardText");
export const Coffee = duotone(CoffeeBase, "Coffee");
export const DotsThree = duotone(DotsThreeBase, "DotsThree", "regular");
/** The grip on a row you can drag to put the list in order. */
export const Grip = duotone(DotsSixVerticalBase, "Grip", "regular");
export const DownloadSimple = duotone(DownloadSimpleBase, "DownloadSimple", "regular");
export const Export = duotone(ExportBase, "Export");
export const FileText = duotone(FileTextBase, "FileText");
export const HandTap = duotone(HandTapBase, "HandTap");
export const Info = duotone(InfoBase, "Info");
export const Keyboard = duotone(KeyboardBase, "Keyboard");
export const MapPin = duotone(MapPinBase, "MapPin");
export const MagnifyingGlassPlus = duotone(MagnifyingGlassPlusBase, "MagnifyingGlassPlus");
export const MusicNotes = duotone(MusicNotesBase, "MusicNotes");
export const Pause = duotone(PauseBase, "Pause");
export const Play = duotone(PlayBase, "Play");
export const Printer = duotone(PrinterBase, "Printer");
export const Timer = duotone(TimerBase, "Timer");
export const Question = duotone(QuestionBase, "Question");
export const Ruler = duotone(RulerBase, "Ruler");
export const SkipBack = duotone(SkipBackBase, "SkipBack");
export const SkipForward = duotone(SkipForwardBase, "SkipForward");
export const SpeakerHigh = duotone(SpeakerHighBase, "SpeakerHigh");
export const SpeakerSlash = duotone(SpeakerSlashBase, "SpeakerSlash");
export const Sparkle = duotone(SparkleBase, "Sparkle");
/** A level's star: pass weight="fill" for one earned. */
export const Star = duotone(StarBase, "Star");
export const Translate = duotone(TranslateBase, "Translate");
export const Trash = duotone(TrashBase, "Trash");
export const X = duotone(XBase, "X", "regular");
