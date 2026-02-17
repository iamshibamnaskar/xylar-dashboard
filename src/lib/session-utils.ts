import type { GetSessionResponse, SessionHolding } from "@/lib/api";

export interface HoldingDisplay {
  id: string;
  name: string;
  fundHouse: string;
  category: string;
  nav: number;
  units: string;
  costValue?: string;
  currentValue?: string;
  changePercent?: number;
}

export function extractHoldingsFromSession(
  response: GetSessionResponse,
): HoldingDisplay[] {
  const holdings: HoldingDisplay[] = [];
  let index = 0;

  for (const fip of response.data.fips ?? []) {
    for (const account of fip.accounts ?? []) {
      const summary = account.data?.account?.summary;
      const costValue = summary?.costValue;
      const currentValue = summary?.currentValue;
      const costNum = costValue ? parseFloat(costValue) : 0;
      const currentNum = currentValue ? parseFloat(currentValue) : 0;
      const changePercent =
        costNum > 0 ? ((currentNum - costNum) / costNum) * 100 : undefined;

      const holdingList =
        summary?.investment?.holdings?.holding ?? ([] as SessionHolding[]);

      for (const h of holdingList) {
        holdings.push({
          id: `${h.ucc ?? h.schemeCode ?? index}-${index}`,
          name: h.isinDescription || h.schemeCode || "Unknown",
          fundHouse: h.amc || "—",
          category: h.schemeCategory || h.schemeTypes || "—",
          nav: parseFloat(h.nav) || 0,
          units: h.closingUnits || "—",
          costValue,
          currentValue,
          changePercent,
        });
        index++;
      }

      if (holdingList.length === 0 && (costValue || currentValue)) {
        holdings.push({
          id: `account-${account.linkRefNumber}-${index}`,
          name: "Account holdings",
          fundHouse: fip.fipID || "—",
          category: "—",
          nav: 0,
          units: "—",
          costValue,
          currentValue,
          changePercent,
        });
        index++;
      }
    }
  }

  return holdings;
}
