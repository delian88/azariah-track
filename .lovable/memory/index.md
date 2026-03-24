Design system: deep navy (#1a2332) primary, warm amber (#E5A100) accent, DM Sans + Inter fonts.
Pages: Dashboard, Projects, Tasks (Kanban), Calendar, Reports, Team, Notifications, Settings, Auth, ResetPassword.
Sidebar: dark navy with amber highlights, collapsible icon mode, real user data from profiles.
Backend: Lovable Cloud (Supabase) enabled with full schema.
Auth: email/password, auto profile creation on signup, password reset flow.
Roles: super_admin, project_manager, team_member (stored in user_roles table, checked via has_role() security definer).
Tables: profiles, user_roles, projects, project_members, tasks, comments, notifications, attachments, activity_logs.
Enums: app_role, project_status, task_status, priority_level, notification_type.
Theme: dark/light mode toggle via CSS class strategy.
Company: Azariah Management Group.
