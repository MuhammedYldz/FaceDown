export const DEFAULT_DURATION_MINUTES = 25;
export const MIN_DURATION_MINUTES = 5;
export const MAX_DURATION_MINUTES = 120;

export const SENSOR_UPDATE_INTERVAL_MS = 100;
export const PITCH_THRESHOLD_DEGREES = 150;
export const STABILITY_VARIANCE_THRESHOLD = 0.1;
export const STABILITY_SAMPLE_COUNT = 10;
export const STABILITY_MIN_SAMPLES = 5;

export const HAPTIC_HEARTBEAT_INTERVAL_MS = 5 * 60 * 1000;

export const SCREEN_STYLES = {
  setup: {
    container: "flex-1 bg-white dark:bg-gray-900 items-center justify-center px-6",
    title: "text-3xl font-bold text-gray-900 dark:text-white mb-8",
    dial: "w-64 h-64 rounded-full border-4 border-gray-200 dark:border-gray-700",
    button: "mt-8 px-12 py-4 bg-black dark:bg-white rounded-full",
    buttonText: "text-white dark:text-black text-xl font-semibold",
  },
  active: {
    container: "flex-1 bg-black items-center justify-center",
  },
  shame: {
    container: "flex-1 bg-red-600 items-center justify-center",
    text: "text-white text-4xl font-black tracking-tight",
    subtext: "text-red-200 text-lg mt-4",
    timer: "text-white/50 text-6xl font-mono mt-8",
  },
  complete: {
    container: "flex-1 bg-emerald-500 items-center justify-center",
    icon: "text-white text-8xl mb-6",
    title: "text-white text-3xl font-bold",
    duration: "text-emerald-100 text-xl mt-2",
    button:
      "mt-12 px-8 py-3 bg-white/20 rounded-full border-2 border-white",
    buttonText: "text-white text-lg font-medium",
  },
  waiting: {
    container:
      "flex-1 bg-gray-100 dark:bg-gray-800 items-center justify-center",
    text: "text-2xl text-gray-600 dark:text-gray-300 text-center px-8",
    icon: "text-6xl mb-6",
  },
} as const;

export const HISTORY_STYLES = {
  container: "flex-1 bg-gray-50 dark:bg-gray-900",
  header: "px-6 py-4 border-b border-gray-200 dark:border-gray-800",
  headerText: "text-2xl font-bold text-gray-900 dark:text-white",
  list: "px-4 py-2",
  item: {
    success:
      "flex-row items-center p-4 mb-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl",
    failed:
      "flex-row items-center p-4 mb-2 bg-red-50 dark:bg-red-900/20 rounded-xl",
  },
  itemText: {
    success: "text-emerald-700 dark:text-emerald-300",
    failed: "text-red-700 dark:text-red-300",
  },
} as const;
