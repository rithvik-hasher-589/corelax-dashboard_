// AuthWrapper.tsx

"use client";

import { useEffect, useState, createContext, useContext } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { User as SupabaseUser } from "@supabase/supabase-js";
import { User, UserRole } from "@/types";
// Import the new, safe function
import { getProfileForUser } from "@/lib/auth";

interface AuthContextType {
  user: SupabaseUser | null;
  profile: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
});

export const useAuth = () => useContext(AuthContext);

interface AuthWrapperProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export default function AuthWrapper({
  children,
  allowedRoles,
}: AuthWrapperProps) {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    let isMounted = true;

    async function initializeAuth() {
      try {
        console.log("AuthWrapper: Starting auth initialization...");
        
        // First, get the current session
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        console.log("AuthWrapper: Session check result:", { 
          hasSession: !!session, 
          userId: session?.user?.id,
          error: sessionError?.message 
        });

        if (!isMounted) return;

        if (session?.user) {
          console.log("AuthWrapper: User found, fetching profile...");
          const userProfile = await getProfileForUser(session.user);
          console.log("AuthWrapper: Profile fetch result:", { hasProfile: !!userProfile, role: userProfile?.role });

          if (!isMounted) return;

          if (userProfile) {
            setUser(session.user);
            setProfile(userProfile);

            if (allowedRoles && !allowedRoles.includes(userProfile.role)) {
              console.log("AuthWrapper: Role mismatch. Redirecting...");
              router.push("/unauthorized");
            }
          } else {
            console.log("AuthWrapper: No profile found for user. Signing out.");
            await supabase.auth.signOut();
          }
        } else {
          console.log("AuthWrapper: No session found. Redirecting to login.");
          setUser(null);
          setProfile(null);
          router.push("/login");
        }

        if (isMounted) {
          setLoading(false);
        }
      } catch (error) {
        console.error("AuthWrapper: Error during auth initialization:", error);
        if (isMounted) {
          setLoading(false);
          setUser(null);
          setProfile(null);
          router.push("/login");
        }
      }
    }

    // Initialize auth state
    initializeAuth();

    // Set up auth state change listener
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("AuthWrapper: Auth state changed:", event);
      
      if (!isMounted) return;

      if (event === 'SIGNED_OUT' || !session) {
        setUser(null);
        setProfile(null);
        router.push("/login");
        setLoading(false);
      } else if (event === 'SIGNED_IN') {
        // Only re-initialize on sign in, not token refresh
        initializeAuth();
      } else if (event === 'TOKEN_REFRESHED' && session) {
        // For token refresh, just update the user without full re-initialization
        if (session.user && user?.id === session.user.id) {
          setUser(session.user);
        }
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router, allowedRoles]);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user || !profile) {
    // We are either redirecting or have no user. Don't render children.
    return null;
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading: false }}>
      {children}
    </AuthContext.Provider>
  );
}
