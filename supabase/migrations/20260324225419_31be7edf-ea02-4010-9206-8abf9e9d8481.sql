
-- Fix overly permissive INSERT policies on notifications and activity_logs
DROP POLICY "System inserts notifications" ON public.notifications;
CREATE POLICY "Users or system insert notifications" ON public.notifications FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id OR public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'project_manager'));

DROP POLICY "System inserts activity" ON public.activity_logs;
CREATE POLICY "Users insert own activity" ON public.activity_logs FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id OR public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'project_manager'));
