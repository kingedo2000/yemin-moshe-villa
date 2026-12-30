import { bookingMode } from "../runtime";
import { createMemoryStore } from "./memory";
import { createSupabaseStore } from "./supabase-store";
import type { Store } from "./types";

let liveStore: Store | null = null;
let demoStore: Store | null = null;

export function getStore(): Store | null {
  const mode = bookingMode();
  if (mode === "demo") {
    if (!demoStore) demoStore = createMemoryStore();
    return demoStore;
  }
  if (mode === "live") {
    if (!liveStore) liveStore = createSupabaseStore();
    return liveStore;
  }
  return null;
}
