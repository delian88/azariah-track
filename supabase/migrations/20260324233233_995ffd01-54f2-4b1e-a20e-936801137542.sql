-- Enable realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- Fix infinite recursion in project_members "Members see project members" policy
DROP POLICY IF EXISTS "Members see project members" ON public.project_members;
CREATE POLICY "Members see project members" ON public.project_members
  FOR SELECT TO authenticated
  USING (
    has_role(auth.uid(), 'super_admin'::app_role)
    OR (user_id = auth.uid())
    OR (EXISTS (
      SELECT 1 FROM public.project_members pm2
      WHERE pm2.project_id = project_members.project_id
        AND pm2.user_id = auth.uid()
    ))
  );

-- Fix projects "Members see projects" policy
DROP POLICY IF EXISTS "Members see projects" ON public.projects;
CREATE POLICY "Members see projects" ON public.projects
  FOR SELECT TO authenticated
  USING (
    has_role(auth.uid(), 'super_admin'::app_role)
    OR (manager_id = auth.uid())
    OR (EXISTS (
      SELECT 1 FROM public.project_members pm
      WHERE pm.project_id = projects.id
        AND pm.user_id = auth.uid()
    ))
  );

-- Fix tasks "Members see tasks" policy
DROP POLICY IF EXISTS "Members see tasks" ON public.tasks;
CREATE POLICY "Members see tasks" ON public.tasks
  FOR SELECT TO authenticated
  USING (
    has_role(auth.uid(), 'super_admin'::app_role)
    OR (assigned_to = auth.uid())
    OR (EXISTS (
      SELECT 1 FROM public.project_members pm
      WHERE pm.project_id = tasks.project_id
        AND pm.user_id = auth.uid()
    ))
  );

-- Fix tasks "Members create tasks" policy
DROP POLICY IF EXISTS "Members create tasks" ON public.tasks;
CREATE POLICY "Members create tasks" ON public.tasks
  FOR INSERT TO authenticated
  WITH CHECK (
    has_role(auth.uid(), 'super_admin'::app_role)
    OR has_role(auth.uid(), 'project_manager'::app_role)
    OR (EXISTS (
      SELECT 1 FROM public.project_members pm
      WHERE pm.project_id = tasks.project_id
        AND pm.user_id = auth.uid()
    ))
  );

-- Fix activity_logs "Members see activity" policy
DROP POLICY IF EXISTS "Members see activity" ON public.activity_logs;
CREATE POLICY "Members see activity" ON public.activity_logs
  FOR SELECT TO authenticated
  USING (
    has_role(auth.uid(), 'super_admin'::app_role)
    OR (user_id = auth.uid())
    OR (EXISTS (
      SELECT 1 FROM public.project_members pm
      WHERE pm.project_id = activity_logs.project_id
        AND pm.user_id = auth.uid()
    ))
  );