import React, { useEffect, useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import {
  activateKeepAwakeAsync,
  deactivateKeepAwake,
} from "expo-keep-awake";
import { useRouter } from "expo-router";

import { ActiveScreen } from "../components/ActiveScreen";
import { CompleteScreen } from "../components/CompleteScreen";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { FocusButton } from "../components/FocusButton";
import { ShameScreen } from "../components/ShameScreen";
import { TimerDial } from "../components/TimerDial";
import { useAppContext } from "../context/AppContext";
import { useFaceDownDetector } from "../hooks/useFaceDownDetector";
import { useHapticHeartbeat } from "../hooks/useHapticHeartbeat";
import { useTimer } from "../hooks/useTimer";
import { logger } from "../utils/logger";
import { useSuccessChime } from "../utils/sounds";

const formatTime = (totalSeconds: number) => {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${seconds}`;
};

export default function HomeScreen() {
  // All hooks must be called first, before any conditional logic
  const contextValue = useAppContext();
  const router = useRouter();
  const [resetKey, setResetKey] = useState(0);
  const keepAwakeActiveRef = React.useRef(false);

  // Extract context values
  const {
    appState,
    targetDuration,
    setTargetDurationMinutes,
    setAppState,
    startSession,
    completeSession,
    failSession,
    incrementInterrupt,
    resetSession,
    setElapsedTime,
  } = contextValue;

  // Get chime hook with error handling
  let chimeHook;
  try {
    chimeHook = useSuccessChime();
  } catch (error) {
    logger.warn("Failed to initialize success chime", error);
    chimeHook = { play: async () => {} };
  }

  const playSuccessChime = React.useCallback(async () => {
    try {
      await chimeHook.play();
    } catch (error) {
      logger.error("Failed to play success chime", error);
    }
  }, [chimeHook]);

  const isSessionActive = appState === "active";
  const isSensorEnabled = appState !== "setup";

  // Face down detector - enabled when not in setup
  const { isFaceDown, isAvailable: sensorAvailable, error: sensorError } = useFaceDownDetector(isSensorEnabled);

  // Memoize timer completion callback to prevent infinite loops
  const handleTimerComplete = React.useCallback(async () => {
    try {
      logger.info("Timer completed", { targetDuration });
      completeSession(targetDuration);
      setAppState("complete");
      await Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Success
      ).catch((err) => logger.warn("Haptic notification failed", err));
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(
        (err) => logger.warn("Haptic impact failed", err)
      );
      await playSuccessChime();
    } catch (error) {
      logger.error("Error in timer completion handler", error);
    }
  }, [targetDuration, completeSession, setAppState, playSuccessChime]);

  // Timer - runs when session is active
  const { elapsedSeconds, remainingSeconds } = useTimer({
    totalSeconds: targetDuration,
    isRunning: isSessionActive,
    resetKey,
    onComplete: handleTimerComplete,
  });

  // Haptic heartbeat - enabled during active sessions
  useHapticHeartbeat(isSessionActive);

  // Update elapsed time in context (throttled to prevent excessive updates)
  useEffect(() => {
    if (appState === "active" || appState === "paused") {
      setElapsedTime(elapsedSeconds);
    }
  }, [elapsedSeconds, setElapsedTime, appState]);

  // Keep-awake management
  useEffect(() => {
    const manageKeepAwake = async () => {
      try {
        if (appState === "setup") {
          // Only deactivate if it was previously activated
          if (keepAwakeActiveRef.current) {
            logger.debug("Deactivating keep-awake");
            deactivateKeepAwake("facedown-session");
            keepAwakeActiveRef.current = false;
          }
        } else {
          // Activate keep-awake for active sessions
          if (!keepAwakeActiveRef.current) {
            logger.debug("Activating keep-awake", { appState });
            await activateKeepAwakeAsync("facedown-session");
            keepAwakeActiveRef.current = true;
          }
        }
      } catch (error) {
        // Log error but don't break the app
        logger.warn("Keep-awake operation failed (non-critical)", error);
        // Reset state on error to allow retry
        keepAwakeActiveRef.current = false;
      }
    };

    manageKeepAwake();

    // Cleanup: deactivate on unmount if active
    return () => {
      if (keepAwakeActiveRef.current) {
        try {
          deactivateKeepAwake("facedown-session");
        } catch (err) {
          logger.warn("Failed to deactivate keep-awake on unmount", err);
        }
        keepAwakeActiveRef.current = false;
      }
    };
  }, [appState]);

  // State transition: waiting → active (face down detected)
  // Use ref to prevent multiple triggers
  const transitionToActiveRef = React.useRef(false);
  useEffect(() => {
    if (appState === "waiting" && isFaceDown && sensorAvailable && !transitionToActiveRef.current) {
      transitionToActiveRef.current = true;
      try {
        logger.info("Session starting - device placed face down", { 
          isFaceDown, 
          sensorAvailable,
          targetDuration
        });
        // Start session first
        startSession();
        // Reset timer and change state together - React will batch these updates
        setResetKey(Date.now());
        setAppState("active");
        logger.info("State changed to active, timer should start", { 
          targetDuration
        });
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(
          (error) => {
            logger.error("Failed to play haptic feedback", error);
          }
        );
      } catch (error) {
        logger.error("Error starting session", error);
        transitionToActiveRef.current = false;
      }
    }
    // Reset the ref when state changes away from waiting
    if (appState !== "waiting") {
      transitionToActiveRef.current = false;
    }
  }, [appState, isFaceDown, setAppState, startSession, sensorAvailable, targetDuration]);

  // State transition: active → paused (phone picked up)
  useEffect(() => {
    if (appState === "active" && !isFaceDown) {
      try {
        logger.info("Session paused - device picked up", { elapsedSeconds });
        setAppState("paused");
        incrementInterrupt();
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(
          (error) => {
            logger.error("Failed to play warning haptic", error);
          }
        );
      } catch (error) {
        logger.error("Error pausing session", error);
      }
    }
  }, [appState, elapsedSeconds, incrementInterrupt, isFaceDown, setAppState]);

  // State transition: paused → active (face down again)
  useEffect(() => {
    if (appState === "paused" && isFaceDown) {
      try {
        logger.info("Session resumed - device placed face down again");
        setAppState("active");
      } catch (error) {
        logger.error("Error resuming session", error);
      }
    }
  }, [appState, isFaceDown, setAppState]);

  const minutes = useMemo(
    () => Math.round(targetDuration / 60),
    [targetDuration]
  );

  // Handler: Focus button pressed (setup → waiting)
  const handleFocusPress = () => {
    try {
      logger.info("Focus button pressed", { targetDuration });
      setResetKey(Date.now());
      resetSession();
      setAppState("waiting");
    } catch (error) {
      logger.error("Error in handleFocusPress", error);
    }
  };

  // Handler: Give up button pressed (paused → setup)
  const handleGiveUp = () => {
    try {
      logger.info("Session given up", { elapsedSeconds });
      failSession(elapsedSeconds);
      setAppState("setup");
      setResetKey(Date.now());
      resetSession();
    } catch (error) {
      logger.error("Error in handleGiveUp", error);
    }
  };

  // Handler: Done button pressed (complete → setup)
  const handleDone = () => {
    try {
      logger.info("Session completed and dismissed");
      setAppState("setup");
      setResetKey(Date.now());
      resetSession();
    } catch (error) {
      logger.error("Error in handleDone", error);
    }
  };

  // Render based on app state
  if (appState === "active") {
    return <ActiveScreen />;
  }

  if (appState === "paused") {
    return (
      <View style={{ flex: 1 }}>
        <ShameScreen remainingSeconds={remainingSeconds} />
        <View style={{ position: 'absolute', bottom: 40, width: '100%', alignItems: 'center' }}>
          <FocusButton
            label="Give up"
            onPress={handleGiveUp}
          />
        </View>
      </View>
    );
  }

  if (appState === "complete") {
    return <CompleteScreen minutes={minutes} onDone={handleDone} />;
  }

  if (appState === "waiting") {
    return (
      <View style={{ flex: 1, backgroundColor: '#f3f4f6', alignItems: 'center', justifyContent: 'center' }}>
        {sensorError ? (
          <>
            <Text style={{ color: '#dc2626', fontSize: 20, textAlign: 'center', marginBottom: 16 }}>
              Sensor Error
            </Text>
            <Text 
              style={{ color: '#ef4444', textAlign: 'center', marginBottom: 24, paddingHorizontal: 16 }}
              numberOfLines={5}
              ellipsizeMode="tail"
            >
              {sensorError}
            </Text>
            <FocusButton
              label="Go Back"
              onPress={() => setAppState("setup")}
            />
          </>
        ) : (
          <>
            <Text style={{ fontSize: 60, marginBottom: 24 }}>⬇︎</Text>
            <Text style={{ fontSize: 24, color: '#4b5563', textAlign: 'center', paddingHorizontal: 32 }}>
              Place face down to start.
            </Text>
            <Text style={{ color: '#9ca3af', marginTop: 16, fontSize: 16 }}>
              Remaining: {formatTime(remainingSeconds)}
            </Text>
            {!sensorAvailable && (
              <Text style={{ color: '#d97706', fontSize: 14, marginTop: 8 }}>
                Initializing sensors...
              </Text>
            )}
            <FocusButton
              label="Cancel"
              onPress={() => setAppState("setup")}
            />
          </>
        )}
      </View>
    );
  }

  // Setup screen (default)
  return (
    <View 
      style={{ flex: 1, backgroundColor: '#ffffff', justifyContent: 'center', alignItems: 'center', padding: 20 }}
    >
      <Text 
        style={{ fontSize: 32, fontWeight: 'bold', color: '#000000', marginBottom: 20 }}
      >
        FaceDown
      </Text>
      <Text style={{ fontSize: 16, color: '#666666', marginBottom: 30 }}>
        {minutes} minutes
      </Text>
      
      <ErrorBoundary componentName="TimerDial">
        <TimerDial minutes={minutes} onChangeMinutes={setTargetDurationMinutes} />
      </ErrorBoundary>
      
      <ErrorBoundary componentName="FocusButton">
        <FocusButton
          label="Focus"
          onPress={handleFocusPress}
        />
      </ErrorBoundary>
      
      <ErrorBoundary componentName="HistoryLink">
        <Pressable onPress={() => router.push("/history")}>
          <Text style={{ color: '#666666', marginTop: 24, fontSize: 16 }}>
            Session history
          </Text>
        </Pressable>
      </ErrorBoundary>
    </View>
  );
}
