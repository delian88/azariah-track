import { useState } from "react";
import { Plus, MoreHorizontal, Clock, User, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "@hello-pangea/dnd";

interface Task {
  id: string;
  title: string;
  description: string;
  priority: "High" | "Medium" | "Low";
  assignee: string;
  dueDate: string;
  comments: number;
  project: string;
}

type Columns = Record<string, { title: string; color: string; tasks: Task[] }>;

const initialColumns: Columns = {
  todo: {
    title: "To Do",
    color: "bg-info",
    tasks: [
      { id: "1", title: "Design user onboarding flow", description: "Create wireframes for new user signup", priority: "High", assignee: "Sarah K.", dueDate: "Mar 28", comments: 3, project: "Website Redesign" },
      { id: "2", title: "Set up CI/CD pipeline", description: "Configure GitHub Actions for deployment", priority: "Medium", assignee: "Alex R.", dueDate: "Mar 30", comments: 1, project: "API Integration" },
      { id: "3", title: "Write API documentation", description: "Document all REST endpoints", priority: "Low", assignee: "Mike T.", dueDate: "Apr 2", comments: 0, project: "API Integration" },
    ],
  },
  inProgress: {
    title: "In Progress",
    color: "bg-accent",
    tasks: [
      { id: "4", title: "Implement auth module", description: "JWT-based authentication system", priority: "High", assignee: "John D.", dueDate: "Mar 25", comments: 5, project: "Mobile App v2" },
      { id: "5", title: "Database schema design", description: "Normalize schema for performance", priority: "High", assignee: "Emily W.", dueDate: "Mar 26", comments: 2, project: "Data Migration" },
    ],
  },
  review: {
    title: "In Review",
    color: "bg-warning",
    tasks: [
      { id: "6", title: "Landing page redesign", description: "New hero section with animations", priority: "Medium", assignee: "Sarah K.", dueDate: "Mar 24", comments: 8, project: "Website Redesign" },
    ],
  },
  done: {
    title: "Done",
    color: "bg-success",
    tasks: [
      { id: "7", title: "Setup project repo", description: "Initialize monorepo with turborepo", priority: "Low", assignee: "Alex R.", dueDate: "Mar 20", comments: 1, project: "Mobile App v2" },
      { id: "8", title: "Design system tokens", description: "Define color palette and typography", priority: "Medium", assignee: "Sarah K.", dueDate: "Mar 18", comments: 4, project: "Website Redesign" },
    ],
  },
};

const priorityBadge: Record<string, string> = {
  High: "bg-destructive/10 text-destructive",
  Medium: "bg-accent/10 text-accent",
  Low: "bg-muted text-muted-foreground",
};

export default function Tasks() {
  const [columns, setColumns] = useState<Columns>(initialColumns);

  const onDragEnd = (result: DropResult) => {
    const { source, destination } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const srcCol = { ...columns[source.droppableId] };
    const destCol = source.droppableId === destination.droppableId ? srcCol : { ...columns[destination.droppableId] };
    const srcTasks = [...srcCol.tasks];
    const destTasks = source.droppableId === destination.droppableId ? srcTasks : [...destCol.tasks];

    const [removed] = srcTasks.splice(source.index, 1);
    destTasks.splice(destination.index, 0, removed);

    setColumns({
      ...columns,
      [source.droppableId]: { ...srcCol, tasks: srcTasks },
      [destination.droppableId]: { ...destCol, tasks: destTasks },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display">Tasks</h1>
          <p className="text-muted-foreground text-sm mt-1">Kanban board — drag tasks between columns</p>
        </div>
        <Button className="bg-accent text-accent-foreground hover:bg-accent/90">
          <Plus className="h-4 w-4 mr-2" />
          New Task
        </Button>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {Object.entries(columns).map(([colId, col]) => (
            <div key={colId} className="space-y-3">
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${col.color}`} />
                <h3 className="text-sm font-semibold font-display">{col.title}</h3>
                <span className="text-xs text-muted-foreground ml-auto">{col.tasks.length}</span>
              </div>

              <Droppable droppableId={colId}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`space-y-2 min-h-[200px] rounded-lg p-2 transition-colors ${
                      snapshot.isDraggingOver ? "bg-accent/5" : "bg-transparent"
                    }`}
                  >
                    {col.tasks.map((task, idx) => (
                      <Draggable key={task.id} draggableId={task.id} index={idx}>
                        {(prov, snap) => (
                          <Card
                            ref={prov.innerRef}
                            {...prov.draggableProps}
                            {...prov.dragHandleProps}
                            className={`p-3 space-y-2.5 cursor-grab active:cursor-grabbing transition-shadow ${
                              snap.isDragging ? "shadow-lg ring-1 ring-accent/30" : ""
                            }`}
                          >
                            <div className="flex items-start justify-between">
                              <span className="text-xs text-muted-foreground">{task.project}</span>
                              <Badge variant="secondary" className={`${priorityBadge[task.priority]} text-[10px]`}>
                                {task.priority}
                              </Badge>
                            </div>
                            <h4 className="text-sm font-medium leading-tight">{task.title}</h4>
                            <p className="text-xs text-muted-foreground line-clamp-2">{task.description}</p>
                            <div className="flex items-center justify-between pt-1 border-t">
                              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <User className="h-3 w-3" />
                                <span>{task.assignee}</span>
                              </div>
                              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <MessageSquare className="h-3 w-3" />
                                  {task.comments}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {task.dueDate}
                                </span>
                              </div>
                            </div>
                          </Card>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
}
