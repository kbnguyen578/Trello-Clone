"use client";
import Navbar from "@/components/navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectItem, SelectContent, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useBoard } from "@/lib/hooks/useBoards";
import { ColumnWithTasks, Task } from "@/lib/supabase/models";
import { Calendar, MoreHorizontal, Plus, User } from "lucide-react";
import { useParams } from "next/navigation";
import React, { useState } from "react";
import { DndContext, DragEndEvent, DragOverEvent, DragOverlay, DragStartEvent, rectIntersection, useDroppable, useSensor, useSensors, PointerSensor } from "@dnd-kit/core"; 
import { SortableContext, useSortable, verticalListSortingStrategy }from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities"; 

// For Columns Board View 
function DroppableColumn({ 
    column, 
    children, 
    onCreateTask,
    onEditColumn 
    }: {
        column: ColumnWithTasks;
        children: React.ReactNode;
        onCreateTask: (taskData: any) => Promise<void>; 
        onEditColumn: (column: ColumnWithTasks) => void; 
    }) {
        // Hook for Drag and Dropping Cards over new columnns 
        const {setNodeRef, isOver} = useDroppable({ id: column.id });
        return (
            <div ref={setNodeRef} className={`w-full lg:flex-shrink-0 lg:w-80 ${isOver ? "bg-blue-50 rounded-lg" : ""}`}>
                <div className={`bg-white rounded-lg shadow-sm border ${isOver ? "ring-2 ring-blue-300" : ""}`}>
                    {/* Column Header */}
                    <div className="p-3 sm:p-4 border-b"> 
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2 min-w-0">
                                <h3 className="font-semibold text-gray-900 text-sm sm:text-base truncate">{column.title}</h3>
                                <Badge variant="secondary" className="text-xs flex-shrink-0">
                                    {column.tasks.length}
                                </Badge>
                            </div>
                            <Button variant="ghost" size="sm" className="flex-shrink-0" onClick={() =>onEditColumn(column)}> 
                                <MoreHorizontal />
                            </Button>
                        </div>
                    </div>

                    {/* Column Content */}
                    <div className="p-2">
                        {children}
                        <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="ghost" className="w-full mt-3 text-gray-500 hover:text-gray-700">
                            <Plus />
                            Add Task
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Create New Task</DialogTitle>
                            <p className="text-sm text-gray-600">
                                Add a task to the board
                            </p>
                        </DialogHeader>

                        <form className="space-y-4" onSubmit={onCreateTask}>
                            {/* Title Field */}
                            <div className="space-y-2"> 
                                <Label>Title *</Label>
                                <Input 
                                id="title" 
                                name="title" 
                                placeholder="Enter task title" 
                                />
                            </div>

                            {/* Description Field */}
                            <div className="space-y-2"> 
                                <Label>Description *</Label>
                                <Textarea 
                                id="description" 
                                name="description" 
                                placeholder="Enter task description" 
                                rows={3}
                                />
                            </div>

                            {/* Assignee Field */}
                            <div className="space-y-2"> 
                                <Label>Assignee *</Label>
                                <Input 
                                id="assignee" 
                                name="assignee" 
                                placeholder="Who should do this?" 
                                />
                            </div>

                            {/* Priority Field */}
                            <div className="space-y-2"> 
                                <Label>Priority *</Label>
                                <Select name="priority" defaultValue="medium">
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {["low", "medium", "high"].map((priority, key) => (
                                        <SelectItem key={key} value={priority}>
                                            {priority.charAt(0).toUpperCase() + priority.slice(1)}
                                        </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Due Date Field */}
                            <div className="space-y-2">
                                <Label>Due Date</Label>
                                <Input type="date" id="dueDate" name="dueDate"/>
                            </div>

                            {/* Submit Button */}
                            <div className="flex justify-end space-x-2 pt-4">
                                <Button type="submit">Create Task</Button>
                            </div>
                        </form>
                    </DialogContent>
                </Dialog>
                    </div>
                </div>
            </div>
        )
    }

function SortableTask({task} : {task: Task}) {
    // Hook to pass an ID 
    const {
        attributes, 
        listeners, 
        setNodeRef, 
        transform, 
        transition, 
        isDragging, 
    } = useSortable({id: task.id}); 

    const styles = {
        transform: CSS.Transform.toString(transform), 
        transition, 
        opacity: isDragging ? 0.5 : 1, 
    }

    function getPriorityColor(priority: "low" | "medium" | "high"): string {
        switch (priority) {
            case "high": 
                return "bg-red-500"
            case "medium":
                return "bg-yellow-500"
            case "low": 
                return "bg-green-500"
            default: 
                return "bg-yellow-500"
        }
    }

    return (<div ref={setNodeRef} style={styles} {...listeners} {...attributes}>
        <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-3 sm:p-4">
                <div className="space-y-2 sm:space-y-3">
                    {/* Task Header */}
                    <div className="flex items-start justify-between">
                        <h4 className="font-medium text-gray-900 text-sm leading-tight flex-1 min-w-0 pr-2">{task.title}</h4>
                    </div>

                    {/* Task Description */}
                    <p className="text-xs text-gray-600 line-clamp-2">{task.description || "No description."}</p>

                    {/* Meta Data for Task */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-1 sm:space-x-2 min-w-0">
                            {/* Assignee */}
                            {task.assignee && (
                                <div className="flex items-center space-x-1 text-xs text-gray-500">
                                    <User className="h-3 w-3"/>
                                    <span className="truncate">{task.assignee}</span>
                                </div>
                            )}
                            {/* Due Date */}
                            {task.due_date && (
                                <div className="flex items-center space-x-1 text-xs text-gray-500">
                                    <Calendar className="h-3 w-3"/>
                                    <span className="truncate">{task.due_date}</span>
                                </div>
                            )}
                        </div>
                            {/* Priority color label */}
                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${getPriorityColor(task.priority)}`}/>
                    </div>
                </div>
            </CardContent>
        </Card>
    </div>
    ); 
}

function TaskOverlay({task} : {task: Task}) {

    function getPriorityColor(priority: "low" | "medium" | "high"): string {
        switch (priority) {
            case "high": 
                return "bg-red-500"
            case "medium":
                return "bg-yellow-500"
            case "low": 
                return "bg-green-500"
            default: 
                return "bg-yellow-500"
        }
    }

    return (
        <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-3 sm:p-4">
                <div className="space-y-2 sm:space-y-3">
                    {/* Task Header */}
                    <div className="flex items-start justify-between">
                        <h4 className="font-medium text-gray-900 text-sm leading-tight flex-1 min-w-0 pr-2">{task.title}</h4>
                    </div>

                    {/* Task Description */}
                    <p className="text-xs text-gray-600 line-clamp-2">{task.description || "No description."}</p>

                    {/* Meta Data for Task */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-1 sm:space-x-2 min-w-0">
                            {/* Assignee */}
                            {task.assignee && (
                                <div className="flex items-center space-x-1 text-xs text-gray-500">
                                    <User className="h-3 w-3"/>
                                    <span className="truncate">{task.assignee}</span>
                                </div>
                            )}
                            {/* Due Date */}
                            {task.due_date && (
                                <div className="flex items-center space-x-1 text-xs text-gray-500">
                                    <Calendar className="h-3 w-3"/>
                                    <span className="truncate">{task.due_date}</span>
                                </div>
                            )}
                        </div>
                            {/* Priority color label */}
                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${getPriorityColor(task.priority)}`}/>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

export default function BoardPage() {
    const { id } = useParams<{id: string}>();
    const { board, updateBoard, columns, createRealTask, setColumns, moveTask, createColumn, updateColumn } = useBoard(id); 

    // Board Color Label & Edit 
    const [ isEditingTitle, setIsEditingTitle ] = useState(false);
    const [ newTitle, setNewTitle ] = useState("");
    const [ newColor, setNewColor ] = useState("");

    // Board Filtering Dialog 
    const [ isFilterOpen, setIsFilterOpen ] = useState(false);

    // Creating New Columns 
    const [ isCreatingColumn, setIsCreatingColumn ] = useState(false);
    const [ isEditingColumn, setIsEditingColumn ] = useState(false);
    const [ newColumnTitle, setNewColumnTitle ] = useState("");

    // Editing Columns 
    const [ editingColumnTitle, setEditingColumnTitle ] = useState("")
    const [ editingColumn, setEditingColumn ] = useState<ColumnWithTasks | null>(null); 

    // Active State for Drag n Drop Function so the dragging task is on top 
    const [activeTask, setActiveTask ] = useState<Task | null>(null);

    // Filter State
    const [ filters, setFilters ] = useState({
        priority: [] as string[], 
        assignee: [] as string[], 
        dueDate: null as string | null, 
    }); 


    // Sensors Hook 
    const sensors = useSensors(
        useSensor( PointerSensor, {
            activationConstraint: {
                distance: 8, 
            }, 
        }
    )); 

    // function for filtering (by priority)
    function handleFilteringChange(
            type: "priority" | "assignee" | "dueDate", 
            value: string | string[] | null
        ){
        setFilters((prev) => ({
            ...prev, 
            [type]: value, 
        })); 
    }

    // function for clearing the filter 
    function clearFilters () {
        setFilters({
            priority: [] as string[], 
            assignee: [] as string[], 
            dueDate: null as string | null, 
        });
    }

    // handle update board title + color
    async function handleUpdateBoard(e: React.FormEvent) {
        // doesnt refresh the page
        e.preventDefault();

        if(!newTitle.trim() || !board) return;
        
        try {
            await updateBoard( board.id, {
                    title: newTitle.trim(), 
                    color: newColor || board.color
                });
            // close dialog after update
            setIsEditingTitle(false);
        } catch (err) {}
    
    }

        // helper function(?) for the function below (i think...)
    async function createTask(taskData: {
        title: string, 
        description?: string, 
        assignee?: string, 
        dueDate?: string,
        priority:"low" | "medium" | "high",
        }){

        const targetColumn = columns[0]
        if(!targetColumn) {
            throw new Error("No column available to add task")
        }

        // call useBoard hook, calls real service
        await createRealTask(targetColumn.id, taskData); 
    }

    async function handleCreateTask(e: any) {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const taskData = {
            title: formData.get("title") as string, 
            description: (formData.get("description") as string) || undefined, 
            assignee: formData.get("assignee") as string, 
            dueDate: (formData.get("dueDate") as string) || undefined,
            priority:( formData.get("priority") as "low" | "medium" | "high") || "medium",
        };
        // checks if data is not empty
        if (taskData.title.trim()) {
            await createTask(taskData); 

            const trigger = document.querySelector('[data-state="open"') as HTMLElement; 
            if (trigger) trigger.click(); 
        }
    }

    // #----# DRAG n DROP FUNCTIONS #----#
    function handleDragStart(event: DragStartEvent) {
        const taskId = event.active.id as string; 
        const task = columns
            .flatMap((col) => col.tasks)
            .find((task) => task.id === taskId); 
        
        if (task) {
            setActiveTask(task); 
        }
    }

    function handleDragOver(event: DragOverEvent) {
        const {active, over} = event
        if(!over) return 

        const activeId = active.id as string; 
        const overId = over.id as string; 

        const sourceColumn = columns.find((col) => 
            col.tasks.some((task) => task.id === activeId)
        ); 
        
        const targetColumn = columns.find((col) => 
            col.tasks.some((task) => task.id === overId)
        );  

        if(!sourceColumn || !targetColumn) return; 

        if(sourceColumn.id === targetColumn.id){
            const activeIndex = sourceColumn.tasks.findIndex((task) => task.id === activeId);

            const overIndex = targetColumn.tasks.findIndex((task) => task.id === overId);

            if (activeIndex !== overIndex) {
                setColumns((prev: ColumnWithTasks[]) => {
                    const newColumns = [...prev];
                    const column = newColumns.find((col) => col.id === sourceColumn.id);
                    if (column) {
                        const tasks = [...column.tasks];
                        const [removed] = tasks.splice(activeIndex, 1);
                        tasks.splice(overIndex, 0, removed); 
                        column.tasks = tasks;
                    }
                    return newColumns; 
                });
            }
        }
    }

    // moving columns drag n drop 
    async function handleDragEnd(event: DragEndEvent) {
        const {active, over} = event
        if(!over) return 

        const taskId = active.id as string; 
        const overId = over.id as string; 

        const targetColumn = columns.find((col) => col.id === overId); 
        if (targetColumn) { //changing to a different column 
            const sourceColumn = columns.find((col) => 
                col.tasks.some((task) => task.id === taskId)
            ); 

            if(sourceColumn && sourceColumn.id !== targetColumn.id){
                await moveTask(taskId, targetColumn.id, targetColumn.tasks.length)
            }
        } else{ //same column, switches task orders 
            // Check if dropping on another task -> switch pos if yes 
            const sourceColumn = columns.find((col) => 
            col.tasks.some((task) => task.id === taskId)
            ); 
            
            const targetColumn = columns.find((col) => 
                col.tasks.some((task) => task.id === taskId)
            );

            if (sourceColumn && targetColumn ) {
                const oldIndex = sourceColumn.tasks.findIndex((task) => task.id === taskId);

                const newIndex = targetColumn.tasks.findIndex((task) => task.id === overId);

                if(oldIndex !== newIndex) {
                    await moveTask(taskId, targetColumn.id, newIndex);
                }
            }
        }
    }

    // creating a new column function 
    async function handleCreateColumn(e: React.FormEvent) {
        e.preventDefault()

        if(!newColumnTitle.trim()) return; 
        
        await createColumn(newColumnTitle.trim())

        setNewColumnTitle("");
        setIsCreatingColumn(false); // closes dialog when done 
    }

    // editing columns function 
    async function handleUpdateColumn(e: React.FormEvent) {
        e.preventDefault()

        if(!editingColumnTitle.trim() || !editingColumn) return; 
        
        await updateColumn(editingColumn.id, editingColumnTitle.trim())

        setEditingColumnTitle("");
        setIsEditingColumn(false);
        setEditingColumn(null); 
    }

    function handleEditColumn(column: ColumnWithTasks) {
        setIsEditingColumn(true); 
        setEditingColumn(column);
        setEditingColumnTitle(column.title);
    }

    const filteredColumns = columns.map((column) => ({
        ...column, 
        tasks: column.tasks.filter((task) => {
            // Filter by priority -- actual implementation 
            if (
                filters.priority.length > 0 && 
                !filters.priority.includes(task.priority)
            ) {
                return false; 
            }

            // Filter by Due Date -- actual implementation 
            if (filters.dueDate && task.due_date){
                const taskDate = new Date(task.due_date).toDateString()
                const filterDate = new Date(filters.dueDate).toDateString()

                if (taskDate !== filterDate){
                    return false;
                }
            }
    

            // shows everything by defult 
            return true; 
        }), 
    }));

    return (
    <>
    <div className="min-h-screen bg-gray-50">
        <Navbar 
        boardTitle={board?.title} 
        onEditBoard={() => { 
            // auto fill in current title + color when open dialog
            setNewTitle(board?.title ?? ""); 
            setNewColor(board?.color ?? "");
            setIsEditingTitle(true); 
        }}
        onFilterClick={() => setIsFilterOpen(true)}
        // getting filters > turn it into array > counting length of e/ filters  
        filterCount={
            Object.values(filters).reduce(
                (count, v) => 
                    count + (Array.isArray(v) ? v.length : v !== null ? 1 : 0), 
                0
            )
        }
        />

        {/* Board Color & Edit, Dialog = pop-up window-ish */}
        <Dialog open={isEditingTitle} onOpenChange={setIsEditingTitle}>
            <DialogContent className="w-[95vw] max-w-[425px] mx-auto">
                <DialogHeader>
                    <DialogTitle>Edit Board</DialogTitle>
                </DialogHeader>
                <form className="space-y-4" onSubmit={handleUpdateBoard}>
                    <div className="space-y-2">
                        <Label htmlFor="boardTitle">Board Title</Label>
                        <Input 
                            id="boardTitle" 
                            value={newTitle}
                            // pass on chage with event (e)
                            onChange={(e) => setNewTitle(e.target.value)}
                            placeholder="Enter board title..."
                            required
                        />
                    </div>

                    {/* place for us to see the colummns?? */}
                    <div className="space-y-2">
                        <Label htmlFor="boardColor">Board Color</Label>
                        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                            {/* make sure color selection is ALL TAILWIND colors */}
                            {[
                                "bg-red-300", 
                                "bg-red-500", 
                                "bg-orange-400", 
                                "bg-amber-100",
                                "bg-yellow-300", 
                                "bg-lime-400", 
                                "bg-lime-800", 
                                "bg-sky-200", 
                                "bg-sky-500", 
                                "bg-violet-300", 
                                "bg-pink-400", 
                                "bg-taupe-500"
                            ].map((color, key) => (
                                <button 
                                // prevents form submission when clicking on color button
                                type = "button" 
                                    key={color} 
                                    className={`w-8 h-8 rounded-full ${color} ${
                                        color === newColor 
                                        ? "ring-2 ring-offset-2 ring-gray-900" 
                                        : ""}`}
                                    onClick={() => setNewColor(color)}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="flex justify-end space-x-2">
                        <Button type="button" variant="outline" onClick={() => setIsEditingTitle(false)}>
                        Cancel
                        </Button>
                        <Button type="submit">Save Changes</Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>

        {/* filtering dialog */}
        <Dialog open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <DialogContent className="w-[95vw] max-w-[425px] mx-auto">
                <DialogHeader>
                    <DialogTitle>Filter Tasks</DialogTitle>
                    <p className="text-sm text-gray-600">
                        Filter tasks by priority, assignee, or due date
                    </p>
                </DialogHeader>
                
                <div className="space-y-4">
                    {/* priority Filtering Section of Dialog */}
                    <div className="space-y-2">
                        <Label>Priority</Label>
                        {/* list of three options */}
                        <div className="flex flex-wrap gap-2">
                                {["low", "medium", "high"].map((priority, key) => (
                                    <Button onClick={() => {
                                        const newPriorities = 
                                        filters.priority.includes(priority) ? filters.priority.filter((p) => p !== priority) : [...filters.priority, priority]; 
                                        
                                        handleFilteringChange("priority", newPriorities); 
                                    }}
                                    key={key} 
                                    // changing the button visual depending on priority selected or not 
                                    variant={filters.priority.includes(priority)
                                        ? "default"
                                        : "outline" 
                                    } size="sm">
                                        {priority.charAt(0).toUpperCase() + priority.slice(1)}
                                    </Button>
                                ))}
                        </div>
                    </div>
                    
                    {/* Assignee Section of Dialog --- Can further expand later */}
                    {/* <div className="space-y-2">
                        <Label>Priority</Label>
                        // list of three options 
                        <div className="flex flex-wrap gap-2">
                                {["low", "medium", "high"].map((priority, key) => (
                                    <Button key={key} variant={"outline"} size="sm">
                                        {priority.charAt(0).toUpperCase() + priority.slice(1)}
                                    </Button>
                                ))}
                        </div>
                    </div> */}

                    {/* Due Date Section of Dialog */}
                    <div className="space-y-2">
                        <Label>Due Date</Label>
                        <Input 
                            type="date" 
                            value={filters.dueDate || ""} 
                            onChange={(e) => handleFilteringChange("dueDate", e.target.value || null)
                            }
                        />
                    </div>
                    
                    {/* Clearing + Applying Filters Buttons */}
                    <div className="flex justify-between pt-4">
                        <Button type="button" variant={"outline"} onClick={clearFilters}>
                            Clear Filters
                        </Button>
                        <Button type="button" onClick={() => setIsFilterOpen(false)}>
                            Apply Filters
                        </Button>
                    </div>
                </div>

            </DialogContent>
        </Dialog>

        {/* Board Content */}
        <main className="container mx-auto px-2 sm:px-4 py-4 sm:py-6">
            {/* Board Stats */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-4 sm:space-y-0">
                <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                    <div className="text-sm text-gray-600">
                        <span className="font-medium">Total Tasks: </span>
                        {columns.reduce((sum, col) => sum + col.tasks.length, 0)}
                    </div>
                </div>
                
                {/* Add Tasks Dialog */}
                <Dialog>
                    <DialogTrigger asChild>
                        <Button className="w-full sm:w-auto">
                            <Plus />
                            Add Task
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Create New Task</DialogTitle>
                            <p className="text-sm text-gray-600">
                                Add a task to the board
                            </p>
                        </DialogHeader>

                        <form className="space-y-4" onSubmit={handleCreateTask}>
                            {/* Title Field */}
                            <div className="space-y-2"> 
                                <Label>Title *</Label>
                                <Input 
                                id="title" 
                                name="title" 
                                placeholder="Enter task title" 
                                />
                            </div>

                            {/* Description Field */}
                            <div className="space-y-2"> 
                                <Label>Description *</Label>
                                <Textarea 
                                id="description" 
                                name="description" 
                                placeholder="Enter task description" 
                                rows={3}
                                />
                            </div>

                            {/* Assignee Field */}
                            <div className="space-y-2"> 
                                <Label>Assignee *</Label>
                                <Input 
                                id="assignee" 
                                name="assignee" 
                                placeholder="Who should do this?" 
                                />
                            </div>

                            {/* Priority Field */}
                            <div className="space-y-2"> 
                                <Label>Priority *</Label>
                                <Select name="priority" defaultValue="medium">
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {["low", "medium", "high"].map((priority, key) => (
                                        <SelectItem key={key} value={priority}>
                                            {priority.charAt(0).toUpperCase() + priority.slice(1)}
                                        </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Due Date Field */}
                            <div className="space-y-2">
                                <Label>Due Date</Label>
                                <Input type="date" id="dueDate" name="dueDate"/>
                            </div>

                            {/* Submit Button */}
                            <div className="flex justify-end space-x-2 pt-4">
                                <Button type="submit">Create Task</Button>
                            </div>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Board Columns + DRAG AND DROP!!! */}
            
            <DndContext 
                sensors = {sensors} 
                collisionDetection={rectIntersection} //patttern detection when two things collide 
                onDragStart={handleDragStart}
                onDragOver={handleDragOver} 
                onDragEnd={handleDragEnd}
                > 
                <div
                    className="flex flex-col lg:flex-row lg:space-x-6 lg:overflow-x-auto lg:pb-6 lg:-mx-2 lg:[&::-webkit-scrollbar]:h-2
                    lg:[&::-webkit-scrollbar-track]:bg-gray-100
                    lg:[&::-webkit-scrollbar-thumb]:bg-gray-300 lg:[&::-webkit-scrollbar-thumb]:rounded-full
                    space-y-4 lg:space-y-0"
                >
                    {filteredColumns.map((column, key) => (
                        <DroppableColumn
                            key={key}
                            column={column}
                            onCreateTask={handleCreateTask}
                            onEditColumn={handleEditColumn}
                            >
                            <SortableContext items={column.tasks.map((task) => task.id)} 
                            strategy={verticalListSortingStrategy}
                            >
                                <div className="space-y-3">
                                    {column.tasks.map((task, key) => (
                                        <SortableTask task={task} key={key}/>
                                    ))}
                                </div>
                            </SortableContext>
                        </DroppableColumn>
                    ))}

                    {/* Adding a New Column Area */}
                    <div className="w-full lg:flex-shrink-0 lg:w-80">
                        <Button 
                            variant="outline" 
                            className="w-full h-full min-h-[200px] border-dashed border-2 text-gray-500 hoever:text-gray-700"
                            onClick={() => setIsCreatingColumn(true)}
                            >
                            <Plus />
                            Add another list
                        </Button>
                    </div>

                    <DragOverlay>
                        {activeTask ? <TaskOverlay task={activeTask} /> : null}
                    </DragOverlay>
                </div>
            </DndContext>
        </main>
    </div>

    {/* Column Creation */}
    <Dialog open={isCreatingColumn} onOpenChange={setIsFilterOpen}>
        <DialogContent className="w-[95vw] max-w-[425px] mx-auto">
            <DialogHeader>
                <DialogTitle>Create New Column</DialogTitle>
                <p className="text-sm text-gray-600">
                    Add a new colummn to organize your tasks
                </p>
            </DialogHeader>
            <form className="space-y-4" onSubmit={handleCreateColumn}>
                <div className="space-y-2">
                    <Label>Column Title</Label>
                    <Input 
                        id="columnTitle" 
                        value={newColumnTitle} 
                        onChange={(e) => setNewColumnTitle(e.target.value)}
                        placeholder="Enter column title..."
                        required
                    />
                </div>
                <div className="space-x-2 flex justify-end">
                    <Button 
                        type="button"
                        onClick={() => setIsCreatingColumn(false)}
                        variant="outline"   
                    >
                        Cancel
                    </Button>
                    <Button type="submit">Create Column</Button>
                </div>
            </form>
        </DialogContent>
    </Dialog>
    
    {/* Editing Columns Dialog */}
    <Dialog open={isEditingColumn} onOpenChange={setIsEditingColumn}>
        <DialogContent className="w-[95vw] max-w-[425px] mx-auto">
            <DialogHeader>
                <DialogTitle>Edit Column</DialogTitle>
                <p className="text-sm text-gray-600">
                    Update the title of your column
                </p>
            </DialogHeader>
            <form className="space-y-4" onSubmit={handleUpdateColumn}>
                <div className="space-y-2">
                    <Label>Column Title</Label>
                    <Input 
                        id="columnTitle" 
                        value={editingColumnTitle} 
                        onChange={(e) => setEditingColumnTitle(e.target.value)}
                        placeholder="Enter column title..."
                        required
                    />
                </div>
                <div className="space-x-2 flex justify-end">
                    <Button 
                        type="button"
                        onClick={() =>  {
                            setIsEditingColumn(false);
                            setEditingColumnTitle("");
                            setEditingColumn(null);
                        }}
                        variant="outline"   
                    >
                        Cancel
                    </Button>
                    <Button type="submit">Edit Column</Button>
                </div>
            </form>
        </DialogContent>
    </Dialog>
    </>
    );
}