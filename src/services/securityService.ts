import { supabase } from '@/lib/supabase';

export interface AuditLog {
  id: string;
  user_id?: string;
  action: string;
  resource_type: string;
  resource_id?: string;
  details?: Record<string, any>;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

export interface SecurityIncident {
  id: string;
  type: 'suspicious_login' | 'multiple_failed_logins' | 'unusual_activity' | 'data_breach' | 'other';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  user_id?: string;
  ip_address?: string;
  status: 'open' | 'investigating' | 'resolved' | 'false_positive';
  resolved_at?: string;
  created_at: string;
}

class SecurityService {
  // Log audit event
  async logAudit(auditData: {
    user_id?: string;
    action: string;
    resource_type: string;
    resource_id?: string;
    details?: Record<string, any>;
  }) {
    try {
      const { error } = await supabase
        .from('audit_logs')
        .insert([{
          ...auditData,
          ip_address: await this.getClientIP(),
          user_agent: navigator.userAgent,
        }]);

      if (error) console.error('Audit logging failed:', error);
    } catch (error) {
      console.error('Audit logging error:', error);
    }
  }

  // Get client IP (simplified - in production use proper IP detection)
  async getClientIP(): Promise<string> {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      return data.ip;
    } catch {
      return 'unknown';
    }
  }

  // Get audit logs
  async getAuditLogs(filters?: {
    user_id?: string;
    action?: string;
    resource_type?: string;
    date_from?: string;
    date_to?: string;
    limit?: number;
  }) {
    let query = supabase
      .from('audit_logs')
      .select(`
        *,
        user:user_profiles(full_name, email)
      `);

    if (filters?.user_id) {
      query = query.eq('user_id', filters.user_id);
    }

    if (filters?.action) {
      query = query.eq('action', filters.action);
    }

    if (filters?.resource_type) {
      query = query.eq('resource_type', filters.resource_type);
    }

    if (filters?.date_from) {
      query = query.gte('created_at', filters.date_from);
    }

    if (filters?.date_to) {
      query = query.lte('created_at', filters.date_to);
    }

    const { data, error } = await query
      .order('created_at', { ascending: false })
      .limit(filters?.limit || 100);

    if (error) throw error;
    return data;
  }

  // Report security incident
  async reportIncident(incidentData: {
    type: SecurityIncident['type'];
    severity: SecurityIncident['severity'];
    description: string;
    user_id?: string;
  }) {
    const { data, error } = await supabase
      .from('security_incidents')
      .insert([{
        ...incidentData,
        ip_address: await this.getClientIP(),
        status: 'open',
      }])
      .select()
      .single();

    if (error) throw error;

    // Log audit event
    await this.logAudit({
      action: 'security_incident_reported',
      resource_type: 'security_incident',
      resource_id: data.id,
      details: { type: incidentData.type, severity: incidentData.severity },
    });

    return data;
  }

