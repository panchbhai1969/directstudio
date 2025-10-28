"use client";

import { LoginForm } from "@/components/login-form";
import { useAuth } from "@/components/SupabaseAuthProvider";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

export default function LoginPage() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");

  // Redirect is handled by login-form component to avoid duplicate redirects

  return (
    
    <div>
      {/* <h1>Login</h1>
      {!session ? (
        <button onClick={() => signIn("google")}>Sign in with Google</button>
      ) : (
        <p>Redirecting...</p>
      )} */}
      <div className="flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10">
        <div className="w-full max-w-sm md:max-w-3xl">
          <LoginForm />
        </div>
      </div>
    </div>
    
  );
}


