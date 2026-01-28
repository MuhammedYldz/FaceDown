type LogLevel = "debug" | "info" | "warn" | "error";

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: number;
  data?: unknown;
}

class Logger {
  private logs: LogEntry[] = [];
  private maxLogs = 100;
  private debugEnabled = __DEV__;

  private log(level: LogLevel, message: string, data?: unknown) {
    const entry: LogEntry = {
      level,
      message,
      timestamp: Date.now(),
      data,
    };

    this.logs.push(entry);
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    const prefix = `[FaceDown ${level.toUpperCase()}]`;
    const timestamp = new Date(entry.timestamp).toISOString();

    if (level === "error") {
      console.error(`${prefix} ${timestamp} - ${message}`, data || "");
    } else if (level === "warn") {
      console.warn(`${prefix} ${timestamp} - ${message}`, data || "");
    } else if (this.debugEnabled || level === "info") {
      console.log(`${prefix} ${timestamp} - ${message}`, data || "");
    }
  }

  debug(message: string, data?: unknown) {
    if (this.debugEnabled) {
      this.log("debug", message, data);
    }
  }

  info(message: string, data?: unknown) {
    this.log("info", message, data);
  }

  warn(message: string, data?: unknown) {
    this.log("warn", message, data);
  }

  error(message: string, error?: unknown) {
    const errorData =
      error instanceof Error
        ? { message: error.message, stack: error.stack, name: error.name }
        : error;
    this.log("error", message, errorData);
  }

  getLogs(): LogEntry[] {
    return [...this.logs];
  }

  clearLogs() {
    this.logs = [];
  }

  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }
}

export const logger = new Logger();
