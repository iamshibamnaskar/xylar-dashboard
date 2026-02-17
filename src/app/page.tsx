"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { useAuth } from "@/contexts/auth-context";

export default function LoginPage() {
  const { isAuthenticated, vua } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated) {
      if (vua) {
        router.replace("/dashboard/mutual-funds");
      } else {
        router.replace("/dashboard");
      }
    }
  }, [isAuthenticated, vua, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-neutral-50 to-neutral-100 p-4 dark:from-neutral-950 dark:to-neutral-900">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight">Xylar Dashboard</h1>
        <p className="mt-2 text-muted-foreground">
          Sign in to access your investment portfolio
        </p>
      </div>
      <LoginForm />
    </div>
  );
}
