export interface MutualFund {
  id: string;
  name: string;
  fundHouse: string;
  category: string;
  nav: number;
  change1d: number;
  aum: string;
  expenseRatio: number;
}

export const MUTUAL_FUNDS: MutualFund[] = [
  {
    id: "1",
    name: "SBI Bluechip Fund",
    fundHouse: "SBI Mutual Fund",
    category: "Equity - Large Cap",
    nav: 78.45,
    change1d: 0.82,
    aum: "₹42,500 Cr",
    expenseRatio: 1.88,
  },
  {
    id: "2",
    name: "HDFC Top 100 Fund",
    fundHouse: "HDFC Mutual Fund",
    category: "Equity - Large Cap",
    nav: 892.12,
    change1d: -0.24,
    aum: "₹28,100 Cr",
    expenseRatio: 1.69,
  },
  {
    id: "3",
    name: "ICICI Pru Bluechip",
    fundHouse: "ICICI Prudential",
    category: "Equity - Large Cap",
    nav: 67.89,
    change1d: 1.15,
    aum: "₹35,200 Cr",
    expenseRatio: 1.84,
  },
  {
    id: "4",
    name: "Mirae Asset Large Cap",
    fundHouse: "Mirae Asset",
    category: "Equity - Large Cap",
    nav: 56.23,
    change1d: 0.67,
    aum: "₹18,900 Cr",
    expenseRatio: 1.76,
  },
  {
    id: "5",
    name: "Axis Midcap Fund",
    fundHouse: "Axis Mutual Fund",
    category: "Equity - Mid Cap",
    nav: 112.45,
    change1d: 1.42,
    aum: "₹22,300 Cr",
    expenseRatio: 1.92,
  },
  {
    id: "6",
    name: "Kotak Emerging Equity",
    fundHouse: "Kotak Mahindra",
    category: "Equity - Mid Cap",
    nav: 78.9,
    change1d: -0.38,
    aum: "₹15,600 Cr",
    expenseRatio: 1.85,
  },
];
