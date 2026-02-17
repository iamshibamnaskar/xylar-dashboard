"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Copy, Loader2 } from "lucide-react";
import { MutualFundCard } from "@/components/dashboard/mutual-fund-card";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/contexts/auth-context";
import { api, ApiError } from "@/lib/api";
import {
  extractHoldingsFromSession,
  type HoldingDisplay,
} from "@/lib/session-utils";

const POLL_INTERVAL_MS = 2000;
const COMPLETED_STATUS = "COMPLETED";
const CONSENT_WEBVIEW_BASE_URL = "https://fiu-uat.setu.co/v2/consents/webview";

export default function MutualFundsPage() {
  const { vua, isHydrated } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const consentId = searchParams.get("id");

  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [holdings, setHoldings] = useState<HoldingDisplay[]>([]);
  const [sessionLoading, setSessionLoading] = useState(false);
  const [sessionError, setSessionError] = useState<string | null>(null);

  const webviewUrl = consentId
    ? `${CONSENT_WEBVIEW_BASE_URL}/${encodeURIComponent(consentId)}`
    : null;

  const handleCopyLink = useCallback(async () => {
    if (!webviewUrl) return;
    try {
      await navigator.clipboard.writeText(webviewUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }, [webviewUrl]);

  const fetchConsentStatus = useCallback(async () => {
    if (!consentId) return;
    try {
      const response = await api.getConsentStatus(consentId);
      setStatus(response.data.status);
      setError(null);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Failed to fetch consent status");
      }
    } finally {
      setLoading(false);
    }
  }, [consentId]);

  const fetchSessionData = useCallback(async () => {
    if (!consentId) return;
    setSessionLoading(true);
    setSessionError(null);
    try {
      const response = await api.getSession(consentId);
      const extracted = extractHoldingsFromSession(response);
      setHoldings(extracted);
    } catch (err) {
      if (err instanceof ApiError) {
        setSessionError(err.message);
      } else {
        setSessionError("Failed to fetch session data");
      }
      setHoldings([]);
    } finally {
      setSessionLoading(false);
    }
  }, [consentId]);

  useEffect(() => {
    if (!isHydrated) return;
    // if (!vua) {
    //   router.replace("/dashboard");
    // }
  }, [isHydrated, vua, router]);

  useEffect(() => {
    if (!consentId) {
      router.replace("/dashboard");
      return;
    }

    void fetchConsentStatus();

    if (status === COMPLETED_STATUS) return;

    const intervalId = setInterval(() => {
      void fetchConsentStatus();
    }, POLL_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [consentId, fetchConsentStatus, status]);

  useEffect(() => {
    if (status === COMPLETED_STATUS && consentId) {
      void fetchSessionData();
    }
  }, [status, consentId, fetchSessionData]);

  if (!isHydrated) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // if (!vua) return null;

  if (!consentId) return null;

  const isCompleted = status === COMPLETED_STATUS;

  if (!isCompleted) {
    return (
      <div className="space-y-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Mutual Fund Investments
            </h1>
            <p className="mt-1 text-muted-foreground">
              VUA: {vua || "-----"} • Waiting for consent to be completed
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push("/dashboard")}
            className="shrink-0"
          >
            Back to VUA
          </Button>
        </div>
        <Card className="max-w-md">
          <CardHeader className="space-y-1 text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              <Loader2 className="size-5 animate-spin" />
              Consent in progress
            </CardTitle>
            <CardDescription>
              {loading
                ? "Fetching consent status..."
                : error
                  ? error
                  : `Current status: ${status ?? "Unknown"}`}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-center text-sm">
            <p className="text-muted-foreground">
              Please complete the consent flow in the webview. This page will
              update automatically when the consent is linked.
            </p>
            {webviewUrl && (
              <div className="space-y-2">
                <p className="text-left font-medium">Consent webview link:</p>
                <div className="flex items-center gap-2 rounded-md border bg-muted/50 p-3">
                  <a
                    href={webviewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-w-0 flex-1 truncate text-left text-xs text-primary hover:underline"
                  >
                    {webviewUrl}
                  </a>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handleCopyLink}
                    className="shrink-0"
                    title="Copy link"
                  >
                    <Copy className="size-4" />
                  </Button>
                </div>
                {copied && (
                  <p className="text-left text-xs text-green-600 dark:text-green-400">
                    Link copied to clipboard
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Mutual Fund Investments
          </h1>
          <p className="mt-1 text-muted-foreground">
            Your investment portfolio overview
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.push("/dashboard")}
          className="shrink-0"
        >
          Enter New VUA
        </Button>
      </div>
      {sessionLoading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="size-8 animate-spin text-muted-foreground" />
        </div>
      ) : sessionError ? (
        <Card>
          <CardContent className="py-8 text-center text-destructive">
            {sessionError}
          </CardContent>
        </Card>
      ) : holdings.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No holdings found
          </CardContent>
        </Card>
      ) : (
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {holdings.map((fund) => (
            <MutualFundCard key={fund.id} fund={fund} />
          ))}
        </div>
      )}
    </div>
  );
}
