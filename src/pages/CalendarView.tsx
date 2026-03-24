import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useMemo } from "react";
import { startOfMonth, endOfMonth, eachDayOfInterval, getDay, format, addMonths, subMonths, isSameDay } from "date-fns";

const typeColor: Record<string, string> = {
  high: "bg-destructive/80 text-destructive-foreground",
  medium: "bg-accent/80 text-accent-foreground",
  low: "bg-primary/80 text-primary-foreground",
};

const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function CalendarView() {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const { data: tasks = [] } = useQuery({
    queryKey: ["tasks_calendar"],
    queryFn: async () => {
      const { data, error } = await supabase.from("tasks").select("id, title, due_date, priority, status");
      if (error) throw error;
      return data;
    },
  });

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const allDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startPad = getDay(monthStart);

  const paddedDays: (Date | null)[] = [...Array(startPad).fill(null), ...allDays];
  while (paddedDays.length % 7 !== 0) paddedDays.push(null);

  const today = new Date();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display">Calendar</h1>
        <p className="text-muted-foreground text-sm mt-1">View upcoming tasks and deadlines</p>
      </div>

      <Card className="animate-fade-in">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-display">{format(currentMonth, "MMMM yyyy")}</CardTitle>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-px bg-border rounded-lg overflow-hidden">
            {daysOfWeek.map((d) => (
              <div key={d} className="bg-muted p-2 text-center text-xs font-medium text-muted-foreground">{d}</div>
            ))}
            {paddedDays.map((day, i) => {
              const dayTasks = day ? tasks.filter((t) => t.due_date && isSameDay(new Date(t.due_date), day)) : [];
              const isToday = day && isSameDay(day, today);
              return (
                <div key={i} className={`bg-card p-2 min-h-[90px] ${isToday ? "ring-2 ring-accent ring-inset" : ""}`}>
                  {day && (
                    <>
                      <span className={`text-xs font-medium ${isToday ? "text-accent font-bold" : "text-foreground"}`}>
                        {format(day, "d")}
                      </span>
                      <div className="mt-1 space-y-1">
                        {dayTasks.slice(0, 3).map((t) => (
                          <div key={t.id} className={`text-[10px] px-1.5 py-0.5 rounded truncate ${typeColor[t.priority] || typeColor.medium}`}>
                            {t.title}
                          </div>
                        ))}
                        {dayTasks.length > 3 && <span className="text-[10px] text-muted-foreground">+{dayTasks.length - 3} more</span>}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
