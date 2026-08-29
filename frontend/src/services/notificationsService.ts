import { fetchApi } from "./api";
import { Notification } from "@/types";

export const notificationsService = {
  async getNotifications(): Promise<Notification[]> {
    return await fetchApi<Notification[]>("/notifications");
  },

  async markAsRead(id: string): Promise<Notification> {
    return await fetchApi<Notification>(`/notifications/${id}/read`, {
      method: "PATCH",
    });
  },

  async markAllAsRead(): Promise<{ message: string }> {
    return await fetchApi<{ message: string }>("/notifications/read-all", {
      method: "POST",
    });
  },
};
