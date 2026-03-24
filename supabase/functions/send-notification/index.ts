import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const { type, task_id, project_id, user_id, actor_name, task_title, project_name, comment_text } = await req.json();

    if (!type || !user_id) {
      return new Response(JSON.stringify({ error: "type and user_id required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get target user profile
    const { data: profile } = await adminClient
      .from("profiles")
      .select("full_name, email")
      .eq("id", user_id)
      .maybeSingle();

    if (!profile) {
      return new Response(JSON.stringify({ error: "User not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let title = "";
    let message = "";
    let emailSubject = "";
    let emailHtml = "";
    const notificationType = type;

    switch (type) {
      case "task_assigned":
        title = "New Task Assigned";
        message = `${actor_name || "Someone"} assigned you to "${task_title}"`;
        emailSubject = `[AMG] Task Assigned: ${task_title}`;
        emailHtml = buildEmail(profile.full_name, `You've been assigned a new task: <strong>${task_title}</strong>`, `Assigned by ${actor_name || "your team"}.`);
        break;
      case "task_updated":
        title = "Task Updated";
        message = `"${task_title}" has been updated by ${actor_name || "someone"}`;
        emailSubject = `[AMG] Task Updated: ${task_title}`;
        emailHtml = buildEmail(profile.full_name, `The task <strong>${task_title}</strong> has been updated.`, `Updated by ${actor_name || "your team"}.`);
        break;
      case "deadline_near":
        title = "Deadline Approaching";
        message = `"${task_title}" is due soon`;
        emailSubject = `[AMG] Deadline Reminder: ${task_title}`;
        emailHtml = buildEmail(profile.full_name, `Reminder: <strong>${task_title}</strong> deadline is approaching.`, "Please review and complete the task on time.");
        break;
      case "task_overdue":
        title = "Task Overdue";
        message = `"${task_title}" is overdue!`;
        emailSubject = `[AMG] Overdue: ${task_title}`;
        emailHtml = buildEmail(profile.full_name, `The task <strong>${task_title}</strong> is now overdue.`, "Please take action immediately.");
        break;
      case "comment_added":
        title = "New Comment";
        message = `${actor_name || "Someone"} commented on "${task_title}": "${(comment_text || "").slice(0, 80)}"`;
        emailSubject = `[AMG] New Comment on: ${task_title}`;
        emailHtml = buildEmail(profile.full_name, `${actor_name || "Someone"} commented on <strong>${task_title}</strong>:`, `<blockquote style="border-left: 3px solid #E5A100; padding-left: 12px; color: #555;">${comment_text || ""}</blockquote>`);
        break;
      case "project_updated":
        title = "Project Updated";
        message = `Project "${project_name}" has been updated`;
        emailSubject = `[AMG] Project Updated: ${project_name}`;
        emailHtml = buildEmail(profile.full_name, `The project <strong>${project_name}</strong> has been updated.`, `Updated by ${actor_name || "your team"}.`);
        break;
      default:
        title = "Notification";
        message = "You have a new notification";
        emailSubject = "[AMG] New Notification";
        emailHtml = buildEmail(profile.full_name, "You have a new notification.", "Please check the platform for details.");
    }

    // Insert in-app notification
    await adminClient.from("notifications").insert({
      user_id,
      type: notificationType,
      title,
      message,
      related_task_id: task_id || null,
      related_project_id: project_id || null,
    });

    // Send email notification
    const emailResponse = await fetch(`${supabaseUrl}/functions/v1/send-email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${serviceRoleKey}`,
      },
      body: JSON.stringify({
        to: profile.email,
        subject: emailSubject,
        html: emailHtml,
      }),
    });

    if (!emailResponse.ok) {
      console.error("Email send failed:", await emailResponse.text());
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("Notify error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

function buildEmail(name: string, headline: string, detail: string): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: #1a2332; padding: 16px 20px; border-radius: 8px 8px 0 0; text-align: center;">
        <h1 style="color: #E5A100; margin: 0; font-size: 20px;">Azariah Management Group</h1>
      </div>
      <div style="background: #f9f9f9; padding: 24px; border-radius: 0 0 8px 8px;">
        <p style="color: #1a2332; margin-top: 0;">Hi ${name || "there"},</p>
        <p style="color: #333;">${headline}</p>
        <p style="color: #555;">${detail}</p>
        <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 20px 0;" />
        <p style="color: #999; font-size: 12px;">— Azariah Management Group</p>
      </div>
    </div>
  `;
}
