// import "../global.css"; // Temporarily disabled NativeWind

import { Stack } from "expo-router";
import React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ErrorBoundary } from "../components/ErrorBoundary";
import { AppProvider } from "../context/AppContext";
import { logger } from "../utils/logger";

export default function RootLayout() {
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/427a6f88-a636-467a-899b-bf81e89a952a',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'_layout.tsx:11',message:'RootLayout render start',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'F'})}).catch(()=>{});
  // #endregion

  React.useEffect(() => {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/427a6f88-a636-467a-899b-bf81e89a952a',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'_layout.tsx:15',message:'RootLayout useEffect executed',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'F'})}).catch(()=>{});
    // #endregion
    logger.info("FaceDown app initialized");
    console.log("FaceDown app initialized - check logs");
  }, []);

  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/427a6f88-a636-467a-899b-bf81e89a952a',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'_layout.tsx:20',message:'RootLayout returning JSX',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'F'})}).catch(()=>{});
  // #endregion

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <AppProvider>
          <Stack screenOptions={{ headerShown: false }} />
        </AppProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
