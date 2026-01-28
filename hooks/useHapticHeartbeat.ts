import { useEffect } from "react";
import * as Haptics from "expo-haptics";

import { HAPTIC_HEARTBEAT_INTERVAL_MS } from "../utils/constants";
import { logger } from "../utils/logger";

export function useHapticHeartbeat(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;

    logger.debug("Haptic heartbeat enabled");

    const interval = setInterval(() => {
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch((error) => {
          logger.error("Failed to play heartbeat haptic", error);
        });
        setTimeout(() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch((error) => {
            logger.error("Failed to play heartbeat haptic (second pulse)", error);
          });
        }, 120);
      } catch (error) {
        logger.error("Error in haptic heartbeat", error);
      }
    }, HAPTIC_HEARTBEAT_INTERVAL_MS);

    return () => {
      clearInterval(interval);
      logger.debug("Haptic heartbeat disabled");
    };
  }, [enabled]);
}
