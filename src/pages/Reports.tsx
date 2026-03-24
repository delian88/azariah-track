import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Badge } from "@/components/ui/badge";

export default function Reports() {
  const { data: tasks = [] } = useQuery({
    queryKey: ["tasks_reports"],
    queryFn: async () => {
      const { data, error } = await supabase.from("tasks").select("*, profiles:assigned_to(full_name)");
      if (error) throw error;
      return data;
    },
  });

  const { data: projects = [] } = useQuery({
    queryKey: ["projects_reports"],
    queryFn: async () => {
      const { data, error } = await supabase.from("projects").select("*");
      if (error) throw error;
      return data;
    },
  });

  const statusData = [
    { name: "To Do", count: tasks.filter((t) => t.status === "todo").length },
    { name: "In Progress", count: tasks.filter((t) => t.status === "in_progress").length },
    { name: "In Review", count: tasks.filter((t) => t.status === "in_review").length },
    { name: "Done", count: tasks.filter((t) => t.status === "done").length },
  ];

  // Group by assignee
  const assigneeCounts: Record<string, { name: string; total: number; done: number }> = {};
  tasks.forEach((t) => {
    const name = (t as any).profiles?.full_name || "Unassigned";
    if (!assigneeCounts[name]) assigneeCounts[name] = { name, total: 0, done: 0 };
    assigneeCounts[name].total++;
    if (t.status === "done") assigneeCounts[name].done++;
  });
  const teamPerformance = Object.values(assigneeCounts);

  const hasData = tasks.length > 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display">Reports & Analytics</h1>
        <p className="text-muted-foreground text-sm mt-1">Track progress and team performance</p>
      </div>

      {!hasData ? (
        <p className="text-muted-foreground text-sm text-center py-12">No data yet. Create projects and tasks to see reports.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="animate-fade-in">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-display">Tasks by Status</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={statusData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                    <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "var(--radius)", fontSize: 12 }} />
                    <Bar dataKey="count" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="animate-fade-in">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-display">Project Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-secondary rounded-lg">
                    <p className="text-2xl font-bold">{projects.length}</p>
                    <p className="text-xs text-muted-foreground">Total Projects</p>
                  </div>
                  <div className="text-center p-4 bg-secondary rounded-lg">
                    <p className="text-2xl font-bold">{tasks.length}</p>
                    <p className="text-xs text-muted-foreground">Total Tasks</p>
                  </div>
                  <div className="text-center p-4 bg-secondary rounded-lg">
                    <p className="text-2xl font-bold text-success">{tasks.filter((t) => t.status === "done").length}</p>
                    <p className="text-xs text-muted-foreground">Completed</p>
                  </div>
                  <div className="text-center p-4 bg-secondary rounded-lg">
                    <p className="text-2xl font-bold text-destructive">{tasks.filter((t) => t.status !== "done" && t.due_date && t.due_date < new Date().toISOString().split("T")[0]).length}</p>
                    <p className="text-xs text-muted-foreground">Overdue</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="animate-fade-in">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-display">Team Performance</CardTitle>
            </CardHeader>
            <CardContent>
              {teamPerformance.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">No assigned tasks yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 font-medium text-muted-foreground">Team Member</th>
                        <th className="text-center py-3 font-medium text-muted-foreground">Total Tasks</th>
                        <th className="text-center py-3 font-medium text-muted-foreground">Completed</th>
                        <th className="text-center py-3 font-medium text-muted-foreground">Completion Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {teamPerformance.map((m) => {
                        const rate = m.total > 0 ? Math.round((m.done / m.total) * 100) : 0;
                        return (
                          <tr key={m.name} className="border-b last:border-0">
                            <td className="py-3 font-medium">{m.name}</td>
                            <td className="py-3 text-center">{m.total}</td>
                            <td className="py-3 text-center">{m.done}</td>
                            <td className="py-3 text-center">
                              <Badge variant="secondary" className={rate >= 75 ? "bg-success/10 text-success" : rate >= 50 ? "bg-accent/10 text-accent" : "bg-muted text-muted-foreground"}>
                                {rate}%
                              </Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
