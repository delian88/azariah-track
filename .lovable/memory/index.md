Design system: deep navy (#1a2332) primary, warm amber (#E5A100) accent, DM Sans + Inter fonts.
Pages: Dashboard, Projects, Tasks (Kanban), Calendar, Reports, Team, Notifications, Settings, Auth (login only), ResetPassword.
Sidebar: dark navy with amber highlights, collapsible icon mode, real user data from profiles.
Backend: Lovable Cloud (Supabase) enabled with full schema.
Auth: email/password login only, signup DISABLED, admin invites users via invite-user edge function.
Roles: super_admin, project_manager, team_member (stored in user_roles table, checked via has_role()).
Tables: profiles, user_roles, projects, project_members, tasks, comments, notifications, attachments, activity_logs.
Edge functions: send-email (SMTP via Gmail), invite-user (admin only), send-notification (in-app + email), create-admin.
Notifications: email sent on task_assigned, task_updated, deadline_near, task_overdue, comment_added, project_updated.
SMTP: Gmail credentials stored as secrets (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS).
Theme: dark/light mode toggle.
Company: Azariah Management Group.
