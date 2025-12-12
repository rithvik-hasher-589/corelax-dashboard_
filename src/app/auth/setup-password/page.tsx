"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { supabase } from "@/lib/supabase";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

export default function SetupPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  // Check if user is authenticated and can set password
  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (error) {
          console.error("Session check error:", error);
          toast({
            title: "Authentication Error",
            description: "Please use the invite link sent to your email.",
            variant: "destructive",
          });
          router.push("/login");
          return;
        }

        if (!session?.user) {
          console.log("No authenticated user found");
          toast({
            title: "Authentication Required",
            description: "Please use the invite link sent to your email.",
            variant: "destructive",
          });
          router.push("/login");
          return;
        }

        console.log("User authenticated:", session.user.email);
        setUserEmail(session.user.email || null);
      } catch (err) {
        console.error("Auth check error:", err);
        router.push("/login");
      } finally {
        setIsCheckingAuth(false);
      }
    };

    checkAuthStatus();
  }, [router, toast]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Basic validation - more than 8 characters
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setIsLoading(true);

    try {
      console.log("Attempting to set password for user");

      // Verify we still have a session before updating
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session?.user) {
        throw new Error(
          "Your session has expired. Please use the invite link again."
        );
      }

      console.log("Session verified, updating password");

      const userEmail = session.user.email;
      if (!userEmail) {
        throw new Error("No email found for password setup");
      }

      // Update the user's password and clear the setup flag
      const { data, error: updateError } = await supabase.auth.updateUser({
        password: password,
        data: {
          needs_password_setup: false, // Clear the flag
        },
      });

      if (updateError) {
        console.error("Password update error:", updateError);
        throw updateError;
      }

      console.log("Password update response:", data);

      // Test the password immediately by signing out and back in
      console.log("Testing password by signing out and back in...");

      await supabase.auth.signOut();

      // Try to sign in with the new password
      const { data: signInData, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: userEmail,
          password: password,
        });

      if (signInError) {
        console.error("Sign in with new password failed:", signInError);
        throw new Error(
          `Password was set but login failed: ${signInError.message}`
        );
      }

      console.log("Successfully signed in with new password:", signInData);

      toast({
        title: "Password Set Successfully!",
        description: "Your account is now ready. Redirecting to dashboard...",
      });

      // Wait a moment for the toast to show, then redirect
      setTimeout(() => {
        router.push("/");
      }, 1500);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error("Password setup error:", error);
      toast({
        title: "Password Setup Failed",
        description:
          error.message || "Failed to set password. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Show loading while checking auth
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin mr-2 h-8 w-8 border-t-2 border-b-2 border-current rounded-full mx-auto mb-4"></div>
          <p>Verifying your invitation...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <div className="w-full max-w-md">
        <Card className="w-full shadow-lg animate-in fade-in-50 duration-300">
          <CardHeader className="space-y-1">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-primary/10 p-3 rounded-full">
                <Lock className="h-8 w-8 text-primary" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold text-center">
              Set Your Password
            </CardTitle>
            <CardDescription className="text-center">
              Welcome to Corelax Dashboard{userEmail ? `, ${userEmail}` : ""}!
              Please set a secure password for your account.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <form onSubmit={onSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="password">New Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <p className="text-xs text-gray-500">
                  Password must be at least 8 characters long
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <span className="flex items-center">
                    <span className="animate-spin mr-2 h-4 w-4 border-t-2 border-b-2 border-current rounded-full"></span>
                    Setting Password...
                  </span>
                ) : (
                  "Set Password & Continue"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
