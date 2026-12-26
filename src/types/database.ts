export type UserRole = 'admin' | 'user';

export type ProjectStatus = 'draft' | 'published' | 'archived';

export type Profile = {
  id: string;
  username: string;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
  updated_at: string;
};

export type UserRoleRecord = {
  id: string;
  user_id: string;
  role: UserRole;
  created_at: string;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
  updated_at: string;
};

export type Project = {
  id: string;
  title: string;
  slug: string;
  short_description: string;
  description: string;
  objectives: string | null;
  category_id: string | null;
  cover_image: string | null;
  technologies: string[];
  github_url: string | null;
  demo_url: string | null;
  status: ProjectStatus;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
  published_at: string | null;
};

export type ProjectImage = {
  id: string;
  project_id: string;
  image_url: string;
  storage_path: string;
  alt_text: string | null;
  display_order: number;
  created_at: string;
};

export type Like = {
  id: string;
  user_id: string;
  project_id: string;
  created_at: string;
};

export type Notification = {
  id: string;
  recipient_id: string;
  actor_id: string;
  project_id: string;
  type: 'project_like';
  message: string;
  is_read: boolean;
  created_at: string;
};

/**
 * Placeholder Supabase Database type for Phase 1.
 * Will be expanded to match the full SQL migrations in Phase 2.
 */
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & { id: string; username: string };
        Update: Partial<Profile>;
        Relationships: [];
      };
      user_roles: {
        Row: UserRoleRecord;
        Insert: Partial<UserRoleRecord> & { user_id: string; role: UserRole };
        Update: Partial<UserRoleRecord>;
        Relationships: [];
      };
      categories: {
        Row: Category;
        Insert: Partial<Category> & { name: string; slug: string };
        Update: Partial<Category>;
        Relationships: [];
      };
      projects: {
        Row: Project;
        Insert: Partial<Project> & {
          title: string;
          slug: string;
          short_description: string;
          description: string;
        };
        Update: Partial<Project>;
        Relationships: [];
      };
      project_images: {
        Row: ProjectImage;
        Insert: Partial<ProjectImage> & {
          project_id: string;
          image_url: string;
          storage_path: string;
        };
        Update: Partial<ProjectImage>;
        Relationships: [];
      };
      likes: {
        Row: Like;
        Insert: Partial<Like> & { user_id: string; project_id: string };
        Update: Partial<Like>;
        Relationships: [];
      };
      notifications: {
        Row: Notification;
        Insert: Partial<Notification> & {
          recipient_id: string;
          actor_id: string;
          project_id: string;
          type: 'project_like';
          message: string;
        };
        Update: Partial<Notification>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      get_project_like_counts: {
        Args: { p_project_ids?: string[] | null };
        Returns: Array<{ project_id: string; like_count: number }>;
      };
      like_project: {
        Args: { p_project_id: string };
        Returns: { liked: boolean; created: boolean; like_count: number };
      };
      unlike_project: {
        Args: { p_project_id: string };
        Returns: { liked: boolean; removed: boolean; like_count: number };
      };
      admin_list_users: {
        Args: Record<PropertyKey, never>;
        Returns: Array<{
          id: string;
          email: string;
          username: string;
          avatar_url: string | null;
          bio: string | null;
          role: UserRole;
          like_count: number;
          created_at: string;
        }>;
      };
      admin_update_user: {
        Args: {
          p_user_id: string;
          p_username: string;
          p_bio?: string | null;
          p_avatar_url?: string | null;
          p_role?: UserRole;
        };
        Returns: undefined;
      };
      admin_delete_user: {
        Args: { p_user_id: string };
        Returns: undefined;
      };
    };
    Enums: {
      user_role: UserRole;
      project_status: ProjectStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}
