"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
import { useAuth } from "@/contexts/auth-context";
import { api, ApiError } from "@/lib/api";

export function VuaForm() {
  const [vua, setVua] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { setVua: saveVua, setConsentId } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const trimmed = vua.trim();
    if (!trimmed) {
      setError("Please enter your VUA");
      return;
    }
    setLoading(true);
    try {
      const response = await api.getConsent({ vua: trimmed });
      console.log("getConsent response:", response);
      saveVua(trimmed);
      const consentId = response?.data?.id ?? null;
      setConsentId(consentId);
      router.push(
        consentId
          ? `/dashboard/mutual-funds?id=${consentId}`
          : "/dashboard/mutual-funds",
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Failed to create consent. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="space-y-1 text-center">
        <CardTitle className="text-2xl font-bold">Enter VUA</CardTitle>
        <CardDescription>
          Please provide your Virtual UCC (VUA) to view your mutual fund
          investments
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="vua">VUA (Virtual UCC)</Label>
            <Input
              id="vua"
              type="text"
              placeholder="Enter your VUA"
              value={vua}
              onChange={(e) => setVua(e.target.value)}
            />
          </div>
          {error && (
            <p className="text-sm text-destructive font-medium">{error}</p>
          )}
          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? "Creating consent..." : "Continue"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
