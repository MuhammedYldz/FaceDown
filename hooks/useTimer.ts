import { useCallback, useEffect, useRef, useState } from "react";

import { logger } from "../utils/logger";

interface UseTimerOptions {
  totalSeconds: number;
  isRunning: boolean;
  resetKey: string | number;
  onComplete?: () => void;
}

export function useTimer({
  totalSeconds,
  isRunning,
  resetKey,
  onComplete,
}: UseTimerOptions) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const reset = useCallback(() => {
    setElapsedSeconds(0);
    // Clear interval when resetting
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    reset();
  }, [resetKey, reset]);

  useEffect(() => {
    if (!isRunning) {
      if (intervalRef.current) {
        logger.debug("Timer stopped", { elapsedSeconds });
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    // Clear any existing interval before starting a new one
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    logger.debug("Timer started", { totalSeconds, isRunning, resetKey, elapsedSeconds });
    
    // Ensure we start from 0 (in case reset hasn't processed yet)
    setElapsedSeconds(0);
    
    // Start the timer interval
    intervalRef.current = setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (next >= totalSeconds) {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
          try {
            logger.debug("Timer reached completion", { totalSeconds, elapsed: next });
            onComplete?.();
          } catch (error) {
            logger.error("Error in timer onComplete callback", error);
          }
          return totalSeconds;
        }
        return next;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning, onComplete, totalSeconds]);

  const remainingSeconds = Math.max(totalSeconds - elapsedSeconds, 0);

  return { elapsedSeconds, remainingSeconds, reset };
}
