/**
 * The only place interface icons come from.
 *
 * Phosphor in its bold cut, which holds its own next to Anek's heavy weights.
 * Names describe what the app calls things, so call sites never depend on the
 * icon library. Trades use <ToolArt/> instead; see DESIGN.md.
 */
import { createElement, forwardRef, type ComponentType } from "react";
import type { Icon as PhosphorIcon, IconProps as PhosphorProps } from "@phosphor-icons/react";
import {
  ArrowClockwiseIcon, ArrowCounterClockwiseIcon, ArrowLeftIcon, ArrowRightIcon, ArrowSquareOutIcon,
  ArrowUpRightIcon, BellIcon, BellRingingIcon, BookmarkSimpleIcon, BroadcastIcon, BroomIcon, BuildingsIcon,
  CalendarBlankIcon, CameraIcon, CaretDownIcon, CaretLeftIcon, CaretRightIcon, CaretUpIcon, ChatCircleTextIcon,
  CheckIcon, CheckCircleIcon, ChecksIcon, CircleNotchIcon, ClipboardTextIcon, ClockIcon, CompassIcon, CreditCardIcon,
  CrosshairIcon, CurrencyInrIcon, DropIcon, EnvelopeSimpleIcon, EyeIcon, FileMagnifyingGlassIcon, FileTextIcon,
  FireIcon, FlagIcon, FunnelSimpleIcon, GaugeIcon, GearSixIcon, GlobeHemisphereEastIcon, HammerIcon, HeartIcon,
  HouseIcon, IdentificationCardIcon, ImageIcon as PhImageIcon, InfoIcon, LightningIcon, ListIcon, ListChecksIcon,
  LockKeyIcon, MagnifyingGlassIcon, MapPinIcon, MedalIcon, MicrophoneIcon, MinusIcon, MoonIcon, NavigationArrowIcon,
  NotebookIcon, PaintRollerIcon, PaperPlaneRightIcon, PauseIcon, PencilSimpleIcon, PhoneIcon, PlayIcon, PlusIcon, PlusCircleIcon,
  PrinterIcon, QuestionIcon, ReceiptIcon, ScalesIcon, ScrollIcon, SealCheckIcon, ShareNetworkIcon, ShieldIcon,
  ShieldCheckIcon, ShieldWarningIcon, SidebarSimpleIcon, SignInIcon, SignOutIcon, SlidersHorizontalIcon, SmileyIcon,
  SpeakerHighIcon, StarIcon, StopIcon, SunIcon, TargetIcon, TelevisionIcon, TranslateIcon, TrashIcon, TrayIcon,
  TrendDownIcon, TrendUpIcon, UploadSimpleIcon, UserIcon, UserCheckIcon, UserMinusIcon, UserPlusIcon, UsersIcon,
  VanIcon, WalletIcon, WarningIcon, WarningCircleIcon, WifiSlashIcon, WrenchIcon, XIcon, XCircleIcon,
} from "@phosphor-icons/react/dist/ssr";

export type IconProps = PhosphorProps;
export type IconType = ComponentType<IconProps>;

function bold(Glyph: PhosphorIcon, name: string): IconType {
  const Wrapped = forwardRef<SVGSVGElement, PhosphorProps>((props, ref) =>
    createElement(Glyph, { weight: "bold", size: "1em", "aria-hidden": props["aria-label"] ? undefined : true, ...props, ref })
  );
  Wrapped.displayName = name;
  return Wrapped as unknown as IconType;
}

