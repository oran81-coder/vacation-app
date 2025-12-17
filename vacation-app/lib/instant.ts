import { init } from "@instantdb/react";
import { schema } from "../instant.schema";

const APP_ID = process.env.NEXT_PUBLIC_INSTANT_APP_ID || "6f5c55b4-f51e-4975-9473-ac643ad48571";

// Initialize Instant.dev with schema
export const db = init({
  appId: APP_ID,
  schema,
});

export type DB = typeof db;

