import type { ComponentProps } from "react";
import {
  House,
  ShoppingBag,
  MapPin,
  User,
  Star,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  Search,
  Phone,
  Navigation,
  ArrowLeft,
  Link2,
  Play,
  X,
  Plus,
  Camera,
  Mic,
  Settings,
  ListFilter,
  Glasses,
  Inbox,
  Send,
  AudioLines,
  type LucideProps,
} from "lucide-react";

// Lucide icons mapped to the names used across the app.
export const HomeIcon = House;
export const BagIcon = ShoppingBag;
export const PinIcon = MapPin;
export const UserIcon = User;
export const ArrowRightIcon = ArrowRight;
export const ChevronRightIcon = ChevronRight;
export const ChevronLeftIcon = ChevronLeft;
export const SearchIcon = Search;
export const PhoneIcon = Phone;
export const NavigateIcon = Navigation;
export const ArrowLeftIcon = ArrowLeft;
export const LinkIcon = Link2;
export const XIcon = X;
export const PlusIcon = Plus;
export const CameraIcon = Camera;
export const MicIcon = Mic;
export const GearIcon = Settings;
export const FilterIcon = ListFilter;
export const GlassesIcon = Glasses;
export const SendIcon = Send;
export const AudioLinesIcon = AudioLines;
export const InboxIcon = Inbox;

/** Filled star (loyalty badge). */
export function StarIcon(props: LucideProps) {
  return <Star fill="currentColor" strokeWidth={0} {...props} />;
}

/** Filled play triangle (media thumbnails). */
export function PlayIcon(props: LucideProps) {
  return <Play fill="currentColor" strokeWidth={0} {...props} />;
}

/** Moox brand sparkle mark — kept custom (not a Lucide glyph). */
export function MooxIcon(props: ComponentProps<"img">) {
  return (
    <div>
      <img src="/img/icon-moox.webp" alt="Moox logo" {...props} />
    </div>
  );
}
