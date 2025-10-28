import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/components/SupabaseAuthProvider"
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export function LoginForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const { user, signInWithGoogle, loading } = useAuth();
  const router = useRouter();
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [hasRedirected, setHasRedirected] = useState(false);

  useEffect(() => {
    if (user && !hasRedirected) {
      setHasRedirected(true);
      router.push("/install-required"); // Redirect to install check if logged in
    }
  }, [user, router, hasRedirected]);
  return (
    <div className={cn("flex flex-col gap-6 ", className)} {...props}>
      <Card className="overflow-hidden ">
        <CardContent className="grid p-0 md:grid-cols-2 min-h-[600px]">
          <div className="p-6 md:p-8 flex flex-col justify-center">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col items-center text-center">
                <h1 className="text-2xl font-bold">Welcome back</h1>
                <p className="text-balance text-muted-foreground">
                  Login to your DirectStudio account
                </p>
              </div>
              {!loading && !user ? (
                <Button 
                  variant="outline" 
                  className="w-full" 
                  onClick={() => {
                    setIsLoggingIn(true);
                    signInWithGoogle();
                  }}
                  disabled={isLoggingIn}
                >
                  {isLoggingIn ? (
                    "Logging in..."
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                        <path
                          d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
                          fill="currentColor"
                        />
                      </svg>
                      Login with Google
                    </>
                  )}
                </Button>
              ) : (
                <Button variant="outline"  disabled className="w-full">Redirecting...</Button>
                
              )}
              <div className="text-center text-sm">
                Don&apos;t have an account?{" "}
                <span className="underline underline-offset-4 cursor-pointer">
                  {!loading && !user ? (
                    <span 
                      onClick={() => {
                        setIsLoggingIn(true);
                        signInWithGoogle();
                      }}
                    >
                      {isLoggingIn ? "Logging in..." : "Sign Up"}
                    </span>
                  ) : (
                    <p>Redirecting...</p>
                  )}
                </span>
              </div>
            </div>
          </div>
          <div className="relative hidden bg-muted md:block">
            <img
              src="/banner2.webp"
              alt="Image"
              className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
            />
          </div>
        </CardContent>

      </Card>
      <div className="text-balance text-center text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-primary">
        By clicking continue, you agree to our <a href="/compliance/terms">Terms of Service</a>{" "}
        and <a href="/compliance/privacy">Privacy Policy</a>.
      </div>
    </div>
  )
}
