import {
  BarChart3,
  BookOpen,
  Headphones,
  Map,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  description: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Belajar",
    href: "/belajar",
    description: "Sesi Hari Ini & Timer",
    icon: BookOpen,
  },
  {
    label: "Kurikulum",
    href: "/kurikulum",
    description: "Peta 2 Tahun",
    icon: Map,
  },
  {
    label: "Studio",
    href: "/studio",
    description: "Audio & Speaking",
    icon: Headphones,
  },
  {
    label: "Progres",
    href: "/progres",
    description: "Rapor & Error Log",
    icon: BarChart3,
  },
];

