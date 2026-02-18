// lib/auth.ts

import { supabase } from "./supabase";
import { User, UserRole } from "@/types";
import { User as SupabaseUser } from "@supabase/supabase-js";

/**
 * Safely fetches a user's profile using a user object from an existing session.
 * It does NOT call getSession() again, which prevents the RLS deadlock on refresh.
 * @param user The SupabaseUser object from a session.
 * @returns The user profile or null.
 */
export async function getProfileForUser(
  user: SupabaseUser
): Promise<User | null> {
  try {
    console.log("getProfileForUser: Fetching profile for user ID:", user.id);
    console.log("getProfileForUser: User email:", user.email);
    
    console.log("getProfileForUser: Starting profile query...");
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .single();
    
    console.log("getProfileForUser: Profile query completed");
    console.log("getProfileForUser: Query result:", { profile, error: error?.message });

    if (error) {
      if (error.code === "PGRST116") {
        // PGRST116 = "The result contains 0 rows"
        console.log("getProfileForUser: No profile found for user");
        return null;
      }
      console.error("getProfileForUser: Error fetching user profile:", error);
      return null;
    }

    console.log("getProfileForUser: Successfully fetched profile with role:", profile?.role);
    // Map profile row to app User type (profiles table has no membership_type; default to null)
    return {
      user_id: profile.user_id,
      role: profile.role as User["role"],
      franchise_id: profile.franchise_id ?? null,
      name: profile.name ?? "",
      phone: profile.phone ?? null,
      membership_type: null,
      is_approved: profile.is_approved ?? false,
      approved_by: profile.approved_by ?? null,
      approved_at: profile.approved_at ?? null,
      created_at: profile.created_at ?? null,
      updated_at: profile.updated_at ?? null,
    } satisfies User;
  } catch (error) {
    console.error("getProfileForUser: Exception during profile fetch:", error);
    return null;
  }
}

// The functions below are inefficient for a React app that uses an AuthContext.
// You should get the role from the `profile` object in the context instead of re-fetching.
// We are leaving them here for reference, but they should not be used in your components.

export function getNavItemsForRole(role: UserRole) {
  const baseItems = [{ name: "Overview", id: "overview" }];

  switch (role) {
    case "master_admin":
      return [
        ...baseItems,
        { name: "Franchises", id: "franchises" },
        { name: "All Locations", id: "locations" },
        { name: "Financial Overview", id: "financials" },
        { name: "Users", id: "users" },
        { name: "Payments", id: "payments" },
        { name: "Sessions", id: "sessions" },
        { name: "Settings", id: "settings" },
      ];

    case "franchisee":
      return [
        ...baseItems,
        { name: "My Locations", id: "locations" },
        { name: "Staff Management", id: "staff" },
        { name: "Revenue", id: "revenue" },
        { name: "Chairs", id: "chairs" },
        { name: "Sessions", id: "sessions" },
        { name: "Settings", id: "settings" },
      ];

    case "staff":
      return [
        ...baseItems,
        { name: "Chairs", id: "chairs" },
        { name: "Sessions", id: "sessions" },
        { name: "Customers", id: "customers" },
        { name: "Settings", id: "settings" },
      ];

    case "customer":
      return [
        ...baseItems,
        { name: "My Sessions", id: "my-sessions" },
        { name: "Membership", id: "membership" },
        { name: "Settings", id: "settings" },
      ];

    default:
      return baseItems;
  }
}
