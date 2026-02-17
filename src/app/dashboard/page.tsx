"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { VuaForm } from "@/components/dashboard/vua-form";
import { useAuth } from "@/contexts/auth-context";

export default function DashboardPage() {
  const { vua, consentId } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (vua && consentId) {
      router.replace(`/dashboard/mutual-funds?id=${consentId}`);
    }
  }, [vua, consentId, router]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold tracking-tight">Enter your VUA</h1>
        <p className="mt-2 text-muted-foreground">
          Virtual UCC is required to view your mutual fund investments
        </p>
      </div>
      <VuaForm />
    </div>
  );
}
