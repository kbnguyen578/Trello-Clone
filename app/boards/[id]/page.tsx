"use client";
import Navbar from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBoard } from "@/lib/hooks/useBoards";
import { useParams } from "next/navigation";
import { useState } from "react";

export default function BoardPage() {
    const { id } = useParams<{id: string}>();
    const { board, updateBoard } = useBoard(id); 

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
    </div>

    );
}