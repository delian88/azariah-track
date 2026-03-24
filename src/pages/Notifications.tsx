import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckSquare, AlertTriangle, MessageSquare, UserPlus, Bell, Check } from "lucide-react";

const notifications = [
  { id: 1, icon: CheckSquare, text: "Task 'Design System Updates' has been completed by Sarah K.", time: "2 min ago", read: false, type: "success" },
  { id: 2, icon: AlertTriangle, text: "Task 'Database Migration' is overdue by 2 days.", time: "1 hr ago", read: false, type: "warning" },
  { id: 3, icon: MessageSquare, text: "Mike T. commented on 'API Integration': 'Updated the auth flow.'", time: "3 hrs ago", read: false, type: "info" },
  { id: 4, icon: UserPlus, text: "Emily W. has been added to the 'Website Redesign' project.", time: "5 hrs ago", read: true, type: "neutral" },
  { id: 5, icon: Bell, text: "Reminder: 'Landing Page Review' deadline is tomorrow.", time: "6 hrs ago", read: true, type: "warning" },
  { id: 6, icon: CheckSquare, text: "Project 'Analytics Dashboard' has been marked as completed.", time: "1 day ago", read: true, type: "success" },
];

const typeColor: Record<string, string> = {
  success: "text-success",
  warning: "text-accent",
  info: "text-info",
  neutral: "text-muted-foreground",
};

export default function Notifications() {
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display">Notifications</h1>
          <p className="text-muted-foreground text-sm mt-1">{unread} unread notifications</p>
        </div>
        <Button variant="outline" size="sm">
          <Check className="h-4 w-4 mr-2" />
          Mark all read
        </Button>
      </div>

      <div className="space-y-2">
        {notifications.map((n) => (
          <Card key={n.id} className={`animate-fade-in transition-colors ${!n.read ? "border-accent/30 bg-accent/5" : ""}`}>
            <CardContent className="p-4 flex items-start gap-3">
              <n.icon className={`h-5 w-5 mt-0.5 shrink-0 ${typeColor[n.type]}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm">{n.text}</p>
                <p className="text-xs text-muted-foreground mt-1">{n.time}</p>
              </div>
              {!n.read && <span className="h-2 w-2 rounded-full bg-accent shrink-0 mt-2" />}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
