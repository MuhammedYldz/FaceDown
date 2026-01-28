import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback } from "react";

import { Session } from "../types";
import { logger } from "../utils/logger";

const STORAGE_KEY = "facedown.sessions";

export function useSessionStorage() {
  const loadSessions = useCallback(async (): Promise<Session[]> => {
    try {
      logger.debug("Loading sessions from storage");
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (!stored) {
        logger.debug("No sessions found in storage");
        return [];
      }
      
      // Parse the string to JSON
      const parsed = JSON.parse(stored);
      
      // Validate and sanitize the data - ensure it's an array
      if (!Array.isArray(parsed)) {
        logger.warn("Stored sessions is not an array, clearing corrupted data");
        await AsyncStorage.removeItem(STORAGE_KEY);
        return [];
      }
      
      // Sanitize each session to ensure proper types, especially booleans
      const sessions: Session[] = parsed
        .map((session: any) => {
          // Validate required fields and ensure correct types
          if (!session || typeof session.id !== 'string' || typeof session.startTime !== 'number') {
            return null;
          }
          
          return {
            id: String(session.id),
            startTime: Number(session.startTime),
            targetDuration: Number(session.targetDuration || 0),
            actualDuration: Number(session.actualDuration || 0),
            // CRITICAL: Convert string "true"/"false" to actual boolean
            // This is the fix for "String cannot be cast to Boolean" error
            completed: session.completed === true || session.completed === "true" || session.completed === 1,
            interruptCount: Number(session.interruptCount || 0),
          };
        })
        .filter((session: Session | null): session is Session => session !== null);
      
      logger.debug("Sessions loaded from storage", { count: sessions.length });
      return sessions;
    } catch (error) {
      logger.error("Failed to load sessions from storage", error);
      // Clear corrupted data on error
      try {
        await AsyncStorage.removeItem(STORAGE_KEY);
      } catch (clearError) {
        logger.error("Failed to clear corrupted storage", clearError);
      }
      return [];
    }
  }, []);

  const saveSessions = useCallback(async (sessions: Session[]) => {
    try {
      logger.debug("Saving sessions to storage", { count: sessions.length });
      
      // Ensure all sessions have proper types before stringifying
      const sanitizedSessions = sessions.map((session) => ({
        id: String(session.id),
        startTime: Number(session.startTime),
        targetDuration: Number(session.targetDuration),
        actualDuration: Number(session.actualDuration),
        // CRITICAL: Ensure completed is always a boolean, not a string
        completed: Boolean(session.completed),
        interruptCount: Number(session.interruptCount),
      }));
      
      // Convert to string before saving (AsyncStorage requires string)
      const jsonString = JSON.stringify(sanitizedSessions);
      await AsyncStorage.setItem(STORAGE_KEY, jsonString);
      logger.debug("Sessions saved successfully");
    } catch (error) {
      logger.error("Failed to save sessions to storage", error);
      throw error;
    }
  }, []);

  const clearSessions = useCallback(async () => {
    try {
      logger.info("Clearing all sessions from storage");
      await AsyncStorage.removeItem(STORAGE_KEY);
      logger.info("Sessions cleared successfully");
    } catch (error) {
      logger.error("Failed to clear sessions from storage", error);
      throw error;
    }
  }, []);

  return { loadSessions, saveSessions, clearSessions };
}
