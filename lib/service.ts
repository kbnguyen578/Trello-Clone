
import { Board, Column, Task } from './supabase/models';
import { SupabaseClient } from '@supabase/supabase-js';

//  technically serverside code, but using client  
// const supabase = createClient();

// ever boardService, we pass as Supabase instance 
export const boardService = {
    async getBoard(supabase: SupabaseClient, boardId: string): Promise<Board> {
            const { data, error } = await supabase
            .from('boards')
            .select('*')
            .eq("id", boardId)
            .single();

            if (error) throw error;

            return data;
        }, 

    //  retrieve all the boards for a specific user 
    async getBoards(supabase: SupabaseClient, userId: string): Promise<Board[]> {
        // * means select all 
        const { data, error } = await supabase
        .from('boards')
        .select('*')
        .eq("user_id", userId)
        .order('created_at', { ascending: false });

        if (error) throw error;

        // empty array if no boards found
        return data || [];
    }, 

    async createBoard(
        supabase: SupabaseClient, 
        board: Omit<Board, "id" | "created_at" | "updated_at">): Promise<Board> {
        const { data, error } = await supabase
        .from('boards')
        .insert(board)
        .select()
        .single(); 

        if (error) throw error;

        // empty array if no boards found
        return data;
    }, 

    async updateBoard(
        supabase: SupabaseClient, 
        boardId: string,
        updates: Partial<Board>
    ): Promise<Board> {
        const { data, error } = await supabase
        .from('boards')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq("id", boardId)
        .select()
        .single(); 

        if (error) throw error;

        return data;
    }, 
}; 

export const columnService = {
    //  retrieve all the boards for a specific user 
    async getColumns(supabase: SupabaseClient, boardId: string): Promise<Column[]> {
        // * means select all 
        const { data, error } = await supabase
        .from('columns')
        .select('*')
        .eq("board_id", boardId)
        .order('sort_order', { ascending: true });

        if (error) throw error;

        // empty array if no boards found
        return data || [];
    }, 

    async createColumn(
        supabase: SupabaseClient, 
        column: Omit<Column, "id" | "created_at">
    ): Promise<Column> {
        const { data, error } = await supabase
        .from('columns')
        .insert(column)
        .select()
        .single(); 

        if (error) throw error;

        // empty array if no boards found
        return data;
    }, 

    async updateColumnTitle(
        supabase: SupabaseClient, 
        columnId: string,
        title: string, 
    ): Promise<Column> {
        const { data, error } = await supabase
        .from('columns')
        .update({ title })
        .eq("id", columnId)
        .select()
        .single(); 

        if (error) throw error;

        return data;
    }, 
};

export const taskService = {
    //  retrieve all the boards for a specific user 
    async getTasksByBoard(supabase: SupabaseClient, boardId: string): Promise<Task[]> {
        const { data, error } = await supabase
        .from('tasks')
        .select(
            // joining the tasks table with the columns table--idk what is happening here
            `
            *, 
            columns!inner(board_id)
            `
        )
        // filtering thru columns to find the board we want 
        .eq("columns.board_id", boardId)
        .order('sort_order', { ascending: true });

        if (error) throw error;

        return data || [];
    }, 

    async createTask(
        supabase: SupabaseClient, 
        task: Omit<Task, "id" | "created_at" | "updated_at">
    ): Promise<Task> {
        const { data, error } = await supabase
        .from('tasks')
        .insert(task)
        .select()
        .single(); 

        if (error) throw error;

        // empty array if no boards found
        return data;
    }, 

    async moveTask(supabase: SupabaseClient, taskId: string, newColumnId: string, newOrder: number) {
        const { data, error } = await supabase
            .from('tasks')
            .update({ 
                column_id: newColumnId,
                sort_order: newOrder, 
            })
            .eq("id", taskId); 

        if (error) throw error;
        return data;
    },
};

export const boardDataService = {
    // function that will get data for individual board + its related data (columns, cards, etc.)
    async getBoardWithColumns(supabase: SupabaseClient, boardId: string) {
        const [board, columns] = await Promise.all([
            boardService.getBoard(supabase, boardId),
            columnService.getColumns(supabase, boardId),
        ]);

        if(!board) throw new Error("Board not found");

        const tasks = await taskService.getTasksByBoard(supabase, boardId)

        // insert tasks into associated columns 
        const columnsWithTasks = columns.map((column) => ({
            ...column, 
            tasks: tasks.filter((task) => task.column_id === column.id)
        }))

        return { board, columnsWithTasks };
    }, 

    async createBoardWithDefaultColumns( 
        supabase: SupabaseClient, 
        boardData: {
            title: string, 
            description?: string, 
            color?: string, 
            userId: string
        }
    ) {
        
        const board = await boardService.createBoard(supabase,{
            title: boardData.title,
            description: boardData.description || null,
            color: boardData.color || "bg-blue-500",
            user_id: boardData.userId, 
        });

        const defaultColumns = [
            {title: "To Do", sort_order: 0},
            {title: "In Progress", sort_order: 1},
            {title: "Review", sort_order: 2},
            {title: "Done", sort_order: 3},
        ];

        await Promise.all(defaultColumns.map((column) => 
            columnService.createColumn(supabase, { 
                ...column, 
                board_id: board.id, 
                user_id: boardData.userId 
            })
        ));



        return board; 
    },
};


