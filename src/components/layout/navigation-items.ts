import {
  ArrowDownToLine,
  ArrowUpFromLine,
  BarChart3,
  Landmark,
  LayoutDashboard,
  Layers3,
  PiggyBank,
  Target,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

export type NavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
};

export const navigationItems: NavigationItem[] = [
  {
    label: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
    description: "Your financial overview",
  },
  {
    label: "Accounts",
    href: "/accounts",
    icon: Landmark,
    description: "View and organize your accounts.",
  },
  {
    label: "Income",
    href: "/income",
    icon: ArrowDownToLine,
    description: "Keep track of money coming in.",
  },
  {
    label: "Expenses",
    href: "/expenses",
    icon: ArrowUpFromLine,
    description: "Understand where your money goes.",
  },
  {
    label: "Allocations",
    href: "/allocations",
    icon: Layers3,
    description: "Plan how to distribute your money.",
  },
  {
    label: "Financial Goals",
    href: "/financial-goals",
    icon: Target,
    description: "Keep your plans and milestones together.",
  },
  {
    label: "Savings",
    href: "/savings",
    icon: PiggyBank,
    description: "Build a view of your savings.",
  },
  {
    label: "Investments",
    href: "/investments",
    icon: TrendingUp,
    description: "Organize your investment information.",
  },
  {
    label: "Reports",
    href: "/reports",
    icon: BarChart3,
    description: "Review your financial picture over time.",
  },
];
