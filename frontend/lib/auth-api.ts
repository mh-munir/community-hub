export type UserProfile = {
  id: number
  full_name: string
  phone: string
  referral_code: string | null
  own_referral_code: string
  selected_products: string[]
  wallet_balance: string
  privacy_policy_accepted_at: string
  created_at: string
}

type AuthResponse = {
  user: UserProfile
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
    this.name = "ApiError"
  }
}

export function getApiBaseUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_API_URL
  if (configuredUrl) return configuredUrl.replace(/\/+$/, "")
  if (process.env.NODE_ENV === "development") return "http://localhost:8000"
  throw new Error("NEXT_PUBLIC_API_URL must be configured for production.")
}

function getErrorMessage(payload: unknown, status: number) {
  if (typeof payload === "object" && payload !== null && "detail" in payload) {
    const detail = payload.detail
    if (typeof detail === "string") return detail
    if (Array.isArray(detail)) {
      const messages = detail.flatMap((item) => {
        if (
          typeof item === "object" &&
          item !== null &&
          "msg" in item &&
          typeof item.msg === "string"
        ) {
          return [item.msg]
        }
        return []
      })
      if (messages.length > 0) return messages.join(" ")
    }
  }

  return `The request failed with status ${status}.`
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers)
  if (typeof options.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }

  let response: Response
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      ...options,
      credentials: "include",
      headers,
    })
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Could not reach the API. Check the API URL, browser origin/CORS settings, and FastAPI logs.",
        { cause: error },
      )
    }
    throw error
  }

  const responseText = await response.text()
  let payload: unknown = null
  if (responseText) {
    try {
      payload = JSON.parse(responseText) as unknown
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new Error("The API returned an invalid response.", { cause: error })
      }
      throw error
    }
  }

  if (!response.ok) {
    throw new ApiError(getErrorMessage(payload, response.status), response.status)
  }

  return payload as T
}

export async function registerUser(payload: {
  full_name: string
  phone: string
  referral_code: string | null
  password: string
  selected_products: string[]
  privacy_policy_accepted: boolean
}) {
  return apiRequest<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export async function loginUser(payload: {
  phone: string
  password: string
}) {
  return apiRequest<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export async function getCurrentUser() {
  return apiRequest<UserProfile>("/api/auth/me")
}

export async function logoutUser() {
  return apiRequest<{ status: string }>("/api/auth/logout", {
    method: "POST",
  })
}
