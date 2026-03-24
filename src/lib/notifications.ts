import { supabase } from "@/integrations/supabase/client";

export async function sendNotification(params: {
  type: string;
  user_id: string;
  task_id?: string;
  project_id?: string;
  actor_name?: string;
  task_title?: string;
  project_name?: string;
  comment_text?: string;
}) {
  try {
    const { error } = await supabase.functions.invoke("send-notification", {
      body: params,
    });
    if (error) console.error("Notification error:", error);
  } catch (e) {
    console.error("Failed to send notification:", e);
  }
}
