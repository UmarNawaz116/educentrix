import type { DemoNotification } from "@/mocks/demo-store"

export type NotificationPage = { data: DemoNotification[]; meta: { unreadCount: number; page: number; pageSize: number; total: number; totalPages: number } }
export const notificationQueryKey = ["notifications"] as const
export function getNotifications() { return Promise.reject<NotificationPage>(new Error("Notifications are unavailable in the verified backend contract.")) }
export function setNotificationRead(id: string, read: boolean) { return Promise.reject<{ data: DemoNotification }>(new Error(`Notifications are unavailable in the verified backend contract (${id}:${String(read)}).`)) }
export function markAllNotificationsRead() { return Promise.reject<{ data: { updated: boolean } }>(new Error("Notifications are unavailable in the verified backend contract.")) }
