"use client";
import Navbar from "@/components/navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectItem, SelectContent, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useBoard } from "@/lib/hooks/useBoards";
import { ColumnWithTasks } from "@/lib/supabase/models";
import { MoreHorizontal, Plus } from "lucide-react";
import { useParams } from "next/navigation";
import React, { useState } from "react";

// For Columns Board View 
function Column({ 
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
        return (
            <div className="w-full lg:flex-shrink-0 lg:w-80">
                <div className="bg-white rounded-lg shadow-sm border">
                    {/* Column Header */}
                    <div className="p-3 sm:p-4 border-b"> 
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2 min-w-0">
                                <h3 className="font-semibold text-gray-900 text-sm sm:text-base truncate">{column.title}</h3>
                                <Badge variant="secondary" className="text-xs flex-shrink-0">
                                    {column.tasks.length}
                                </Badge>
                            </div>
                            <Button variant="ghost" size="sm" className="flex-shrink-0"> 
                                <MoreHorizontal />
                            </Button>
                        </div>
                    </div>

                    {/* Column Content */}
                    <div className="p-2">
                        {children}
                    </div>
                </div>
            </div>
        )
    }

export default function BoardPage() {
    const { id } = useParams<{id: string}>();
    const { board, updateBoard, columns, createRealTask } = useBoard(id); 

    // Board Color Label & Edit 
    const [ isEditingTitle, setIsEditingTitle ] = useState(false);
    const [ newTitle, setNewTitle ] = useState("");
    const [ newColor, setNewColor ] = useState("");

    // Board Filtering Dialog 
    const [ isFilterOpen, setIsFilterOpen ] = useState(false);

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
        }
    }

    return (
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
        filterCount={2}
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
                    {/* Prioirty Filtering Section of Dialog */}
                    <div className="space-y-2">
                        <Label>Priority</Label>
                        {/* list of three options */}
                        <div className="flex flex-wrap gap-2">
                                {["low", "medium", "high"].map((prioirty, key) => (
                                    <Button key={key} variant={"outline"} size="sm">
                                        {prioirty.charAt(0).toUpperCase() + prioirty.slice(1)}
                                    </Button>
                                ))}
                        </div>
                    </div>
                    
                    {/* Assignee Section of Dialog */}
                    {/* <div className="space-y-2">
                        <Label>Priority</Label>
                        // list of three options 
                        <div className="flex flex-wrap gap-2">
                                {["low", "medium", "high"].map((prioirty, key) => (
                                    <Button key={key} variant={"outline"} size="sm">
                                        {prioirty.charAt(0).toUpperCase() + prioirty.slice(1)}
                                    </Button>
                                ))}
                        </div>
                    </div> */}

                    {/* Due Date Section of Dialog */}
                    <div>
                        <Label>Due Date</Label>
                        <Input type="date" />
                    </div>
                    
                    {/* Clearing + Applying Filters Buttons */}
                    <div className="flex justify-between pt-4">
                        <Button type="button" variant={"outline"}>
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
                                placeholder="Who should do thi?" 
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
                                        {["low", "medium", "high"].map((prioirty, key) => (
                                        <SelectItem key={key} value={prioirty}>
                                            {prioirty.charAt(0).toUpperCase() + prioirty.slice(1)}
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

            {/* Board Columns */}
            <div>
                {columns.map((column, key) => (
                    <Column 
                        key={key} 
                        column={column}
                        onCreateTask={() => {}} 
                        onEditColumn={() => {}}
                        >
                        <div>
                            {column.tasks.map((task, key) => (
                                <div>{task.title}</div>
                            ))}
                        </div>
                    </Column>
                ))}
            </div>
            
        </main>
    </div>

    );
}