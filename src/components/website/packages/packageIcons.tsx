"use client";

import CameraAltRoundedIcon from "@mui/icons-material/CameraAltRounded";
import CardGiftcardRoundedIcon from "@mui/icons-material/CardGiftcardRounded";
import ChildCareRoundedIcon from "@mui/icons-material/ChildCareRounded";
import DiamondRoundedIcon from "@mui/icons-material/DiamondRounded";
import FavoriteBorderRoundedIcon from "@mui/icons-material/FavoriteBorderRounded";
import FlightRoundedIcon from "@mui/icons-material/FlightRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import MovieRoundedIcon from "@mui/icons-material/MovieRounded";
import ParkRoundedIcon from "@mui/icons-material/ParkRounded";
import PhotoRoundedIcon from "@mui/icons-material/PhotoRounded";
import ScheduleRoundedIcon from "@mui/icons-material/ScheduleRounded";
import SpaRoundedIcon from "@mui/icons-material/SpaRounded";
import ToysRoundedIcon from "@mui/icons-material/ToysRounded";
import UsbRoundedIcon from "@mui/icons-material/UsbRounded";
import VideocamRoundedIcon from "@mui/icons-material/VideocamRounded";
import CakeRoundedIcon from "@mui/icons-material/CakeRounded";
import type { ElementType } from "react";

export const packageIconMap: Record<string, ElementType> = {
  Favorite: FavoriteBorderRoundedIcon,
  Diamond: DiamondRoundedIcon,
  Park: ParkRoundedIcon,
  Toys: ToysRoundedIcon,
  Groups: GroupsRoundedIcon,
  CardGiftcard: CardGiftcardRoundedIcon,
  Spa: SpaRoundedIcon,
  ChildCare: ChildCareRoundedIcon,
  Cake: CakeRoundedIcon,
  Camera: CameraAltRoundedIcon,
  Flight: FlightRoundedIcon,
  Videocam: VideocamRoundedIcon,
  Movie: MovieRoundedIcon,
  MenuBook: MenuBookRoundedIcon,
  Photo: PhotoRoundedIcon,
  Schedule: ScheduleRoundedIcon,
  Usb: UsbRoundedIcon,
};

export function PackageIcon({ name, sx }: { name: string; sx?: object }) {
  const Icon = packageIconMap[name] ?? CameraAltRoundedIcon;
  return <Icon sx={sx} />;
}
