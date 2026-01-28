export type AppState = "setup" | "waiting" | "active" | "paused" | "complete";

export interface Session {
  id: string;
  startTime: number;
  targetDuration: number;
  actualDuration: number;
  completed: boolean;
  interruptCount: number;
}

export interface AppContextState {
  appState: AppState;
  targetDuration: number;
  elapsedTime: number;
  currentSession: Session | null;
  sessions: Session[];
}

export type SessionResult = "completed" | "failed";
