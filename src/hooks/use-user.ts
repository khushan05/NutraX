"use client";

import type { User as SupabaseUser } from "@supabase/supabase-js";
import { useEffect, useState } from "react";

import { createClient } from "@/lib/supabase/client";
import type { UserProfile, UserProfileRow } from "@/types";

interface UseUserResult {
  user: SupabaseUser | null;
  profile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
}

function mapUserProfile(row: UserProfileRow): UserProfile {
  return {
    id: row.id,
    userId: row.user_id,
    fullName: row.full_name,
    avatarUrl: row.avatar_url,
    dateOfBirth: row.date_of_birth,
    biologicalSex: row.biological_sex,
    goals: row.goals ?? [],
    dietaryRestrictions: row.dietary_restrictions ?? [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function useUser(): UseUserResult {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    let isMounted = true;

    async function loadUser() {
      setIsLoading(true);
      setError(null);

      const {
        data: { user: authUser },
        error: userError,
      } = await supabase.auth.getUser();

      if (!isMounted) {
        return;
      }

      if (userError) {
        setUser(null);
        setProfile(null);
        setError(userError.message);
        setIsLoading(false);
        return;
      }

      setUser(authUser);

      if (!authUser) {
        setProfile(null);
        setIsLoading(false);
        return;
      }

      const { data: profileRow, error: profileError } = await supabase
        .from("user_profiles")
        .select("*")
        .eq("user_id", authUser.id)
        .maybeSingle();

      if (!isMounted) {
        return;
      }

      if (profileError) {
        setProfile(null);
        setError(profileError.message);
      } else {
        setProfile(profileRow ? mapUserProfile(profileRow) : null);
      }

      setIsLoading(false);
    }

    void loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void loadUser();
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return { user, profile, isLoading, error };
}
