import { useState } from "react";
import { Plus, MoreHorizontal, Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const projects = [
  { id: 1, name: "Website Redesign", description: "Complete overhaul of the company website", status: "In Progress", priority: "High", progress: 72, manager: "Sarah K.", members: 5, startDate: "Jan 15, 2026", endDate: "Apr 30, 2026", tasks: { total: 24, done: 17 } },
  { id: 2, name: "Mobile App v2.0", description: "Native mobile application rebuild", status: "In Progress", priority: "High", progress: 45, manager: "Mike T.", members: 8, startDate: "Feb 1, 2026", endDate: "Jun 15, 2026", tasks: { total: 42, done: 19 } },
  { id: 3, name: "API Integration Platform", description: "Third-party API integration layer", status: "In Progress", priority: "Medium", progress: 90, manager: "Alex R.", members: 3, startDate: "Dec 1, 2025", endDate: "Mar 30, 2026", tasks: { total: 18, done: 16 } },
  { id: 4, name: "Data Migration", description: "Legacy database migration to new infrastructure", status: "On Hold", priority: "Medium", progress: 30, manager: "John D.", members: 4, startDate: "Mar 1, 2026", endDate: "May 15, 2026", tasks: { total: 15, done: 5 } },
  { id: 5, name: "Customer Portal", description: "Self-service customer management portal", status: "Not Started", priority: "Low", progress: 0, manager: "Emily W.", members: 6, startDate: "Apr 1, 2026", endDate: "Aug 30, 2026", tasks: { total: 30, done: 0 } },
  { id: 6, name: "Analytics Dashboard", description: "Real-time analytics and reporting tool", status: "Completed", priority: "High", progress: 100, manager: "Sarah K.", members: 4, startDate: "Nov 1, 2025", endDate: "Feb 28, 2026", tasks: { total: 20, done: 20 } },
];

const statusColor: Record<string, string> = {
  "In Progress": "bg-accent/10 text-accent border-accent/20",
  "Completed": "bg-success/10 text-success border-success/20",
  "On Hold": "bg-muted text-muted-foreground border-border",
  "Not Started": "bg-info/10 text-info border-info/20",
};

const priorityColor: Record<string, string> = {
  High: "bg-destructive/10 text-destructive",
  Medium: "bg-accent/10 text-accent",
  Low: "bg-muted text-muted-foreground",
};

export default function Projects() {
  const [search, setSearch] = useState("");
  const filtered = projects.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display">Projects</h1>
          <p className="text-muted-foreground text-sm mt-1">{projects.length} projects total</p>
        </div>
        <Button className="bg-accent text-accent-foreground hover:bg-accent/90">
          <Plus className="h-4 w-4 mr-2" />
          New Project
        </Button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button variant="outline" size="sm">
          <Filter className="h-4 w-4 mr-2" />
          Filter
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((project) => (
          <Card key={project.id} className="hover:shadow-md transition-shadow animate-fade-in cursor-pointer">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1.5">
                  <CardTitle className="text-base font-display">{project.name}</CardTitle>
                  <p className="text-xs text-muted-foreground line-clamp-1">{project.description}</p>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>Edit</DropdownMenuItem>
                    <DropdownMenuItem>View Details</DropdownMenuItem>
                    <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className={statusColor[project.status]}>
                  {project.status}
                </Badge>
                <Badge variant="secondary" className={priorityColor[project.priority]}>
                  {project.priority}
                </Badge>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Progress</span>
                  <span>{project.progress}%</span>
                </div>
                <Progress value={project.progress} className="h-1.5" />
              </div>

              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Manager: {project.manager}</span>
                <span>{project.tasks.done}/{project.tasks.total} tasks</span>
              </div>

              <div className="flex items-center justify-between text-xs text-muted-foreground border-t pt-3">
                <span>{project.startDate}</span>
                <span>→</span>
                <span>{project.endDate}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
