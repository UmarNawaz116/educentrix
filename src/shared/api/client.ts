import axios from "axios"
import type { AxiosRequestConfig, InternalAxiosRequestConfig } from "axios"
import type { ZodType } from "zod"

import { env } from "@/shared/config/env"

import { normalizeAppError } from "./app-error"

type CsrfTokenResolver = () => string | null

const mutatingMethods = new Set(["delete", "patch", "post", "put"])
let resolveCsrfToken: CsrfTokenResolver = () => null

export function setCsrfTokenResolver(resolver: CsrfTokenResolver) {
  resolveCsrfToken = resolver
}

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeoutMs,
  withCredentials: true,
  headers: {
    Accept: "application/json",
  },
})

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem("educentrix.api.token")
    if (token) {
      config.headers.set("Authorization", `Bearer ${token}`)
    }
  }

  return config
})

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const method = config.method?.toLowerCase()
    const csrfToken =
      method && mutatingMethods.has(method) ? resolveCsrfToken() : null

    if (csrfToken) {
      config.headers.set("X-CSRF-Token", csrfToken)
    }

    return config
  },
  (error: unknown) => Promise.reject(normalizeAppError(error)),
)

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(normalizeAppError(error)),
)

export async function apiRequest<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await apiClient.request<T>(config)
  return response.data
}

/** Fetch and validate a live response at the boundary of the feature adapter. */
export async function apiRequestParsed<T>(
  config: AxiosRequestConfig,
  schema: ZodType<T>,
): Promise<T> {
  return schema.parse(await apiRequest<unknown>(config))
}
