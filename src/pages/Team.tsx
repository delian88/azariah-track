import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mail } from "lucide-react";

const roleBadge: Record<string, string> = {
  super_admin: "bg-accent/10 text-accent",
  project_manager: "bg-info/10 text-info",
  team_member: "bg-muted text-muted-foreground",
};

const roleLabel: Record<string, string> = {
  super_admin: "Super Admin",
  project_manager: "Project Manager",
  team_member: "Team Member",
};

export default function Team() {
  const { data: members = [], isLoading } = useQuery({
    queryKey: ["team_members"],
    queryFn: async () => {
      const { data: profiles, error: pErr } = await supabase.from("profiles").select("*");
      if (pErr) throw pErr;
      const { data: roles, error: rErr } = await supabase.from("user_roles").select("*");
      if (rErr) throw rErr;
      
      return profiles.map((p) => ({
        ...p,
        role: roles.find((r) => r.user_id === p.id)?.role || "team_member",
      }));
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display">Team</h1>
        <p className="text-muted-foreground text-sm mt-1">{members.length} members</p>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground text-sm text-center py-12">Loading...</p>
      ) : members.length === 0 ? (
        <p className="text-muted-foreground text-sm text-center py-12">No team members yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((m) => {
            const initials = m.full_name
              ? m.full_name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
              : "??";
            return (
              <Card key={m.id} className="animate-fade-in hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center shrink-0">
                      <span className="text-sm font-semibold text-primary-foreground">{initials}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm">{m.full_name || "Unknown"}</h3>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Mail className="h-3 w-3" />{m.email}
                      </p>
                      <Badge variant="secondary" className={`${roleBadge[m.role]} mt-2 text-[10px]`}>
                        {roleLabel[m.role]}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
