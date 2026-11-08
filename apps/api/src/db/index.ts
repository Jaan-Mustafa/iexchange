import { drizzle } from "drizzle-orm/d1";
import type { Bindings } from "../types";
import * as schema from "./schema";

export function getDb(env: Bindings) {
  return drizzle(env.DB, { schema });
}

export type Db = ReturnType<typeof getDb>;
export { schema };
