export interface UserCreateAdmin {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone?: string;
  company?: string;
  position?: string;
  role: 'admin' | 'user';
  is_active: boolean;
}

export interface UserUpdateAdmin {
  first_name?: string;
  last_name?: string;
  phone?: string;
  company?: string;
  position?: string;
  role?: 'admin' | 'user';
  is_active?: boolean;
}

export interface UserListResponse {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  company?: string;
  position?: string;
  role: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: number;
  user_id: number;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  is_read: boolean;
  created_at: string;
}

export interface NotificationCreate {
  user_id: number;
  title: string;
  message: string;
  type?: 'info' | 'warning' | 'error' | 'success';
}