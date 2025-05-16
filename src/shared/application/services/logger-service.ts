/**
 * Log level enum to represent different logging priorities
 */
export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error'
}

/**
 * Interface for logger implementations
 */
export interface Logger {
  /**
   * Log a debug message
   * @param message - The message to log
   * @param context - Optional context data
   */
  debug(message: string, context?: Record<string, unknown>): void

  /**
   * Log an info message
   * @param message - The message to log
   * @param context - Optional context data
   */
  info(message: string, context?: Record<string, unknown>): void

  /**
   * Log a warning message
   * @param message - The message to log
   * @param context - Optional context data
   */
  warn(message: string, context?: Record<string, unknown>): void

  /**
   * Log an error message
   * @param message - The message to log
   * @param error - Optional error object
   * @param context - Optional context data
   */
  error(message: string, error?: Error, context?: Record<string, unknown>): void
}

/**
 * Abstract logger service providing common functionality
 */
export abstract class LoggerService implements Logger {
  /**
   * Creates a new logger service
   * @param minLevel - The minimum log level to output
   */
  constructor(protected readonly minLevel: LogLevel = LogLevel.INFO) {}

  /**
   * Log a debug message
   * @param message - The message to log
   * @param context - Optional context data
   */
  public debug(message: string, context?: Record<string, unknown>): void {
    if (this.shouldLog(LogLevel.DEBUG)) {
      this.logMessage(LogLevel.DEBUG, message, context)
    }
  }

  /**
   * Log an info message
   * @param message - The message to log
   * @param context - Optional context data
   */
  public info(message: string, context?: Record<string, unknown>): void {
    if (this.shouldLog(LogLevel.INFO)) {
      this.logMessage(LogLevel.INFO, message, context)
    }
  }

  /**
   * Log a warning message
   * @param message - The message to log
   * @param context - Optional context data
   */
  public warn(message: string, context?: Record<string, unknown>): void {
    if (this.shouldLog(LogLevel.WARN)) {
      this.logMessage(LogLevel.WARN, message, context)
    }
  }

  /**
   * Log an error message
   * @param message - The message to log
   * @param error - Optional error object
   * @param context - Optional context data
   */
  public error(message: string, error?: Error, context?: Record<string, unknown>): void {
    if (this.shouldLog(LogLevel.ERROR)) {
      this.logMessage(LogLevel.ERROR, message, { ...(context || {}), error })
    }
  }

  /**
   * Check if a specific log level should be logged based on minimum level
   * @param level - The log level to check
   * @returns True if the level should be logged
   */
  protected shouldLog(level: LogLevel): boolean {
    const levels = [LogLevel.DEBUG, LogLevel.INFO, LogLevel.WARN, LogLevel.ERROR]
    const minLevelIndex = levels.indexOf(this.minLevel)
    const currentLevelIndex = levels.indexOf(level)
    return currentLevelIndex >= minLevelIndex
  }

  /**
   * Implementation-specific logging logic
   * @param level - The log level
   * @param message - The message to log
   * @param context - Optional context data
   */
  protected abstract logMessage(
    level: LogLevel,
    message: string,
    context?: Record<string, unknown>
  ): void
}
