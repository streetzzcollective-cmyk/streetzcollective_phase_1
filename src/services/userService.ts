import { supabase } from '@/lib/supabase';

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: 'customer' | 'admin' | 'seller';
}

export interface UserProfile {
  id: string;
  avatar_url?: string;
  date_of_birth?: string;
  gender?: string;
  phone_verified: boolean;
  email_verified: boolean;
  two_factor_enabled: boolean;
  preferences: Record<string, any>;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  phone?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

class UserService {
  // Register new user
  async register(data: RegisterData) {
    try {
      // Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            name: data.name,
            phone: data.phone,
          },
        },
      });

      if (authError) throw authError;

      // Create user profile
      if (authData.user) {
        const { error: profileError } = await supabase
          .from('users')
          .insert([
            {
              id: authData.user.id,
              email: data.email,
              name: data.name,
              phone: data.phone,
              role: 'customer',
            },
          ]);

        if (profileError) throw profileError;

        // Create extended profile
        await supabase.from('user_profiles').insert([
          {
            id: authData.user.id,
            preferences: {},
          },
        ]);

        // Send welcome email
        await this.sendWelcomeEmail(data.email, data.name);
      }

      return authData;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }

  // Login user
  async login(credentials: LoginCredentials) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword(credentials);

      if (error) throw error;

      // Update last login
      if (data.user) {
        await supabase
          .from('user_profiles')
          .update({
            last_login_at: new Date().toISOString(),
            login_count: supabase.sql`login_count + 1`,
          })
          .eq('id', data.user.id);

        // Log session
        await this.createSession(data.user.id, data.session?.access_token || '');
      }

      return data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  // Logout
  async logout() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }

  // Get current user
  async getCurrentUser() {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) return null;

    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single();

    return profile;
  }

  // Get user profile
  async getUserProfile(userId: string) {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;
    return data;
  }

  // Update user profile
  async updateProfile(userId: string, updates: Partial<User>) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Update extended profile
  async updateExtendedProfile(userId: string, updates: Partial<UserProfile>) {
    const { data, error } = await supabase
      .from('user_profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Request password reset
  async requestPasswordReset(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) throw error;

    // Log password reset request
    const { data: user } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (user) {
      const token = crypto.randomUUID();
      await supabase.from('password_reset_tokens').insert([
        {
          user_id: user.id,
          token,
          expires_at: new Date(Date.now() + 3600000).toISOString(), // 1 hour
        },
      ]);
    }
  }

  // Reset password
  async resetPassword(token: string, newPassword: string) {
    // Verify token
    const { data: resetToken, error: tokenError } = await supabase
      .from('password_reset_tokens')
      .select('*')
      .eq('token', token)
      .eq('used', false)
      .single();

    if (tokenError || !resetToken) {
      throw new Error('Invalid or expired token');
    }

    if (new Date(resetToken.expires_at) < new Date()) {
      throw new Error('Token has expired');
    }

    // Update password
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) throw error;

    // Mark token as used
    await supabase
      .from('password_reset_tokens')
      .update({ used: true })
      .eq('token', token);
  }

  // Change password
  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    // Verify current password by attempting to sign in
    const { data: user } = await supabase
      .from('users')
      .select('email')
      .eq('id', userId)
      .single();

    if (!user) throw new Error('User not found');

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    });

    if (signInError) throw new Error('Current password is incorrect');

    // Update password
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) throw error;
  }

  // Enable two-factor authentication
  async enableTwoFactor(userId: string) {
    // Generate secret (in production, use a proper 2FA library)
    const secret = crypto.randomUUID();

    const { error } = await supabase
      .from('user_profiles')
      .update({
        two_factor_enabled: true,
        two_factor_secret: secret,
      })
      .eq('id', userId);

    if (error) throw error;

    return { secret };
  }

  // Disable two-factor authentication
  async disableTwoFactor(userId: string) {
    const { error } = await supabase
      .from('user_profiles')
      .update({
        two_factor_enabled: false,
        two_factor_secret: null,
      })
      .eq('id', userId);

    if (error) throw error;
  }

  // Create session
  private async createSession(userId: string, token: string) {
    await supabase.from('user_sessions').insert([
      {
        user_id: userId,
        session_token: token,
        expires_at: new Date(Date.now() + 86400000).toISOString(), // 24 hours
        ip_address: await this.getClientIP(),
        user_agent: navigator.userAgent,
      },
    ]);
  }

  // Get user sessions
  async getUserSessions(userId: string) {
    const { data, error } = await supabase
      .from('user_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  // Revoke session
  async revokeSession(sessionId: string) {
    const { error } = await supabase
      .from('user_sessions')
      .delete()
      .eq('id', sessionId);

    if (error) throw error;
  }

  // Get client IP (helper method)
  private async getClientIP(): Promise<string | null> {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      return data.ip;
    } catch {
      return null;
    }
  }

  // Send welcome email
  private async sendWelcomeEmail(email: string, name: string) {
    await supabase.from('email_queue').insert([
      {
        to_email: email,
        from_email: 'noreply@streetzcollective.com',
        subject: 'Welcome to Streetz Collective!',
        html_content: `<h1>Welcome ${name}!</h1><p>Thanks for joining Streetz Collective. Start exploring our latest collections!</p>`,
        text_content: `Welcome ${name}! Thanks for joining Streetz Collective.`,
      },
    ]);
  }

  // Get all users (admin only)
  async getAllUsers(page = 1, limit = 20, filters?: { role?: string; search?: string }) {
    let query = supabase
      .from('users')
      .select('*, user_profiles(*)', { count: 'exact' });

    if (filters?.role) {
      query = query.eq('role', filters.role);
    }

    if (filters?.search) {
      query = query.or(`name.ilike.%${filters.search}%,email.ilike.%${filters.search}%`);
    }

    const { data, error, count } = await query
      .range((page - 1) * limit, page * limit - 1)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return {
      users: data,
      total: count,
      page,
      totalPages: count ? Math.ceil(count / limit) : 0,
    };
  }

  // Update user role (admin only)
  async updateUserRole(userId: string, role: 'customer' | 'admin' | 'seller') {
    const { data, error } = await supabase
      .from('users')
      .update({ role })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Delete user account
  async deleteAccount(userId: string) {
    // This will cascade delete all related data due to foreign key constraints
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', userId);

    if (error) throw error;

    // Also delete from auth
    const { error: authError } = await supabase.auth.admin.deleteUser(userId);
    if (authError) console.error('Auth deletion error:', authError);
  }
}

export const userService = new UserService();
