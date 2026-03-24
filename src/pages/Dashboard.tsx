import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { FolderKanban, CheckSquare, AlertTriangle, Clock } from "lucide-react";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { format } from "date-fns";

export default function Dashboard() {
  const { profile } = useAuth();

  const { data: projects = [] } = useQuery({
    queryKey: ["projects"],
    queryFn: async () => {
      const { data, error } = await supabase.from("projects").select("*");
      if (error) throw error;
      return data;
    },
  });

  const { data: tasks = [] } = useQuery({
    queryKey: ["tasks"],
    queryFn: async () => {
      const { data, error } = await supabase.from("tasks").select("*");
      if (error) throw error;
      return data;
    },
  });

  const { data: activityLogs = [] } = useQuery({
    queryKey: ["activity_logs"],
    queryFn: async () => {
      const { data, error } = await supabase.from("activity_logs").select("*, profiles(full_name)").order("created_at", { ascending: false }).limit(5);
      if (error) throw error;
      return data;
    },
  });

  const activeProjects = projects.filter((p) => p.status === "in_progress");
  const completedProjects = projects.filter((p) => p.status === "completed");
  const todayStr = new Date().toISOString().split("T")[0];
  const overdueTasks = tasks.filter((t) => t.status !== "done" && t.due_date && t.due_date < todayStr);
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);
  const upcomingTasks = tasks.filter((t) => t.due_date && t.due_date >= todayStr && t.due_date <= nextWeek.toISOString().split("T")[0]);

  const todoCount = tasks.filter((t) => t.status === "todo").length;
  const inProgressCount = tasks.filter((t) => t.status === "in_progress").length;
  const doneCount = tasks.filter((t) => t.status === "done").length;
  const total = tasks.length || 1;

  const pieData = [
    { name: "Done", value: Math.round((doneCount / total) * 100), color: "hsl(152, 60%, 42%)" },
    { name: "In Progress", value: Math.round((inProgressCount / total) * 100), color: "hsl(38, 92%, 50%)" },
    { name: "To Do", value: Math.round((todoCount / total) * 100), color: "hsl(210, 100%, 52%)" },
    { name: "Overdue", value: Math.round((overdueTasks.length / total) * 100), color: "hsl(0, 72%, 51%)" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Welcome back{profile?.full_name ? `, ${profile.full_name}` : ""}. Here's your project overview.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Active Projects" value={activeProjects.length} change={`${completedProjects.length} completed`} changeType="positive" icon={FolderKanban} iconClassName="bg-primary text-primary-foreground" />
        <StatCard title="Total Tasks" value={tasks.length} change={`${doneCount} completed`} changeType="positive" icon={CheckSquare} iconClassName="bg-success text-success-foreground" />
        <StatCard title="Overdue Tasks" value={overdueTasks.length} change={overdueTasks.length === 0 ? "All on track" : "Needs attention"} changeType={overdueTasks.length === 0 ? "positive" : "negative"} icon={AlertTriangle} iconClassName="bg-destructive text-destructive-foreground" />
        <StatCard title="Upcoming Deadlines" value={upcomingTasks.length} change="Next 7 days" changeType="neutral" icon={Clock} iconClassName="bg-accent text-accent-foreground" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 animate-fade-in">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-display">Task Overview</CardTitle>
          </CardHeader>
          <CardContent>
            {tasks.length === 0 ? (
              <p className="text-sm text-muted-foreground py-12 text-center">No tasks yet. Create a project and add tasks to see analytics.</p>
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={[
                  { name: "To Do", count: todoCount },
                  { name: "In Progress", count: inProgressCount },
                  { name: "In Review", count: tasks.filter((t) => t.status === "in_review").length },
                  { name: "Done", count: doneCount },
                ]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "var(--radius)", fontSize: 12 }} />
                  <Bar dataKey="count" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="animate-fade-in">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-display">Task Status</CardTitle>
          </CardHeader>
          <CardContent>
            {tasks.length === 0 ? (
              <p className="text-sm text-muted-foreground py-12 text-center">No data</p>
            ) : (
              <>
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
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="animate-fade-in">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-display">Active Projects</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {activeProjects.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No active projects yet.</p>
            ) : (
              activeProjects.slice(0, 5).map((p) => (
                <div key={p.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{p.name}</span>
                    <Badge variant="outline" className="text-[10px]">{p.priority}</Badge>
                  </div>
                  <Progress value={0} className="h-1.5" />
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="animate-fade-in">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-display">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {activityLogs.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No activity yet.</p>
            ) : (
              <div className="space-y-4">
                {activityLogs.map((a) => (
                  <div key={a.id} className="flex items-start gap-3">
                    <CheckSquare className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">{a.action}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{format(new Date(a.created_at), "MMM d, h:mm a")}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
