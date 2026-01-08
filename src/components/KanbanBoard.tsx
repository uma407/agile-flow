"use client";

import React, { useState } from "react";
import {
    DndContext,
    closestCorners,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragOverlay,
    defaultDropAnimationSideEffects,
    DragStartEvent,
    DragOverEvent,
    DragEndEvent,
} from "@dnd-kit/core";
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

type Task = {
    id: string;
    title: string;
    description: string;
    priority: "Low" | "Medium" | "High";
};

type Column = {
    id: string;
    title: string;
    tasks: Task[];
};

const initialData: Column[] = [
    {
        id: "todo",
        title: "To Do",
        tasks: [
            { id: "t1", title: "Research AI APIs", description: "Compare OpenAI vs Anthropic models", priority: "High" },
            { id: "t2", title: "Setup Database", description: "Initialize PostgreSQL schema", priority: "Medium" },
        ],
    },
    {
        id: "in-progress",
        title: "In Progress",
        tasks: [
            { id: "t3", title: "Build Dashboard", description: "Implement charts with Recharts", priority: "High" },
        ],
    },
    {
        id: "done",
        title: "Done",
        tasks: [
            { id: "t4", title: "Project Setup", description: "Initialize Next.js and Tailwind", priority: "High" },
        ],
    },
];

export function KanbanBoard() {
    const [columns, setColumns] = useState<Column[]>(initialData);
    const [activeTask, setActiveTask] = useState<Task | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const findColumn = (id: string) => {
        return columns.find((col) => col.id === id || col.tasks.some((task) => task.id === id));
    };

    const handleDragStart = (event: DragStartEvent) => {
        const { active } = event;
        const col = findColumn(active.id as string);
        const task = col?.tasks.find((t) => t.id === active.id);
        if (task) setActiveTask(task);
    };

    const handleDragOver = (event: DragOverEvent) => {
        const { active, over } = event;
        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        const activeCol = findColumn(activeId as string);
        const overCol = findColumn(overId as string);

        if (!activeCol || !overCol || activeCol === overCol) return;

        setColumns((prev) => {
            const activeItems = activeCol.tasks;
            const overItems = overCol.tasks;

            const activeIndex = activeItems.findIndex((t) => t.id === activeId);
            const overIndex = overItems.findIndex((t) => t.id === overId);

            let newIndex;
            if (overId in prev.find(c => c.id === overId)!) {
                // We're over a column container
                newIndex = overItems.length + 1;
            } else {
                const isBelowOverItem =
                    over &&
                    active.rect.current.translated &&
                    active.rect.current.translated.top > over.rect.top + over.rect.height;

                const modifier = isBelowOverItem ? 1 : 0;
                newIndex = overIndex >= 0 ? overIndex + modifier : overItems.length + 1;
            }

            return prev.map((c) => {
                if (c.id === activeCol.id) {
                    return { ...c, tasks: activeItems.filter((t) => t.id !== activeId) };
                }
                if (c.id === overCol.id) {
                    return {
                        ...c,
                        tasks: [
                            ...overItems.slice(0, newIndex),
                            activeItems[activeIndex],
                            ...overItems.slice(newIndex, overItems.length),
                        ],
                    };
                }
                return c;
            });
        });
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        const activeId = active.id;
        const overId = over?.id;

        if (!overId) return;

        const activeCol = findColumn(activeId as string);
        const overCol = findColumn(overId as string);

        if (activeCol && overCol && activeCol === overCol) {
            const activeIndex = activeCol.tasks.findIndex((t) => t.id === activeId);
            const overIndex = overCol.tasks.findIndex((t) => t.id === overId);

            if (activeIndex !== overIndex) {
                setColumns((prev) =>
                    prev.map((col) =>
                        col.id === activeCol.id
                            ? { ...col, tasks: arrayMove(col.tasks, activeIndex, overIndex) }
                            : col
                    )
                );
            }
        }

        setActiveTask(null);
    };

    return (
        <div className="flex h-full flex-col">
            <div className="mb-6 flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Kanban Board</h2>
                <Button variant="default"><Plus className="mr-2 h-4 w-4" /> Add Task</Button>
            </div>

            <DndContext
                sensors={sensors}
                collisionDetection={closestCorners}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDragEnd={handleDragEnd}
            >
                <div className="flex h-full gap-6 overflow-x-auto pb-4">
                    {columns.map((col) => (
                        <div key={col.id} className="flex h-full w-80 min-w-[20rem] flex-col rounded-xl bg-glass-100 p-4 border border-white/5 backdrop-blur-sm">
                            <div className="mb-4 flex items-center justify-between px-2">
                                <h3 className="font-semibold text-lg">{col.title}</h3>
                                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                                    {col.tasks.length}
                                </span>
                            </div>

                            <SortableContext
                                items={col.tasks.map(t => t.id)}
                                strategy={verticalListSortingStrategy}
                            >
                                <div className="flex flex-1 flex-col gap-3 min-h-[100px]">
                                    {col.tasks.map((task) => (
                                        <SortableTaskCard key={task.id} task={task} />
                                    ))}
                                </div>
                            </SortableContext>
                        </div>
                    ))}
                </div>

                <DragOverlay dropAnimation={{
                    sideEffects: defaultDropAnimationSideEffects({
                        styles: {
                            active: { opacity: '0.4' },
                        },
                    }),
                }}>
                    {activeTask ? <TaskCard task={activeTask} isOverlay /> : null}
                </DragOverlay>
            </DndContext>
        </div>
    );
}

function SortableTaskCard({ task }: { task: Task }) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: task.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
    };

    return (
        <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
            <TaskCard task={task} />
        </div>
    );
}

function TaskCard({ task, isOverlay }: { task: Task; isOverlay?: boolean }) {
    return (
        <Card className={cn("cursor-grab active:cursor-grabbing hover:shadow-md transition-all bg-card/50 backdrop-blur-md border-white/5", isOverlay ? "shadow-xl ring-2 ring-primary rotate-2 scale-105" : "")}>
            <CardContent className="p-4 space-y-2">
                <div className="flex justify-between items-start">
                    <span className={cn("px-2 py-1 rounded-full text-[10px] font-medium uppercase tracking-wider",
                        task.priority === 'High' ? 'bg-red-500/10 text-red-500' :
                            task.priority === 'Medium' ? 'bg-yellow-500/10 text-yellow-500' : 'bg-green-500/10 text-green-500')}>
                        {task.priority}
                    </span>
                    <Button variant="ghost" size="icon" className="h-6 w-6 -mr-2 -mt-2 text-muted-foreground"><MoreHorizontal className="h-4 w-4" /></Button>
                </div>
                <h4 className="font-medium text-sm leading-tight">{task.title}</h4>
                <p className="text-xs text-muted-foreground line-clamp-2">{task.description}</p>
            </CardContent>
        </Card>
    );
}
