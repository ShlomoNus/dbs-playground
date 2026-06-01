import { bool, cleanEnv, str, num } from "envalid";

import { nodeEnvOption } from "./consts/general";
import { loadLocalEnv } from "./utils/env";
loadLocalEnv();

export const CONFIG = cleanEnv(process.env, {
  LOG_LEVEL: str({ default: "info" }),
  LOG_PRETTY: bool({ default: false }),
  NODE_ENV: str({
    choices: nodeEnvOption
  }),
  PORT: num({ default: 8080 }),
  PG_URL: str({
    default: "postgresql://postgres:postgres@localhost:5432/app_db"
  }),
  REDIS_URL: str({
    default: "redis://localhost:6379"
  }),
  ES_ENDPOINT: str({
    default: "http://localhost:9200"
  })
});

export const {
  LOG_LEVEL,
  LOG_PRETTY,
  NODE_ENV,
  PORT,
  PG_URL,
  REDIS_URL,
  ES_ENDPOINT
} = CONFIG;

export default CONFIG;