export const AlertCircle = bold(WarningCircleIcon, "AlertCircle");
export const AlertTriangle = bold(WarningIcon, "AlertTriangle");
export const ArrowLeft = bold(ArrowLeftIcon, "ArrowLeft");
export const ArrowRight = bold(ArrowRightIcon, "ArrowRight");
export const ArrowUpRight = bold(ArrowUpRightIcon, "ArrowUpRight");
export const Award = bold(MedalIcon, "Award");
export const Bell = bold(BellIcon, "Bell");
export const BellRing = bold(BellRingingIcon, "BellRing");
export const Bookmark = bold(BookmarkSimpleIcon, "Bookmark");
export const Briefcase = bold(ListChecksIcon, "Briefcase");
export const Broom = bold(BroomIcon, "Broom");
export const Building2 = bold(BuildingsIcon, "Building2");
export const Calendar = bold(CalendarBlankIcon, "Calendar");
export const Camera = bold(CameraIcon, "Camera");
export const Car = bold(VanIcon, "Car");
export const Check = bold(CheckIcon, "Check");
export const CheckCheck = bold(ChecksIcon, "CheckCheck");
export const CheckCircle2 = bold(CheckCircleIcon, "CheckCircle2");
export const ChevronDown = bold(CaretDownIcon, "ChevronDown");
export const ChevronLeft = bold(CaretLeftIcon, "ChevronLeft");
export const ChevronRight = bold(CaretRightIcon, "ChevronRight");
export const ChevronUp = bold(CaretUpIcon, "ChevronUp");
export const ClipboardList = bold(ClipboardTextIcon, "ClipboardList");
export const Clock = bold(ClockIcon, "Clock");
export const Compass = bold(CompassIcon, "Compass");
export const CreditCard = bold(CreditCardIcon, "CreditCard");
export const Crosshair = bold(CrosshairIcon, "Crosshair");
export const Droplets = bold(DropIcon, "Droplets");
export const Edit3 = bold(PencilSimpleIcon, "Edit3");
export const ExternalLink = bold(ArrowSquareOutIcon, "ExternalLink");
export const Eye = bold(EyeIcon, "Eye");
export const FileCheck = bold(FileMagnifyingGlassIcon, "FileCheck");
export const FileText = bold(FileTextIcon, "FileText");
export const Filter = bold(FunnelSimpleIcon, "Filter");
export const Flag = bold(FlagIcon, "Flag");
export const Flame = bold(FireIcon, "Flame");
export const Globe = bold(GlobeHemisphereEastIcon, "Globe");
export const Hammer = bold(HammerIcon, "Hammer");
export const Heart = bold(HeartIcon, "Heart");
export const HelpCircle = bold(QuestionIcon, "HelpCircle");
export const Home = bold(HouseIcon, "Home");
export const IdCard = bold(IdentificationCardIcon, "IdCard");
export const ImageIcon = bold(PhImageIcon, "ImageIcon");
export const Inbox = bold(TrayIcon, "Inbox");
export const IndianRupee = bold(CurrencyInrIcon, "IndianRupee");
export const Info = bold(InfoIcon, "Info");
export const Languages = bold(TranslateIcon, "Languages");
export const LayoutDashboard = bold(HouseIcon, "LayoutDashboard");
export const Loader2 = bold(CircleNotchIcon, "Loader2");
export const Lock = bold(LockKeyIcon, "Lock");
export const LogIn = bold(SignInIcon, "LogIn");
export const LogOut = bold(SignOutIcon, "LogOut");
export const Mail = bold(EnvelopeSimpleIcon, "Mail");
export const MapPin = bold(MapPinIcon, "MapPin");
export const Menu = bold(ListIcon, "Menu");
export const MessageSquare = bold(ChatCircleTextIcon, "MessageSquare");
export const Mic = bold(MicrophoneIcon, "Mic");
export const Minus = bold(MinusIcon, "Minus");
export const Moon = bold(MoonIcon, "Moon");
export const Navigation = bold(NavigationArrowIcon, "Navigation");
export const Notebook = bold(NotebookIcon, "Notebook");
export const Overview = bold(GaugeIcon, "Overview");
export const Paintbrush = bold(PaintRollerIcon, "Paintbrush");
export const PanelLeftClose = bold(SidebarSimpleIcon, "PanelLeftClose");
export const PanelLeftOpen = bold(SidebarSimpleIcon, "PanelLeftOpen");
export const Pencil = bold(PencilSimpleIcon, "Pencil");
export const Phone = bold(PhoneIcon, "Phone");
export const Pause = bold(PauseIcon, "Pause");
export const Play = bold(PlayIcon, "Play");
export const Plus = bold(PlusIcon, "Plus");
export const PlusCircle = bold(PlusCircleIcon, "PlusCircle");
export const Printer = bold(PrinterIcon, "Printer");
export const Radar = bold(CrosshairIcon, "Radar");
export const Radio = bold(BroadcastIcon, "Radio");
export const Receipt = bold(ReceiptIcon, "Receipt");
export const RefreshCw = bold(ArrowClockwiseIcon, "RefreshCw");
export const RotateCcw = bold(ArrowCounterClockwiseIcon, "RotateCcw");
export const Scale = bold(ScalesIcon, "Scale");
export const ScrollText = bold(ScrollIcon, "ScrollText");
export const Search = bold(MagnifyingGlassIcon, "Search");
export const Send = bold(PaperPlaneRightIcon, "Send");
export const Settings = bold(GearSixIcon, "Settings");
export const Share = bold(ShareNetworkIcon, "Share");
export const Shield = bold(ShieldIcon, "Shield");
export const ShieldAlert = bold(ShieldWarningIcon, "ShieldAlert");
export const ShieldCheck = bold(ShieldCheckIcon, "ShieldCheck");
export const Sliders = bold(SlidersHorizontalIcon, "Sliders");
export const Smile = bold(SmileyIcon, "Smile");
export const Square = bold(StopIcon, "Square");
export const Star = bold(StarIcon, "Star");
export const Sun = bold(SunIcon, "Sun");
export const Target = bold(TargetIcon, "Target");
export const Trash2 = bold(TrashIcon, "Trash2");
export const TrendingDown = bold(TrendDownIcon, "TrendingDown");
export const TrendingUp = bold(TrendUpIcon, "TrendingUp");
export const Tv = bold(TelevisionIcon, "Tv");
export const Upload = bold(UploadSimpleIcon, "Upload");
export const User = bold(UserIcon, "User");
export const UserCheck = bold(UserCheckIcon, "UserCheck");
export const UserPlus = bold(UserPlusIcon, "UserPlus");
export const UserX = bold(UserMinusIcon, "UserX");
export const Users = bold(UsersIcon, "Users");
export const Verified = bold(SealCheckIcon, "Verified");
export const Volume2 = bold(SpeakerHighIcon, "Volume2");
export const Wallet = bold(WalletIcon, "Wallet");
export const WifiOff = bold(WifiSlashIcon, "WifiOff");
export const Wrench = bold(WrenchIcon, "Wrench");
export const X = bold(XIcon, "X");
export const XCircle = bold(XCircleIcon, "XCircle");
export const Zap = bold(LightningIcon, "Zap");
