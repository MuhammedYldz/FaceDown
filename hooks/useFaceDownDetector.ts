import { useCallback, useEffect, useRef, useState } from "react";
import { DeviceMotion, DeviceMotionMeasurement } from "expo-sensors";

import {
  PITCH_THRESHOLD_DEGREES,
  SENSOR_UPDATE_INTERVAL_MS,
  STABILITY_MIN_SAMPLES,
  STABILITY_SAMPLE_COUNT,
  STABILITY_VARIANCE_THRESHOLD,
} from "../utils/constants";
import { logger } from "../utils/logger";

interface FaceDownState {
  isFaceDown: boolean;
  isStationary: boolean;
  pitch: number;
  isAvailable: boolean;
  error: string | null;
}

const toDegrees = (radians: number) => (radians * 180) / Math.PI;

export function useFaceDownDetector(enabled: boolean) {
  const [state, setState] = useState<FaceDownState>({
    isFaceDown: false,
    isStationary: false,
    pitch: 0,
    isAvailable: false,
    error: null,
  });

  const accelerationHistory = useRef<number[]>([]);
  const subscriptionRef =
    useRef<ReturnType<typeof DeviceMotion.addListener> | null>(null);

  const calculatePitch = useCallback(
    (rotation: DeviceMotionMeasurement["rotation"]) => {
      if (!rotation || typeof rotation.beta !== "number") return 0;
      return Math.abs(toDegrees(rotation.beta));
    },
    []
  );

  const checkStability = useCallback(
    (acceleration: DeviceMotionMeasurement["acceleration"]) => {
      if (!acceleration) return false;

      const magnitude = Math.sqrt(
        (acceleration.x ?? 0) ** 2 +
          (acceleration.y ?? 0) ** 2 +
          (acceleration.z ?? 0) ** 2
      );

      accelerationHistory.current.push(magnitude);
      if (accelerationHistory.current.length > STABILITY_SAMPLE_COUNT) {
        accelerationHistory.current.shift();
      }

      if (accelerationHistory.current.length < STABILITY_MIN_SAMPLES) {
        return false;
      }

      const avg =
        accelerationHistory.current.reduce((a, b) => a + b, 0) /
        accelerationHistory.current.length;
      const variance =
        accelerationHistory.current.reduce(
          (sum, val) => sum + (val - avg) ** 2,
          0
        ) / accelerationHistory.current.length;

      return variance < STABILITY_VARIANCE_THRESHOLD;
    },
    []
  );

  useEffect(() => {
    if (!enabled) {
      subscriptionRef.current?.remove();
      subscriptionRef.current = null;
      accelerationHistory.current = [];
      setState({
        isFaceDown: false,
        isStationary: false,
        pitch: 0,
        isAvailable: false,
        error: null,
      });
      return;
    }

    let isMounted = true;

    const initializeSensor = async () => {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/427a6f88-a636-467a-899b-bf81e89a952a',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'useFaceDownDetector.ts:94',message:'Sensor initialization start',data:{enabled},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
      // #endregion
      try {
        logger.debug("Checking DeviceMotion availability");
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/427a6f88-a636-467a-899b-bf81e89a952a',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'useFaceDownDetector.ts:97',message:'Before isAvailableAsync',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
        // #endregion
        const isAvailable = await DeviceMotion.isAvailableAsync();
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/427a6f88-a636-467a-899b-bf81e89a952a',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'useFaceDownDetector.ts:100',message:'isAvailableAsync completed',data:{isAvailable},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
        // #endregion

        if (!isMounted) return;

        if (!isAvailable) {
          const errorMsg = "DeviceMotion is not available on this device";
          logger.warn(errorMsg);
          setState((prev) => ({
            ...prev,
            isAvailable: false,
            error: errorMsg,
          }));
          return;
        }

        logger.info("DeviceMotion is available, starting listener");
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/427a6f88-a636-467a-899b-bf81e89a952a',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'useFaceDownDetector.ts:115',message:'Setting update interval and adding listener',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
        // #endregion
        DeviceMotion.setUpdateInterval(SENSOR_UPDATE_INTERVAL_MS);

        subscriptionRef.current = DeviceMotion.addListener((data) => {
          if (!isMounted) return;

          try {
            const pitch = calculatePitch(data.rotation);
            const isStationary = checkStability(data.acceleration);
            const isFaceDown = pitch > PITCH_THRESHOLD_DEGREES && isStationary;

            logger.debug("Sensor reading", {
              pitch: pitch.toFixed(2),
              isStationary,
              isFaceDown,
            });

            setState({
              isFaceDown,
              isStationary,
              pitch,
              isAvailable: true,
              error: null,
            });
          } catch (error) {
            logger.error("Error processing sensor data", error);
          }
        });

        setState((prev) => ({
          ...prev,
          isAvailable: true,
          error: null,
        }));
      } catch (error) {
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/427a6f88-a636-467a-899b-bf81e89a952a',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'useFaceDownDetector.ts:147',message:'Sensor initialization error',data:{error:String(error),isMounted},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
        // #endregion
        if (!isMounted) return;
        const errorMsg =
          error instanceof Error ? error.message : "Unknown sensor error";
        logger.error("Failed to initialize DeviceMotion", error);
        setState((prev) => ({
          ...prev,
          isAvailable: false,
          error: errorMsg,
        }));
      }
    };

    initializeSensor();

    return () => {
      isMounted = false;
      subscriptionRef.current?.remove();
      subscriptionRef.current = null;
    };
  }, [calculatePitch, checkStability, enabled]);

  return state;
}
