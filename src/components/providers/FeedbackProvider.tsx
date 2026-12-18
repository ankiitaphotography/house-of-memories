"use client";

import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { SAVE_ERROR_EVENT } from "@/hooks/useDbCollection";

interface FeedbackContextValue {
  notify: (message: string) => void;
}

const FeedbackContext = createContext<FeedbackContextValue | undefined>(undefined);

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const notify = useCallback((next: string) => {
    setIsError(false);
    setMessage(next);
  }, []);

  useEffect(() => {
    const onSaveError = (event: Event) => {
      const detail = (event as CustomEvent<{ collection: string; message: string }>).detail;
      setIsError(true);
      setMessage(`Not saved to database (${detail.collection.replace(/_/g, " ")}): ${detail.message}. Please try again.`);
    };
    window.addEventListener(SAVE_ERROR_EVENT, onSaveError);
    return () => window.removeEventListener(SAVE_ERROR_EVENT, onSaveError);
  }, []);

  return (
    <FeedbackContext.Provider value={{ notify }}>
      {children}
      <Snackbar
        open={Boolean(message)}
        autoHideDuration={isError ? 8000 : 2600}
        onClose={() => setMessage(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => setMessage(null)}
          severity={isError ? "error" : "info"}
          variant="filled"
          sx={isError ? { borderRadius: 2 } : { bgcolor: "#0B1220", borderRadius: 2 }}
        >
          {message}
        </Alert>
      </Snackbar>
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    throw new Error("useFeedback must be used within FeedbackProvider");
  }
  return ctx;
}
