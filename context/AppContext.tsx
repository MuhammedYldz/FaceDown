import React, { createContext, useContext, useEffect, useReducer } from "react";

import { useSessionStorage } from "../hooks/useSessionStorage";
import { AppContextState, AppState, Session } from "../types";
import { DEFAULT_DURATION_MINUTES } from "../utils/constants";
import { logger } from "../utils/logger";

type Action =
  | { type: "SET_TARGET_DURATION"; minutes: number }
  | { type: "SET_APP_STATE"; appState: AppState }
  | { type: "SET_ELAPSED_TIME"; elapsedTime: number }
  | { type: "LOAD_SESSIONS"; sessions: Session[] }
  | { type: "START_SESSION"; session: Session }
  | { type: "INCREMENT_INTERRUPT" }
  | { type: "COMPLETE_SESSION"; actualDuration: number }
  | { type: "FAIL_SESSION"; actualDuration: number }
  | { type: "RESET_SESSION" };

interface AppContextValue extends AppContextState {
  setTargetDurationMinutes: (minutes: number) => void;
  setAppState: (appState: AppState) => void;
  setElapsedTime: (elapsedTime: number) => void;
  startSession: () => Session;
  completeSession: (actualDuration: number) => void;
  failSession: (actualDuration: number) => void;
  incrementInterrupt: () => void;
  resetSession: () => void;
}

const initialState: AppContextState = {
  appState: "setup",
  targetDuration: DEFAULT_DURATION_MINUTES * 60,
  elapsedTime: 0,
  currentSession: null,
  sessions: [],
};

function reducer(state: AppContextState, action: Action): AppContextState {
  switch (action.type) {
    case "SET_TARGET_DURATION":
      return {
        ...state,
        targetDuration: action.minutes * 60,
      };
    case "SET_APP_STATE":
      return {
        ...state,
        appState: action.appState,
      };
    case "SET_ELAPSED_TIME":
      return {
        ...state,
        elapsedTime: action.elapsedTime,
      };
    case "LOAD_SESSIONS":
      return {
        ...state,
        sessions: action.sessions,
      };
    case "START_SESSION":
      return {
        ...state,
        currentSession: action.session,
        elapsedTime: 0,
      };
    case "INCREMENT_INTERRUPT":
      if (!state.currentSession) return state;
      return {
        ...state,
        currentSession: {
          ...state.currentSession,
          interruptCount: state.currentSession.interruptCount + 1,
        },
      };
    case "COMPLETE_SESSION": {
      if (!state.currentSession) return state;
      const completed = {
        ...state.currentSession,
        actualDuration: action.actualDuration,
        completed: true,
      };
      return {
        ...state,
        currentSession: completed,
        sessions: [completed, ...state.sessions],
      };
    }
    case "FAIL_SESSION": {
      if (!state.currentSession) return state;
      const failed = {
        ...state.currentSession,
        actualDuration: action.actualDuration,
        completed: false,
      };
      return {
        ...state,
        currentSession: failed,
        sessions: [failed, ...state.sessions],
      };
    }
    case "RESET_SESSION":
      return {
        ...state,
        elapsedTime: 0,
        currentSession: null,
      };
    default:
      return state;
  }
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/427a6f88-a636-467a-899b-bf81e89a952a',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AppContext.tsx:114',message:'AppProvider render start',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
  // #endregion
  const [state, dispatch] = useReducer(reducer, initialState);
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/427a6f88-a636-467a-899b-bf81e89a952a',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AppContext.tsx:118',message:'AppProvider useReducer completed',data:{appState:state.appState},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
  // #endregion
  const { loadSessions, saveSessions } = useSessionStorage();
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/427a6f88-a636-467a-899b-bf81e89a952a',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AppContext.tsx:121',message:'AppProvider useSessionStorage completed',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
  // #endregion

  useEffect(() => {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/427a6f88-a636-467a-899b-bf81e89a952a',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AppContext.tsx:125',message:'AppProvider loadSessions useEffect start',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
    // #endregion
    
    // Load sessions with proper error handling for corrupted AsyncStorage data
    loadSessions()
      .then((sessions) => {
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/427a6f88-a636-467a-899b-bf81e89a952a',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AppContext.tsx:129',message:'AppProvider sessions loaded',data:{count:sessions.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
        // #endregion
        logger.info("Sessions loaded", { count: sessions.length });
        // Only dispatch if we have valid sessions array
        if (Array.isArray(sessions)) {
          dispatch({ type: "LOAD_SESSIONS", sessions });
        }
      })
      .catch((error) => {
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/427a6f88-a636-467a-899b-bf81e89a952a',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AppContext.tsx:135',message:'AppProvider loadSessions error',data:{error:String(error)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
        // #endregion
        logger.error("Failed to load sessions - corrupted data may have been cleared", error);
        // Dispatch empty array to ensure app state is valid
        dispatch({ type: "LOAD_SESSIONS", sessions: [] });
      });
  }, [loadSessions]);

  useEffect(() => {
    if (state.sessions.length > 0) {
      saveSessions(state.sessions).catch((error) => {
        logger.error("Failed to save sessions", error);
      });
    }
  }, [saveSessions, state.sessions]);

  const setTargetDurationMinutes = (minutes: number) => {
    dispatch({ type: "SET_TARGET_DURATION", minutes });
  };

  const setAppState = (appState: AppState) => {
    dispatch({ type: "SET_APP_STATE", appState });
  };

  const setElapsedTime = (elapsedTime: number) => {
    dispatch({ type: "SET_ELAPSED_TIME", elapsedTime });
  };

  const startSession = () => {
    try {
      const session: Session = {
        id: `${Date.now()}`,
        startTime: Date.now(),
        targetDuration: state.targetDuration,
        actualDuration: 0,
        completed: false,
        interruptCount: 0,
      };
      logger.info("Session started", { sessionId: session.id, targetDuration: session.targetDuration });
      dispatch({ type: "START_SESSION", session });
      return session;
    } catch (error) {
      logger.error("Error starting session", error);
      throw error;
    }
  };

  const completeSession = (actualDuration: number) => {
    try {
      logger.info("Session completed", { actualDuration });
      dispatch({ type: "COMPLETE_SESSION", actualDuration });
    } catch (error) {
      logger.error("Error completing session", error);
    }
  };

  const failSession = (actualDuration: number) => {
    try {
      logger.info("Session failed", { actualDuration });
      dispatch({ type: "FAIL_SESSION", actualDuration });
    } catch (error) {
      logger.error("Error failing session", error);
    }
  };

  const incrementInterrupt = () => {
    dispatch({ type: "INCREMENT_INTERRUPT" });
  };

  const resetSession = () => {
    dispatch({ type: "RESET_SESSION" });
  };

  const value: AppContextValue = {
    ...state,
    setTargetDurationMinutes,
    setAppState,
    setElapsedTime,
    startSession,
    completeSession,
    failSession,
    incrementInterrupt,
    resetSession,
  };

  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/427a6f88-a636-467a-899b-bf81e89a952a',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AppContext.tsx:195',message:'AppProvider returning Provider',data:{appState:value.appState},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
  // #endregion

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within AppProvider");
  }
  return context;
}
