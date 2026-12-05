"use client";

import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import VisibilityOffRoundedIcon from "@mui/icons-material/VisibilityOffRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startPageNavigation } from "@/components/common/NavigationLoader";
import { useEffect, useState } from "react";
import { BrandMark } from "@/components/common/BrandMark";
import { AppSplash } from "@/components/common/AppSplash";
import { useAuth } from "@/components/providers/AuthProvider";
import { DUMMY_LOGIN } from "@/data/dummy";

const MotionBox = motion.create(Box);

const highlights = [
  { title: "Bookings that stay on time", copy: "See every wedding, session, and enquiry in one calm workspace." },
  { title: "Studio pulse at a glance", copy: "Revenue, deliveries, and team load — synced live from MySQL." },
  { title: "Live studio data", copy: "Clients, packages, portfolio, and reports all read from your Hostinger database." },
];

export function LoginView() {
  const { login, user, ready } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState(DUMMY_LOGIN.email);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showLoginHint, setShowLoginHint] = useState(false);

  useEffect(() => {
    if (ready && user) {
      router.replace("/dashboard");
    }
  }, [ready, user, router]);

  useEffect(() => {
    let cancelled = false;
    // Same-origin so the host that received this visitor can read their IP.
    fetch("/api/client-ip", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((payload: { showLoginHint?: boolean } | null) => {
        if (!cancelled) setShowLoginHint(Boolean(payload?.showLoginHint));
      })
      .catch(() => {
        if (!cancelled) setShowLoginHint(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!ready || user) {
    return <AppSplash />;
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.message ?? "Unable to sign in.");
      return;
    }
    startPageNavigation();
    router.push("/dashboard");
  };

  return (
    <Box
      sx={{
        minHeight: "100dvh",
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "1.05fr 0.95fr" },
        bgcolor: "#0B1220",
        overflowX: "hidden",
      }}
    >
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          position: "relative",
          overflow: "hidden",
          p: { md: 6, lg: 8 },
          alignItems: "center",
        }}
      >
        <Box className="hom-orb hom-orb-one" />
        <Box className="hom-orb hom-orb-two" />
        <Box className="hom-orb hom-orb-three" />

        <MotionBox
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          sx={{ position: "relative", zIndex: 1, maxWidth: 480 }}
        >
          <Stack direction="row" spacing={1.5} sx={{ mb: 4, alignItems: "center" }}>
            <BrandMark size={48} />
            <Box>
              <Typography sx={{ color: "white", fontWeight: 800, fontSize: 22, letterSpacing: "-0.04em" }}>
                House of Memories
              </Typography>
              <Typography sx={{ color: "#94A3B8", fontSize: 13 }}>Photography studio workspace</Typography>
            </Box>
          </Stack>

          <Chip
            icon={<AutoAwesomeRoundedIcon sx={{ color: "#93C0FF !important" }} />}
            label="Designed for a joyful backend"
            sx={{
              mb: 3,
              bgcolor: "rgba(91,154,255,0.12)",
              color: "#BFDBFE",
              border: "1px solid rgba(91,154,255,0.22)",
              fontWeight: 600,
            }}
          />

          <Typography
            sx={{
              color: "white",
              fontWeight: 800,
              letterSpacing: "-0.04em",
              mb: 1.5,
              lineHeight: 1.15,
              fontSize: { md: 34, lg: 40 },
            }}
          >
            Every frame, booking, and delivery — in one house.
          </Typography>
          <Typography sx={{ color: "#94A3B8", mb: 4, fontSize: 16, lineHeight: 1.7 }}>
            A calm studio dashboard for House of Memories. Explore the design with dummy data first; live MySQL comes next.
          </Typography>

          <Stack spacing={2}>
            {highlights.map((item, index) => (
              <MotionBox
                key={item.title}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + index * 0.12 }}
                sx={{
                  p: 2,
                  borderRadius: 3,
                  bgcolor: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(148,163,184,0.12)",
                  backdropFilter: "blur(10px)",
                }}
              >
                <Typography sx={{ color: "white", fontWeight: 700, mb: 0.4 }}>{item.title}</Typography>
                <Typography sx={{ color: "#94A3B8", fontSize: 13.5 }}>{item.copy}</Typography>
              </MotionBox>
            ))}
          </Stack>
        </MotionBox>
      </Box>

      <Box
        sx={{
          display: "grid",
          placeItems: "center",
          p: { xs: 2, sm: 3, md: 4 },
          bgcolor: { xs: "#0B1220", md: "#FFFFFF" },
        }}
      >
        <MotionBox
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          sx={{
            width: "100%",
            maxWidth: 440,
            bgcolor: "white",
            borderRadius: { xs: 3, sm: 4 },
            p: { xs: 2.5, sm: 4.5 },
            boxShadow: "0 24px 60px rgba(15, 23, 42, 0.16)",
          }}
        >
          <Box sx={{ display: { xs: "flex", md: "none" }, mb: 3, alignItems: "center", gap: 1.2 }}>
            <BrandMark size={36} />
            <Typography sx={{ fontWeight: 800 }}>House of Memories</Typography>
          </Box>

          <Typography sx={{ fontWeight: 800, letterSpacing: "-0.04em", mb: 0.8, fontSize: { xs: 26, sm: 32 } }}>
            Welcome back
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3.5 }}>
            Sign in to your studio dashboard.
          </Typography>

          <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={2.2}>
              {error ? <Alert severity="error">{error}</Alert> : null}
              <TextField
                label="Email"
                type="text"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                fullWidth
                required
                autoComplete="username"
              />
              <TextField
                label="Password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                fullWidth
                required
                autoComplete="current-password"
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword((open) => !open)} edge="end">
                          {showPassword ? <VisibilityOffRoundedIcon /> : <VisibilityRoundedIcon />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <Button type="submit" variant="contained" size="large" disabled={submitting} sx={{ py: 1.3 }}>
                {submitting ? "Signing in..." : "Enter the studio"}
              </Button>
            </Stack>
          </Box>

          {showLoginHint ? (
            <Box
              sx={{
                mt: 3,
                p: 1.8,
                borderRadius: 2.5,
                bgcolor: "#F8FAFC",
                border: "1px dashed #D6DBE6",
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 700, color: "text.secondary", display: "block", mb: 0.6 }}>
                Studio login (from database)
              </Typography>
              <Typography
                variant="body2"
                sx={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", wordBreak: "break-all" }}
              >
                {DUMMY_LOGIN.email}
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>
                {DUMMY_LOGIN.password}
              </Typography>
            </Box>
          ) : null}
          <Button component={Link} href="/" sx={{ mt: 2 }}>
            Back to website
          </Button>
        </MotionBox>
      </Box>
    </Box>
  );
}
