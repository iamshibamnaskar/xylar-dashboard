const BASE_URL = "http://localhost:8000";
const ACCESS_TOKEN_KEY = "xylar_access_token";

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
}

export interface GetConsentRequest {
  vua: string;
}

export interface GetConsentResponse {
  success: boolean;
  message: string;
  data: {
    id: string;
    url: string;
    status: string;
    [key: string]: unknown;
  };
}

export interface GetConsentStatusResponse {
  success: boolean;
  message: string;
  data: {
    id: string;
    userId: string;
    vua: string;
    consentId: string;
    sessionId: string | null;
    status: string;
    createdAt: string;
    updatedAt: string;
  };
}

export interface SessionHolding {
  amc: string;
  registrar: string;
  schemeCode: string;
  schemeOption: string;
  schemeTypes: string;
  schemeCategory: string;
  isin: string;
  isinDescription: string;
  ucc: string;
  amfiCode: string;
  folioNo: string;
  fatcaStatus: string;
  closingUnits: string;
  lienUnits: string;
  nav: string;
  navDate: string;
  lockinUnits: string;
}

export interface GetSessionResponse {
  success: boolean;
  message: string;
  consentId: string;
  sessionId: string;
  data: {
    fips: Array<{
      fipID: string;
      accounts: Array<{
        linkRefNumber: string;
        FIstatus: string;
        data: {
          account: {
            linkedAccRef: string;
            maskedAccNumber: string;
            type: string;
            summary: {
              investment?: {
                holdings: {
                  holding: SessionHolding[];
                };
              };
              costValue?: string;
              currentValue?: string;
            };
          };
        };
        maskedAccNumber: string;
      }>;
    }>;
    status: string;
    format: string;
    dataRange: { from: string; to: string };
    id: string;
    traceId: string;
  };
}

export class ApiClient {
  private baseUrl: string;
  private accessToken: string | null = null;

  constructor(baseUrl: string = BASE_URL) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
  }

  get token(): string | null {
    return this.accessToken;
  }

  setToken(token: string | null) {
    this.accessToken = token;
  }

  private getAuthToken(): string | null {
    if (this.accessToken) return this.accessToken;
    if (typeof window !== "undefined") {
      const stored = sessionStorage.getItem(ACCESS_TOKEN_KEY);
      if (stored) {
        this.accessToken = stored;
        return stored;
      }
    }
    return null;
  }

  private async request<T>(
    endpoint: string,
    options: Omit<RequestInit, "body"> & { body?: object } = {},
  ): Promise<T> {
    const { body, headers = {}, ...rest } = options;

    const requestHeaders: HeadersInit = {
      "Content-Type": "application/json",
      ...headers,
    };

    const token = this.getAuthToken();
    if (token) {
      (requestHeaders as Record<string, string>)["Authorization"] =
        `Bearer ${token}`;
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...rest,
      headers: requestHeaders,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const errorData = (await response.json().catch(() => ({}))) as Record<
        string,
        unknown
      >;
      const message =
        (errorData.message as string) ??
        (errorData.error as string) ??
        (errorData.detail as string) ??
        response.statusText ??
        "Request failed";
      throw new ApiError(
        response.status,
        typeof message === "string" ? message : "Request failed",
      );
    }

    return response.json();
  }

  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const data = await this.request<LoginResponse>("/api/v1/auth/login", {
      method: "POST",
      body: credentials,
    });
    if (data.accessToken) {
      this.accessToken = data.accessToken;
    }
    return data;
  }

  async getConsent(request: GetConsentRequest): Promise<GetConsentResponse> {
    return this.request<GetConsentResponse>("/api/v1/getconsent", {
      method: "POST",
      body: request,
    });
  }

  async getConsentStatus(consentId: string): Promise<GetConsentStatusResponse> {
    return this.request<GetConsentStatusResponse>(
      `/api/v1/consent/${encodeURIComponent(consentId)}`,
      { method: "GET" },
    );
  }

  async getSession(consentId: string): Promise<GetSessionResponse> {
    return this.request<GetSessionResponse>(
      `/api/v1/session/${encodeURIComponent(consentId)}`,
      { method: "GET" },
    );
  }
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const api = new ApiClient();
