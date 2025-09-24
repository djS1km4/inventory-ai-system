import api from './api';
import { UserCreateAdmin, UserUpdateAdmin, UserListResponse, Notification, NotificationCreate } from '../types/admin';

// User Management API
export const userManagementApi = {
  // Get all users (admin only)
  getAllUsers: async (): Promise<UserListResponse[]> => {
    const response = await api.get('/auth/users');
    return response.data;
  },

  // Create new user (admin only)
  createUser: async (userData: UserCreateAdmin): Promise<UserListResponse> => {
    const response = await api.post('/auth/users', userData);
    return response.data;
  },

  // Update user (admin only)
  updateUser: async (userId: number, userData: UserUpdateAdmin): Promise<UserListResponse> => {
    const response = await api.put(`/auth/users/${userId}`, userData);
    return response.data;
  },

  // Delete user (admin only)
  deleteUser: async (userId: number): Promise<void> => {
    await api.delete(`/auth/users/${userId}`);
  },
};

// Notifications API
export const notificationsApi = {
  // Get user notifications
  getNotifications: async (unreadOnly: boolean = false): Promise<Notification[]> => {
    const response = await api.get('/notifications/', {
      params: { unread_only: unreadOnly }
    });
    return response.data;
  },

  // Get unread notifications count
  getUnreadCount: async (): Promise<number> => {
    const response = await api.get('/notifications/unread-count');
    return response.data.unread_count;
  },

  // Mark notification as read
  markAsRead: async (notificationId: number): Promise<Notification> => {
    const response = await api.put(`/notifications/${notificationId}/read`);
    return response.data;
  },

  // Mark all notifications as read
  markAllAsRead: async (): Promise<void> => {
    await api.put('/notifications/mark-all-read');
  },

  // Delete notification
  deleteNotification: async (notificationId: number): Promise<void> => {
    await api.delete(`/notifications/${notificationId}`);
  },

  // Create notification (admin only)
  createNotification: async (notificationData: NotificationCreate): Promise<Notification> => {
    const response = await api.post('/notifications/', notificationData);
    return response.data;
  },

  // Broadcast notification to all users (admin only)
  broadcastNotification: async (title: string, message: string, type: string = 'info'): Promise<void> => {
    await api.post('/notifications/broadcast', null, {
      params: { title, message, type }
    });
  },
};