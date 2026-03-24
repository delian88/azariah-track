import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

const events: Record<number, { title: string; type: string }[]> = {
  24: [{ title: "Landing page review", type: "review" }],
  25: [{ title: "Auth module deadline", type: "deadline" }],
  26: [{ title: "Schema design due", type: "deadline" }, { title: "Team standup", type: "meeting" }],
  28: [{ title: "Onboarding flow design", type: "task" }],
  30: [{ title: "CI/CD pipeline setup", type: "task" }],
};

const typeColor: Record<string, string> = {
  deadline: "bg-destructive/80 text-destructive-foreground",
  review: "bg-accent/80 text-accent-foreground",
  task: "bg-primary/80 text-primary-foreground",
  meeting: "bg-info/80 text-info-foreground",
};

const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function CalendarView() {
  const [month] = useState("March 2026");

  // Simplified calendar for March 2026 (starts on Sunday)
  const days: (number | null)[] = [];
  for (let i = 0; i < 0; i++) days.push(null); // March 2026 starts on Sunday
  for (let i = 1; i <= 31; i++) days.push(i);
  while (days.length % 7 !== 0) days.push(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display">Calendar</h1>
        <p className="text-muted-foreground text-sm mt-1">View upcoming tasks and deadlines</p>
      </div>

      <Card className="animate-fade-in">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-display">{month}</CardTitle>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-8 w-8"><ChevronLeft className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" className="h-8 w-8"><ChevronRight className="h-4 w-4" /></Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-px bg-border rounded-lg overflow-hidden">
            {daysOfWeek.map((d) => (
              <div key={d} className="bg-muted p-2 text-center text-xs font-medium text-muted-foreground">{d}</div>
            ))}
            {days.map((day, i) => (
              <div
                key={i}
                className={`bg-card p-2 min-h-[90px] ${day === 24 ? "ring-2 ring-accent ring-inset" : ""}`}
              >
                {day && (
                  <>
                    <span className={`text-xs font-medium ${day === 24 ? "text-accent font-bold" : "text-foreground"}`}>
                      {day}
                    </span>
                    <div className="mt-1 space-y-1">
                      {events[day]?.map((ev, j) => (
                        <div key={j} className={`text-[10px] px-1.5 py-0.5 rounded truncate ${typeColor[ev.type]}`}>
                          {ev.title}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-4 mt-4 text-xs">
            {Object.entries(typeColor).map(([type, cls]) => (
              <div key={type} className="flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${cls.split(" ")[0]}`} />
                <span className="capitalize text-muted-foreground">{type}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
