import { useAudioPlayer } from "expo-audio";

import { logger } from "./logger";

const successChime = require("../assets/sounds/success-chime.wav");

export function useSuccessChime() {
  const player = useAudioPlayer(successChime);

  const play = async () => {
    try {
      if (!player) {
        logger.warn("Audio player not initialized");
        return;
      }

      logger.debug("Playing success chime");
      player.seekTo(0);
      await player.play();
      logger.info("Success chime played");
    } catch (error) {
      logger.error("Failed to play success chime", error);
    }
  };

  return { play };
}