  // Get security incidents
  async getSecurityIncidents(filters?: {
    type?: string;
    severity?: string;
    status?: string;
    date_from?: string;
    date_to?: string;
  }) {
    let query = supabase
      .from('security_incidents')
      .select(`
        *,
        user:user_profiles(full_name, email)
      `);

    if (filters?.type) {
      query = query.eq('type', filters.type);
    }

    if (filters?.severity) {
      query = query.eq('severity', filters.severity);
    }

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    if (filters?.date_from) {
      query = query.gte('created_at', filters.date_from);
    }

    if (filters?.date_to) {
      query = query.lte('created_at', filters.date_to);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  // Update incident status
  async updateIncidentStatus(incidentId: string, status: SecurityIncident['status']) {
    const updates: Partial<SecurityIncident> = { status };
    
    if (status === 'resolved' || status === 'false_positive') {
      updates.resolved_at = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from('security_incidents')
      .update(updates)
      .eq('id', incidentId)
      .select()
      .single();

    if (error) throw error;

    await this.logAudit({
      action: 'security_incident_updated',
      resource_type: 'security_incident',
      resource_id: incidentId,
      details: { status },
    });

    return data;
  }

  // Detect suspicious login attempts
  async detectSuspiciousLogin(userId: string, ipAddress: string) {
    // Get recent login attempts from this user
    const { data: recentLogins } = await supabase
      .from('audit_logs')
      .select('ip_address')
      .eq('user_id', userId)
      .eq('action', 'user_login')
      .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
      .order('created_at', { ascending: false })
      .limit(10);

    // Check if IP is different from recent logins
    const knownIPs = new Set(recentLogins?.map(log => log.ip_address) || []);
    
    if (knownIPs.size > 0 && !knownIPs.has(ipAddress)) {
      await this.reportIncident({
        type: 'suspicious_login',
        severity: 'medium',
        description: `Login from new IP address: ${ipAddress}`,
        user_id: userId,
      });
    }
  }

  // Detect multiple failed login attempts
  async detectFailedLoginAttempts(email: string, ipAddress: string) {
    const { data: failedAttempts } = await supabase
      .from('audit_logs')
      .select('id')
      .eq('action', 'login_failed')
      .eq('details->>email', email)
      .gte('created_at', new Date(Date.now() - 15 * 60 * 1000).toISOString());

    if (failedAttempts && failedAttempts.length >= 5) {
      await this.reportIncident({
        type: 'multiple_failed_logins',
        severity: 'high',
        description: `${failedAttempts.length} failed login attempts for ${email}`,
      });

      return true; // Account should be temporarily locked
    }

    return false;
  }

  // Rate limiting check
  async checkRateLimit(userId: string, action: string, maxRequests = 100, windowMinutes = 60): Promise<boolean> {
    const windowStart = new Date(Date.now() - windowMinutes * 60 * 1000).toISOString();

    const { data, error } = await supabase
      .from('audit_logs')
      .select('id')
      .eq('user_id', userId)
      .eq('action', action)
      .gte('created_at', windowStart);

    if (error) {
      console.error('Rate limit check error:', error);
      return false;
    }

    return (data?.length || 0) >= maxRequests;
  }

  // Validate session
  async validateSession(sessionToken: string) {
    const { data: session } = await supabase
      .from('user_sessions')
      .select('*')
      .eq('session_token', sessionToken)
      .single();

    if (!session) {
      return { valid: false, reason: 'Session not found' };
    }

    // Check if expired
    if (new Date(session.expires_at) < new Date()) {
      return { valid: false, reason: 'Session expired' };
    }

    // Update last activity
    await supabase
      .from('user_sessions')
      .update({ last_activity_at: new Date().toISOString() })
      .eq('id', session.id);

    return { valid: true, session };
  }

  // Encrypt sensitive data (mock - use proper encryption in production)
  encryptData(data: string): string {
    // In production, use proper encryption library (e.g., crypto-js, node-forge)
    return btoa(data); // Simple base64 encoding for demo
  }

  // Decrypt sensitive data (mock)
  decryptData(encryptedData: string): string {
    // In production, use proper decryption
    return atob(encryptedData);
  }

  // Validate password strength
  validatePasswordStrength(password: string): {
    valid: boolean;
    score: number;
    feedback: string[];
  } {
    const feedback: string[] = [];
    let score = 0;

    if (password.length < 8) {
      feedback.push('Password must be at least 8 characters long');
    } else {
      score += 1;
    }

    if (password.length >= 12) {
      score += 1;
    }

    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) {
      score += 1;
    } else {
      feedback.push('Password should contain both uppercase and lowercase letters');
    }

    if (/\d/.test(password)) {
      score += 1;
    } else {
      feedback.push('Password should contain at least one number');
    }

    if (/[^a-zA-Z0-9]/.test(password)) {
      score += 1;
    } else {
      feedback.push('Password should contain at least one special character');
    }

    return {
      valid: score >= 3,
      score,
      feedback,
    };
  }

  // Sanitize input (prevent XSS)
  sanitizeInput(input: string): string {
    return input
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
  }

  // Generate secure token
  generateSecureToken(length = 32): string {
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  // Hash data (for comparison purposes)
  async hashData(data: string): Promise<string> {
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);
    const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('');
  }

  // Get security dashboard
  async getSecurityDashboard() {
    // Get incident counts by severity
    const { data: incidents } = await supabase
      .from('security_incidents')
      .select('severity, status');

    const incidentStats = {
      total: incidents?.length || 0,
      open: 0,
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
    };

    incidents?.forEach(incident => {
      if (incident.status === 'open') incidentStats.open++;
      if (incident.severity === 'critical') incidentStats.critical++;
      if (incident.severity === 'high') incidentStats.high++;
      if (incident.severity === 'medium') incidentStats.medium++;
      if (incident.severity === 'low') incidentStats.low++;
    });

    // Get recent audit activity
    const { data: recentActivity } = await supabase
      .from('audit_logs')
      .select('action')
      .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

    return {
      incidents: incidentStats,
      recent_activity_count: recentActivity?.length || 0,
    };
  }
}

export const securityService = new SecurityService();
