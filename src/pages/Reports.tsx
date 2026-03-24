import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area } from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

const completionData = [
  { week: "W1", completed: 18, created: 22 },
  { week: "W2", completed: 25, created: 20 },
  { week: "W3", completed: 22, created: 28 },
  { week: "W4", completed: 30, created: 24 },
  { week: "W5", completed: 28, created: 26 },
  { week: "W6", completed: 35, created: 30 },
];

const teamPerformance = [
  { name: "Sarah K.", completed: 42, onTime: 95 },
  { name: "Mike T.", completed: 38, onTime: 88 },
  { name: "Alex R.", completed: 35, onTime: 92 },
  { name: "Emily W.", completed: 30, onTime: 85 },
  { name: "John D.", completed: 28, onTime: 90 },
];

const projectProgress = [
  { month: "Jan", website: 20, mobile: 10, api: 40, migration: 0 },
  { month: "Feb", website: 45, mobile: 25, api: 65, migration: 15 },
  { month: "Mar", website: 72, mobile: 45, api: 90, migration: 30 },
];

export default function Reports() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display">Reports & Analytics</h1>
          <p className="text-muted-foreground text-sm mt-1">Track progress and team performance</p>
        </div>
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4 mr-2" />
          Export CSV
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="animate-fade-in">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-display">Task Completion Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={completionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="week" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "var(--radius)", fontSize: 12 }} />
                <Area type="monotone" dataKey="completed" stroke="hsl(var(--success))" fill="hsl(var(--success) / 0.15)" strokeWidth={2} />
                <Area type="monotone" dataKey="created" stroke="hsl(var(--accent))" fill="hsl(var(--accent) / 0.1)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="animate-fade-in">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-display">Project Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={projectProgress}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "var(--radius)", fontSize: 12 }} />
                <Line type="monotone" dataKey="website" stroke="hsl(var(--accent))" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="mobile" stroke="hsl(var(--info))" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="api" stroke="hsl(var(--success))" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="migration" stroke="hsl(var(--destructive))" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="animate-fade-in">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-display">Team Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 font-medium text-muted-foreground">Team Member</th>
                  <th className="text-center py-3 font-medium text-muted-foreground">Tasks Completed</th>
                  <th className="text-center py-3 font-medium text-muted-foreground">On-Time Rate</th>
                  <th className="text-center py-3 font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {teamPerformance.map((m) => (
                  <tr key={m.name} className="border-b last:border-0">
                    <td className="py-3 font-medium">{m.name}</td>
                    <td className="py-3 text-center">{m.completed}</td>
                    <td className="py-3 text-center">{m.onTime}%</td>
                    <td className="py-3 text-center">
                      <Badge variant={m.onTime >= 90 ? "default" : "secondary"} className={m.onTime >= 90 ? "bg-success/10 text-success" : "bg-accent/10 text-accent"}>
                        {m.onTime >= 90 ? "Excellent" : "Good"}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
