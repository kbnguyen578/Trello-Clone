import { boardDataService, boardService } from "../service";
import { useUser } from "@clerk/shared/react/index";
import { useEffect, useState } from "react";
import { Board, Column } from "../supabase/models";
import { useSupabase } from "../supabase/supabaseProvider";


export function useBoards() {
    const { user } = useUser()
    // now when we call the service function (create board), we also pass the supbase instance 
    const { supabase } = useSupabase();
    const [boards, setBoards] = useState<Board[]>([]);
    const [ loading, setLoading ] = useState(true);
    const [ error, setError ] = useState<string | null>(null);
    
    // run immediately when component renders 
    useEffect(() => {
        if (user) {
            loadBoards();
        }
    }, [user, supabase]);

    async function loadBoards() {
        if (!user) return; 

        try {
            setLoading(true); 
            setError(null);
            const data = await boardService.getBoards(supabase!, user.id);
            setBoards(data); 
        } catch(err) {
            setError(err instanceof Error ? err.message : "Failed to load boards");
        } finally {
            setLoading(false); 
        }
    }

    async function createBoard(boardData: {
        title: string, 
        description?: string, 
        color?: string
    }) {
        // call service + return 
        // user auth + user_id 
        if(!user) throw new Error("User not authenticated")

        try{
            const newBoard = await boardDataService.createBoardWithDefaultColumns(
                // @ this stage, it is already loaded
                supabase!, 
                {
                ...boardData, 
                userId: user?.id
                }
            ); 
            setBoards((prev) => [newBoard, ...prev]); 
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to create board")
        }
     }

    return { boards, loading, error, createBoard }
}

// hook for individual boards 
export function useBoard(boardId: string) {
    const { supabase } = useSupabase();
    const [board, setBoard] = useState<Board | null>(null)
    // state for the column for individual boards 
    const [ columns, setColumns ] = useState<Column[]>([]);
    const [ loading, setLoading ] = useState(true)
    const [ error, setError ] = useState<string | null>(null)

    useEffect(() => {
        if (boardId) {
            loadBoard();
        }
    }, [boardId, supabase]);

    async function loadBoard() {
        if (!boardId) return; 

        try {
            setLoading(true); 
            setError(null);
            // board data service will return the board data + data related to multiple tables (columns, cards, etc.)
            const data = await boardDataService.getBoardWithColumns(supabase!, boardId);
            // will return board & data 
            setBoard(data.board); 
            setColumns(data.columns); 
        } catch(err) {
            setError(err instanceof Error ? err.message : "Failed to load boards");
        } finally {
            setLoading(false); 
        }
    }

    // function to update board title + color
    async function updateBoard(boardId: string, updates: Partial<Board>) {
        try {
            const updatedBoard = await boardService.updateBoard(
                supabase!, 
                boardId, 
                updates
            );
            setBoard(updatedBoard);
            return updateBoard; 
        } catch(err) {
            setError(err instanceof Error ? err.message : "Failed to update the board");
        }
    }

    return { board, columns, loading, error, updateBoard }
}