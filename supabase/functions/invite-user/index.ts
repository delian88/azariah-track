import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    // Verify caller is super_admin
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await adminClient.auth.getUser(token);
    if (claimsError || !claimsData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const callerId = claimsData.user.id;

    const { data: roleData } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", callerId)
      .eq("role", "super_admin")
      .maybeSingle();

    if (!roleData) {
      return new Response(JSON.stringify({ error: "Only Super Admins can manage users" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const { action = "invite" } = body;

    // Route to different actions
    if (action === "invite") {
      return await handleInvite(adminClient, supabaseUrl, serviceRoleKey, body, corsHeaders);
    } else if (action === "update_role") {
      return await handleUpdateRole(adminClient, body, corsHeaders);
    } else if (action === "delete_user") {
      return await handleDeleteUser(adminClient, body, callerId, corsHeaders);
    } else if (action === "reset_password") {
      return await handleResetPassword(adminClient, supabaseUrl, serviceRoleKey, body, corsHeaders);
    } else {
      return new Response(JSON.stringify({ error: "Unknown action" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  } catch (error: any) {
    console.error("User management error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

async function handleInvite(
  adminClient: any, supabaseUrl: string, serviceRoleKey: string,
  body: any, corsHeaders: any
) {
  const { email, full_name, role = "team_member" } = body;
  if (!email || !full_name) {
    return new Response(JSON.stringify({ error: "Email and full name are required" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const tempPassword = crypto.randomUUID().slice(0, 12) + "A1!";

  const { data: userData, error: createError } = await adminClient.auth.admin.createUser({
    email,
    password: tempPassword,
    email_confirm: true,
    user_metadata: { full_name },
  });

  if (createError) throw createError;

  if (role !== "team_member" && userData.user) {
    await adminClient.from("user_roles").update({ role }).eq("user_id", userData.user.id);
  }

  // Send welcome email
  try {
    await fetch(`${supabaseUrl}/functions/v1/send-email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${serviceRoleKey}`,
      },
      body: JSON.stringify({
        to: email,
        subject: "Welcome to Azariah Management Group",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: #1a2332; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
              <h1 style="color: #E5A100; margin: 0; font-size: 24px;">Azariah Management Group</h1>
            </div>
            <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px;">
              <h2 style="color: #1a2332; margin-top: 0;">Welcome, ${full_name}!</h2>
              <p style="color: #555;">You've been invited to join the platform.</p>
              <div style="background: white; padding: 15px; border-radius: 6px; border: 1px solid #e0e0e0; margin: 15px 0;">
                <p style="margin: 5px 0;"><strong>Email:</strong> ${email}</p>
                <p style="margin: 5px 0;"><strong>Temporary Password:</strong> ${tempPassword}</p>
                <p style="margin: 5px 0;"><strong>Role:</strong> ${role.replace(/_/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase())}</p>
              </div>
              <p style="color: #555;">Please change your password after your first login.</p>
            </div>
          </div>`,
      }),
    });
  } catch (emailErr) {
    console.error("Failed to send welcome email:", emailErr);
  }

  return new Response(
    JSON.stringify({ success: true, user_id: userData.user?.id, temp_password: tempPassword }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}

async function handleUpdateRole(adminClient: any, body: any, corsHeaders: any) {
  const { user_id, role } = body;
  if (!user_id || !role) {
    return new Response(JSON.stringify({ error: "user_id and role are required" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const { error } = await adminClient.from("user_roles").update({ role }).eq("user_id", user_id);
  if (error) throw error;

  return new Response(JSON.stringify({ success: true }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function handleDeleteUser(adminClient: any, body: any, callerId: string, corsHeaders: any) {
  const { user_id } = body;
  if (!user_id) {
    return new Response(JSON.stringify({ error: "user_id is required" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  if (user_id === callerId) {
    return new Response(JSON.stringify({ error: "Cannot delete yourself" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Delete from user_roles, profiles, then auth
  await adminClient.from("user_roles").delete().eq("user_id", user_id);
  await adminClient.from("profiles").delete().eq("id", user_id);
  const { error } = await adminClient.auth.admin.deleteUser(user_id);
  if (error) throw error;

  return new Response(JSON.stringify({ success: true }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function handleResetPassword(
  adminClient: any, supabaseUrl: string, serviceRoleKey: string,
  body: any, corsHeaders: any
) {
  const { user_id } = body;
  if (!user_id) {
    return new Response(JSON.stringify({ error: "user_id is required" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const newPassword = crypto.randomUUID().slice(0, 12) + "A1!";

  const { error } = await adminClient.auth.admin.updateUserById(user_id, {
    password: newPassword,
  });
  if (error) throw error;

  // Get user email to send notification
  const { data: profile } = await adminClient.from("profiles").select("email, full_name").eq("id", user_id).single();

  if (profile?.email) {
    try {
      await fetch(`${supabaseUrl}/functions/v1/send-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${serviceRoleKey}`,
        },
        body: JSON.stringify({
          to: profile.email,
          subject: "Password Reset - Azariah Management Group",
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="background: #1a2332; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
                <h1 style="color: #E5A100; margin: 0; font-size: 24px;">Azariah Management Group</h1>
              </div>
              <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px;">
                <h2 style="color: #1a2332; margin-top: 0;">Password Reset</h2>
                <p style="color: #555;">Hi ${profile.full_name}, your password has been reset by an administrator.</p>
                <div style="background: white; padding: 15px; border-radius: 6px; border: 1px solid #e0e0e0; margin: 15px 0;">
                  <p style="margin: 5px 0;"><strong>New Password:</strong> ${newPassword}</p>
                </div>
                <p style="color: #555;">Please change your password after logging in.</p>
              </div>
            </div>`,
        }),
      });
    } catch (emailErr) {
      console.error("Failed to send reset email:", emailErr);
    }
  }

  return new Response(
    JSON.stringify({ success: true, new_password: newPassword }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}