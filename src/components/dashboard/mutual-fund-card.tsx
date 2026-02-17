"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { HoldingDisplay } from "@/lib/session-utils";
import { TrendingDown, TrendingUp } from "lucide-react";

interface MutualFundCardProps {
  fund: HoldingDisplay;
}

function formatCategory(value: string): string {
  if (!value || value === "—") return value;
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

export function MutualFundCard({ fund }: MutualFundCardProps) {
  const hasChange = fund.changePercent !== undefined;
  const isPositive = hasChange && (fund.changePercent ?? 0) >= 0;

  return (
    <Card className="min-w-0 overflow-hidden transition-shadow hover:shadow-md">
      <CardHeader className="space-y-2 pb-2">
        <div className="min-w-0 space-y-1">
          <CardTitle className="line-clamp-2 break-words text-lg leading-tight">
            {fund.name}
          </CardTitle>
          <CardDescription className="line-clamp-2 break-words">
            {fund.fundHouse}
          </CardDescription>
        </div>
        {fund.category !== "—" && (
          <span className="inline-block max-w-full break-words rounded-full bg-secondary px-2.5 py-1 text-xs font-medium">
            {formatCategory(fund.category)}
          </span>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
          <span className="text-2xl font-bold">
            ₹{fund.nav > 0 ? fund.nav.toFixed(2) : "—"}
          </span>
          {hasChange && (
            <span
              className={`inline-flex items-center gap-1 text-sm font-medium ${
                isPositive
                  ? "text-green-600 dark:text-green-400"
                  : "text-red-600 dark:text-red-400"
              }`}
            >
              {isPositive ? (
                <TrendingUp className="size-4" />
              ) : (
                <TrendingDown className="size-4" />
              )}
              {isPositive ? "+" : ""}
              {(fund.changePercent ?? 0).toFixed(2)}%
            </span>
          )}
        </div>
        <div className="flex min-w-0 flex-wrap justify-between gap-x-4 gap-y-1 text-sm text-muted-foreground">
          {fund.units !== "—" && (
            <span className="shrink-0">Units: {fund.units}</span>
          )}
          {fund.costValue && (
            <span className="shrink-0">
              Cost: ₹{parseFloat(fund.costValue).toFixed(2)}
            </span>
          )}
          {fund.currentValue && (
            <span className="shrink-0">
              Current: ₹{parseFloat(fund.currentValue).toFixed(2)}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
