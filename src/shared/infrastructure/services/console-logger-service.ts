/* eslint-disable indent */
import { LogLevel, LoggerService } from '../../application/services/logger-service.js'

/**
 * Console implementation of the LoggerService
 */
export class ConsoleLoggerService extends LoggerService {
  /**
   * Creates a new console logger service
   * @param minLevel - The minimum log level to output
   * @param enableTimestamps - Whether to include timestamps in log messages
   */
  constructor(
    minLevel: LogLevel = LogLevel.INFO,
    private readonly enableTimestamps: boolean = true
  ) {
    super(minLevel)
  }

  /**
   * Formats and logs a message to the console
   * @param level - The log level
   * @param message - The message to log
   * @param context - Optional context data
   */
  protected logMessage(level: LogLevel, message: string, context?: Record<string, unknown>): void {
    const timestamp = this.enableTimestamps ? `[${new Date().toISOString()}] ` : ''
    const formattedMessage = `${timestamp}${level.toUpperCase()}: ${message}`

    switch (level) {
      case LogLevel.DEBUG:
        // eslint-disable-next-line no-console
        console.debug(formattedMessage, context)
        break
      case LogLevel.INFO:
        // eslint-disable-next-line no-console
        console.info(formattedMessage, context)
        break
      case LogLevel.WARN:
        // eslint-disable-next-line no-console
        console.warn(formattedMessage, context)
        break
      case LogLevel.ERROR:
        console.error(formattedMessage, context)
        break
    }
  }
}
