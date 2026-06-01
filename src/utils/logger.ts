import { pino } from "pino";

import { LOG_LEVEL, LOG_PRETTY } from "@/CONFIG";

export const logger = pino({
  level: LOG_LEVEL,
  transport: LOG_PRETTY
    ? {
      target: "pino-pretty",
      options: {
        colorize: true,
        ignore: "pid,hostname",
        translateTime: "SYS:standard"
      }
    }
    : undefined
});
