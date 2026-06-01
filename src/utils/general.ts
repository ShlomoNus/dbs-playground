import { NODE_ENV } from "@/CONFIG";
import { testingNodeEnvOption } from "@/consts/general";

export function isTestingEnvironment(): boolean {
  return testingNodeEnvOption.includes(NODE_ENV);
}
