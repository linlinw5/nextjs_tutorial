// Singleton promise to prevent concurrent refresh calls
let refreshPromise: Promise<Response> | null = null;

async function refreshToken(): Promise<Response> {
  if (refreshPromise) {
    console.log("[auth] refresh already in flight, reusing existing promise");
    return refreshPromise;
  }

  console.log("[auth] calling POST /auth/refresh to get new token pair");
  refreshPromise = fetch("/auth/refresh", {
    method: "POST",
    credentials: "include",
  }).finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}

// Fetch with credentials (cookies). Used for login, logout, refresh.
export async function fetchWithCookies(url: string, options: RequestInit = {}): Promise<Response> {
  console.log(`[auth] fetchWithCookies ${options.method ?? "GET"} ${url}`);
  const res = await fetch(url, { ...options, credentials: "include" });
  console.log(`[auth] fetchWithCookies response: ${res.status}`);
  return res;
}

// Fetch with automatic token refresh on 401.
export async function fetchWithAuth(url: string, options: RequestInit = {}): Promise<Response> {
  const doFetch = () => fetch(url, { ...options, credentials: "include" });

  console.log(`[auth] fetchWithAuth ${options.method ?? "GET"} ${url}`);
  let res = await doFetch();
  console.log(`[auth] first attempt: ${res.status}`);

  if (res.status === 401) {
    console.log("[auth] got 401 — access token likely expired, attempting refresh");
    const refreshRes = await refreshToken();

    if (refreshRes.ok) {
      console.log("[auth] refresh succeeded, retrying original request");
      res = await doFetch();
      console.log(`[auth] retry result: ${res.status}`);
    } else {
      console.log(`[auth] refresh failed (${refreshRes.status}), user needs to login again`);
    }
  }

  return res;
}
