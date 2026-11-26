import type { ElementType } from "react";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import ContactMailRoundedIcon from "@mui/icons-material/ContactMailRounded";
import EventAvailableRoundedIcon from "@mui/icons-material/EventAvailableRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import AssignmentIndRoundedIcon from "@mui/icons-material/AssignmentIndRounded";
import ManageAccountsRoundedIcon from "@mui/icons-material/ManageAccountsRounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import PhotoLibraryRoundedIcon from "@mui/icons-material/PhotoLibraryRounded";
import CollectionsRoundedIcon from "@mui/icons-material/CollectionsRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import EventNoteRoundedIcon from "@mui/icons-material/EventNoteRounded";
import ExtensionRoundedIcon from "@mui/icons-material/ExtensionRounded";
import AssessmentRoundedIcon from "@mui/icons-material/AssessmentRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";

export interface NavItem {
  label: string;
  href?: string;
  icon: ElementType;
  children?: NavItem[];
}

export const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: DashboardRoundedIcon },
  { label: "Enquiries", href: "/enquiries", icon: ContactMailRoundedIcon },
  { label: "Bookings", href: "/bookings", icon: EventAvailableRoundedIcon },
  { label: "Calendar", href: "/calendar", icon: CalendarMonthRoundedIcon },
  {
    label: "Client",
    icon: PeopleAltRoundedIcon,
    children: [
      { label: "Clients Management", href: "/clients", icon: PersonRoundedIcon },
      { label: "Clients Payments", href: "/payments", icon: PaymentsRoundedIcon },
    ],
  },
  {
    label: "Services & Packages",
    icon: Inventory2RoundedIcon,
    children: [
      { label: "Booking Catalog", href: "/services", icon: Inventory2RoundedIcon },
      { label: "Website Events", href: "/offerings", icon: EventNoteRoundedIcon },
      { label: "Add-ons", href: "/offerings/addons", icon: ExtensionRoundedIcon },
    ],
  },
  {
    label: "Team",
    icon: GroupsRoundedIcon,
    children: [
      { label: "Team Assignments", href: "/assignments", icon: AssignmentIndRoundedIcon },
      { label: "Team Management", href: "/team", icon: ManageAccountsRoundedIcon },
      { label: "Team Payments", href: "/team-payments", icon: AccountBalanceWalletRoundedIcon },
    ],
  },
  { label: "Delivery Management", href: "/deliveries", icon: LocalShippingRoundedIcon },
  {
    label: "Portfolio",
    icon: PhotoLibraryRoundedIcon,
    children: [
      { label: "All Entries", href: "/portfolio", icon: CollectionsRoundedIcon },
      { label: "Categories", href: "/portfolio/categories", icon: CategoryRoundedIcon },
    ],
  },
  { label: "Reports", href: "/reports", icon: AssessmentRoundedIcon },
  { label: "Settings", href: "/settings", icon: SettingsRoundedIcon },
];
