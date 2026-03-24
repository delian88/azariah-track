import { FolderKanban, CheckSquare, AlertTriangle, Clock, TrendingUp, MessageSquare, UserPlus } from "lucide-react";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const barData = [
  { name: "Mon", tasks: 12 },
  { name: "Tue", tasks: 19 },
  { name: "Wed", tasks: 8 },
  { name: "Thu", tasks: 15 },
  { name: "Fri", tasks: 22 },
  { name: "Sat", tasks: 5 },
  { name: "Sun", tasks: 3 },
];

const pieData = [
  { name: "Completed", value: 45, color: "hsl(152, 60%, 42%)" },
  { name: "In Progress", value: 30, color: "hsl(38, 92%, 50%)" },
  { name: "To Do", value: 15, color: "hsl(210, 100%, 52%)" },
  { name: "Overdue", value: 10, color: "hsl(0, 72%, 51%)" },
];

const recentActivity = [
  { icon: CheckSquare, text: "Sarah completed 'Design System Updates'", time: "2 min ago", color: "text-success" },
  { icon: MessageSquare, text: "Mike commented on 'API Integration'", time: "15 min ago", color: "text-info" },
  { icon: UserPlus, text: "New member Emily joined 'Website Redesign'", time: "1 hr ago", color: "text-accent" },
  { icon: AlertTriangle, text: "'Database Migration' is overdue", time: "3 hrs ago", color: "text-destructive" },
  { icon: FolderKanban, text: "Project 'Mobile App' moved to In Progress", time: "5 hrs ago", color: "text-primary" },
];

const activeProjects = [
  { name: "Website Redesign", progress: 72, status: "On Track", members: 5 },
  { name: "Mobile App v2", progress: 45, status: "At Risk", members: 8 },
  { name: "API Integration", progress: 90, status: "On Track", members: 3 },
  { name: "Data Migration", progress: 30, status: "Behind", members: 4 },
];

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Welcome back, John. Here's your project overview.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Projects"
          value={12}
          change="+2 this month"
          changeType="positive"
          icon={FolderKanban}
          iconClassName="bg-primary text-primary-foreground"
        />
        <StatCard
          title="Total Tasks"
          value={148}
          change="23 completed this week"
          changeType="positive"
          icon={CheckSquare}
          iconClassName="bg-success text-success-foreground"
        />
        <StatCard
          title="Overdue Tasks"
          value={7}
          change="-3 from last week"
          changeType="positive"
          icon={AlertTriangle}
          iconClassName="bg-destructive text-destructive-foreground"
        />
        <StatCard
          title="Upcoming Deadlines"
          value={15}
          change="Next 7 days"
          changeType="neutral"
          icon={Clock}
          iconClassName="bg-accent text-accent-foreground"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 animate-fade-in">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-display">Tasks Completed This Week</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "var(--radius)",
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="tasks" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="animate-fade-in">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-display">Task Status</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {pieData.map((d) => (
                <div key={d.name} className="flex items-center gap-2 text-xs">
                  <span className="h-2 w-2 rounded-full shrink-0" style={{ background: d.color }} />
                  <span className="text-muted-foreground">{d.name}</span>
                  <span className="font-medium ml-auto">{d.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="animate-fade-in">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-display">Active Projects</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {activeProjects.map((p) => (
              <div key={p.name} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{p.name}</span>
                  <Badge variant={p.status === "On Track" ? "default" : p.status === "At Risk" ? "secondary" : "destructive"} className="text-[10px]">
                    {p.status}
                  </Badge>
                </div>
                <div className="flex items-center gap-3">
                  <Progress value={p.progress} className="h-1.5 flex-1" />
                  <span className="text-xs text-muted-foreground w-8">{p.progress}%</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="animate-fade-in">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-display">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((a, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="mt-0.5">
                    <a.icon className={`h-4 w-4 ${a.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">{a.text}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{a.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
