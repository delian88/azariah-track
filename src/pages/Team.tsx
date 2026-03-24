import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UserPlus, Mail } from "lucide-react";

const members = [
  { name: "John Doe", email: "john@azariah.com", role: "Super Admin", avatar: "JD", tasks: 28, projects: 4 },
  { name: "Sarah Kim", email: "sarah@azariah.com", role: "Project Manager", avatar: "SK", tasks: 42, projects: 3 },
  { name: "Mike Torres", email: "mike@azariah.com", role: "Team Member", avatar: "MT", tasks: 38, projects: 2 },
  { name: "Alex Reed", email: "alex@azariah.com", role: "Team Member", avatar: "AR", tasks: 35, projects: 2 },
  { name: "Emily Wang", email: "emily@azariah.com", role: "Project Manager", avatar: "EW", tasks: 30, projects: 3 },
];

const roleBadge: Record<string, string> = {
  "Super Admin": "bg-accent/10 text-accent",
  "Project Manager": "bg-info/10 text-info",
  "Team Member": "bg-muted text-muted-foreground",
};

export default function Team() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display">Team</h1>
          <p className="text-muted-foreground text-sm mt-1">{members.length} members</p>
        </div>
        <Button className="bg-accent text-accent-foreground hover:bg-accent/90">
          <UserPlus className="h-4 w-4 mr-2" />
          Invite Member
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {members.map((m) => (
          <Card key={m.email} className="animate-fade-in hover:shadow-md transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center shrink-0">
                  <span className="text-sm font-semibold text-primary-foreground">{m.avatar}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm">{m.name}</h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                    <Mail className="h-3 w-3" />{m.email}
                  </p>
                  <Badge variant="secondary" className={`${roleBadge[m.role]} mt-2 text-[10px]`}>{m.role}</Badge>
                  <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                    <span>{m.tasks} tasks</span>
                    <span>{m.projects} projects</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
