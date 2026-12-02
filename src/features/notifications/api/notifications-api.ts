import { apiRequest } from "@/shared/api/client"
import type { DemoNotification } from "@/mocks/demo-store"

export type NotificationPage = { data: DemoNotification[]; meta: { unreadCount: number; page: number; pageSize: number; total: number; totalPages: number } }
export const notificationQueryKey = ["notifications"] as const
export function getNotifications() { return apiRequest<NotificationPage>({ method: "get", url: "/me/notifications" }) }
export function setNotificationRead(id: string, read: boolean) { return apiRequest<{ data: DemoNotification }>({ method: "patch", url: `/me/notifications/${id}`, data: { read } }) }
export function markAllNotificationsRead() { return apiRequest<{ data: { updated: boolean } }>({ method: "post", url: "/me/notifications/read-all" }) }
