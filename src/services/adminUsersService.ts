import { createClient } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { Database, UserRole } from '@/types/database';

export interface AdminUserRecord {
  id: string;
  email: string;
  username: string;
  avatar_url: string | null;
  bio: string | null;
  role: UserRole;
  like_count: number;
  created_at: string;
}

export interface CreateUserPayload {
  email: string;
  password: string;
  username: string;
  role: UserRole;
}

export interface UpdateUserPayload {
  id: string;
  username: string;
  bio: string | null;
  avatar_url: string | null;
  role: UserRole;
}

export async function fetchAdminUsers(): Promise<AdminUserRecord[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('admin_list_users');
  if (error) {
    throw new Error(error.message);
  }
  return (data ?? []).map((row) => ({
    ...row,
    like_count: Number(row.like_count) || 0,
  }));
}

/**
 * Creates a new auth user using an isolated non-persistent Supabase client
 * so the currently logged-in administrator session is NOT replaced.
 */
export async function createAdminUser(payload: CreateUserPayload): Promise<void> {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

  if (!url || !anonKey) {
    throw new Error('Supabase is not configured.');
  }

  const ephemeralClient = createClient<Database>(url.trim(), anonKey.trim(), {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
      storageKey: 'projecthub-admin-create-user-temp',
    },
  });

  const { data, error } = await ephemeralClient.auth.signUp({
    email: payload.email.trim(),
    password: payload.password,
    options: {
      data: {
        username: payload.username.trim(),
      },
      emailRedirectTo: `${window.location.origin}/login?verified=1`,
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  // If the admin chose 'admin' role, elevate using the current admin's RPC session.
  if (data.user && payload.role === 'admin' && supabase) {
    const { error: roleError } = await supabase.rpc('admin_update_user', {
      p_user_id: data.user.id,
      p_username: payload.username.trim(),
      p_bio: null,
      p_avatar_url: null,
      p_role: 'admin',
    });
    if (roleError) {
      throw new Error(`User created, but role update failed: ${roleError.message}`);
    }
  }
}

export async function updateAdminUser(payload: UpdateUserPayload): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.rpc('admin_update_user', {
    p_user_id: payload.id,
    p_username: payload.username.trim(),
    p_bio: payload.bio?.trim() || null,
    p_avatar_url: payload.avatar_url?.trim() || null,
    p_role: payload.role,
  });
  if (error) throw new Error(error.message);
}

export async function deleteAdminUser(userId: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.rpc('admin_delete_user', {
    p_user_id: userId,
  });
  if (error) throw new Error(error.message);
}
