"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Collapse from "@mui/material/Collapse";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { BrandMark } from "@/components/common/BrandMark";
import { startPageNavigation } from "@/components/common/NavigationLoader";
import { useAuth } from "@/components/providers/AuthProvider";
import { navItems, type NavItem } from "@/data/navigation";

export const SIDEBAR_WIDTH = 248;

const hiddenScrollbar = {
  overflowY: "auto",
  scrollbarWidth: "none",
  msOverflowStyle: "none",
  "&::-webkit-scrollbar": { display: "none", width: 0, height: 0 },
} as const;

interface SidebarProps {
  mobileOpen: boolean;
  desktopOpen: boolean;
  onClose: () => void;
}

function SidebarContent({
  onItemClick,
  onHide,
}: {
  onItemClick?: () => void;
  onHide?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [openMenus, setOpenMenus] = useState<string[]>([]);

  useEffect(() => {
    const parents = navItems
      .filter((item) =>
        item.children?.some((child) => {
          if (!child.href) return false;
          if (pathname === child.href) return true;
          if (child.href === "/portfolio") {
            return pathname.startsWith("/portfolio/") && !pathname.startsWith("/portfolio/categories");
          }
          if (child.href === "/offerings") {
            return pathname.startsWith("/offerings/") && !pathname.startsWith("/offerings/addons");
          }
          return pathname.startsWith(`${child.href}/`);
        }),
      )
      .map((item) => item.label);
    setOpenMenus((current) => [...new Set([...current, ...parents])]);
  }, [pathname]);

  const itemButtonSx = (selected: boolean, nested = false) => ({
    mb: 0.25,
    ml: nested ? 1.25 : 0,
    borderRadius: 1.75,
    py: nested ? 0.7 : 0.85,
    px: 1.1,
    color: selected ? "#111827" : "sidebar.muted",
    transition: "all 180ms ease",
    "&.Mui-selected": {
      bgcolor: "sidebar.active",
      color: "#111827",
      "&:hover": { bgcolor: "#E5E7EB" },
    },
    "&:hover": {
      bgcolor: selected ? "#E5E7EB" : "sidebar.hover",
      color: selected ? "#111827" : "white",
    },
  });

  const isSelected = (href?: string) => {
    if (!href) return false;
    if (pathname === href) return true;
    if (href === "/portfolio") {
      return pathname.startsWith("/portfolio/") && !pathname.startsWith("/portfolio/categories");
    }
    if (href === "/offerings") {
      return pathname.startsWith("/offerings/") && !pathname.startsWith("/offerings/addons");
    }
    return pathname.startsWith(`${href}/`);
  };

  const renderLink = (item: NavItem, nested = false) => {
    const selected = isSelected(item.href);
    const Icon = item.icon;
    return (
      <ListItemButton
        key={item.href ?? item.label}
        selected={selected}
        onClick={() => {
          if (item.href && item.href !== pathname) {
            startPageNavigation();
            router.push(item.href);
          }
          onItemClick?.();
        }}
        sx={itemButtonSx(selected, nested)}
      >
        <ListItemIcon sx={{ minWidth: 32, color: "inherit" }}>
          <Icon sx={{ fontSize: nested ? 16 : 18 }} />
        </ListItemIcon>
        <ListItemText
          primary={item.label}
          slotProps={{
            primary: {
              sx: {
                fontSize: nested ? 12.5 : 13,
                fontWeight: selected ? 700 : 500,
                whiteSpace: "nowrap",
              },
            },
          }}
        />
      </ListItemButton>
    );
  };

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: "sidebar.bg",
        color: "sidebar.text",
        px: 1.25,
        py: 1.75,
      }}
    >
      <Stack direction="row" spacing={1.1} sx={{ px: 1, mb: 2, alignItems: "center", minWidth: 0 }}>
        <BrandMark size={34} />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            sx={{
              fontWeight: 800,
              fontSize: 13.5,
              letterSpacing: "-0.03em",
              lineHeight: 1.2,
              whiteSpace: "nowrap",
            }}
          >
            House of Memories
          </Typography>
          <Typography sx={{ color: "sidebar.muted", fontSize: 11, mt: 0.15 }}>
            Studio workspace
          </Typography>
        </Box>
        {onHide ? (
          <IconButton
            onClick={onHide}
            aria-label="Hide menu"
            size="small"
            sx={{
              color: "sidebar.muted",
              "&:hover": { color: "white", bgcolor: "sidebar.hover" },
            }}
          >
            <ChevronLeftRoundedIcon />
          </IconButton>
        ) : null}
      </Stack>

      <List className="hom-hide-scroll" sx={{ flex: 1, py: 0, minHeight: 0, ...hiddenScrollbar }}>
        {navItems.map((item) => {
          if (!item.children?.length) return renderLink(item);

          const childActive = item.children.some((child) => child.href === pathname);
          const open = openMenus.includes(item.label);
          const Icon = item.icon;
          return (
            <Box key={item.label}>
              <ListItemButton
                onClick={() =>
                  setOpenMenus((current) =>
                    current.includes(item.label)
                      ? current.filter((label) => label !== item.label)
                      : [...current, item.label],
                  )
                }
                sx={{
                  ...itemButtonSx(childActive),
                  color: childActive ? "white" : "sidebar.muted",
                  "&.Mui-selected": undefined,
                  bgcolor: childActive ? "sidebar.hover" : undefined,
                  "&:hover": { bgcolor: "sidebar.hover", color: "white" },
                }}
              >
                <ListItemIcon sx={{ minWidth: 32, color: "inherit" }}>
                  <Icon sx={{ fontSize: 18 }} />
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  slotProps={{
                    primary: {
                      sx: { fontSize: 13, fontWeight: childActive ? 700 : 500, whiteSpace: "nowrap" },
                    },
                  }}
                />
                <ExpandMoreRoundedIcon
                  sx={{
                    fontSize: 18,
                    color: "inherit",
                    transform: open ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 180ms ease",
                  }}
                />
              </ListItemButton>
              <Collapse in={open} timeout="auto" unmountOnExit>
                <List disablePadding>{item.children.map((child) => renderLink(child, true))}</List>
              </Collapse>
            </Box>
          );
        })}
      </List>

      <Box
        sx={{
          mt: 1,
          p: 1.15,
          borderRadius: 2,
          bgcolor: "sidebar.hover",
          border: "1px solid rgba(148,163,184,0.12)",
        }}
      >
        <Stack direction="row" spacing={1} sx={{ mb: 1, alignItems: "center", minWidth: 0 }}>
          <Box
            sx={{
              width: 32,
              height: 32,
              flexShrink: 0,
              borderRadius: "50%",
              bgcolor: "#5B9AFF",
              display: "grid",
              placeItems: "center",
              fontWeight: 800,
              fontSize: 11,
            }}
          >
            {user?.initials}
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography noWrap sx={{ fontWeight: 700, fontSize: 12.5 }}>
              {user?.name}
            </Typography>
            <Typography noWrap sx={{ color: "sidebar.muted", fontSize: 11 }}>
              {user?.role}
            </Typography>
          </Box>
        </Stack>
        <Button
          fullWidth
          size="small"
          startIcon={<LogoutRoundedIcon />}
          onClick={() => {
            logout();
            router.replace("/login");
          }}
          sx={{
            color: "white",
            border: "1px solid rgba(148,163,184,0.18)",
            bgcolor: "transparent",
            minHeight: 34,
            "&:hover": { bgcolor: "rgba(255,255,255,0.06)" },
          }}
        >
          Sign out
        </Button>
      </Box>
    </Box>
  );
}

export function Sidebar({ mobileOpen, desktopOpen, onClose }: SidebarProps) {
  const paperSx = {
    width: SIDEBAR_WIDTH,
    border: 0,
    bgcolor: "sidebar.bg",
    boxSizing: "border-box",
    overflow: "hidden",
  };

  return (
    <>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": paperSx,
        }}
      >
        <SidebarContent onItemClick={onClose} onHide={onClose} />
      </Drawer>

      <Drawer
        variant="persistent"
        open={desktopOpen}
        sx={{
          display: { xs: "none", md: "block" },
          "& .MuiDrawer-paper": {
            ...paperSx,
            transition: "transform 280ms ease",
          },
        }}
      >
        <SidebarContent onHide={onClose} />
      </Drawer>
    </>
  );
}
