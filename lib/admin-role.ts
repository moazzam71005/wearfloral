import type { User } from "@supabase/supabase-js";

/**
 * Only decides which screens to show. Data access is enforced by RLS, which
 * trusts app_metadata.role alone (migration 008). The user_metadata check stays
 * so the owner can still sign in before that migration has been run.
 */
export function isAdminUser(user: Pick<User, "app_metadata" | "user_metadata">): boolean {
  return user.user_metadata?.is_admin === true || user.app_metadata?.role === "admin";
}
