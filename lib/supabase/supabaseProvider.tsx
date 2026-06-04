// client side component soooo 
"use client"; 

import { createContext, useContext, useEffect, useState } from "react"; 
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { useSession } from "@clerk/nextjs";

type SupabaseContext = {
    supabase: SupabaseClient | null; 
    isLoaded: boolean; 
}
const Context = createContext<SupabaseContext>({ 
    supabase: null, 
    isLoaded: false 
});


export default function SupabaseProvider({ 
    children 
}: {
     children: React.ReactNode 
    }) {
        const { session, isLoaded: isClerkLoaded } = useSession();
        // state 
        const [ supabase, setSupabase ] = useState<SupabaseClient | null>(null);
        const [ isSupabaseReady, setIsSupaBaseReady ] = useState<boolean>(false);

        useEffect(() => {
            console.log("Effect ran:", { isClerkLoaded, session });

            if (!isClerkLoaded) return;

            if (!session) {
                setSupabase(null);
                setIsSupaBaseReady(true);
                return;
            }

            const client = createClient(
                process.env.NEXT_PUBLIC_SUPABASE_URL!,
                process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
                {
                    accessToken: async () => session?.getToken() ?? null,
                }
            ); 

            setSupabase(client);
            setIsSupaBaseReady(true);

        }, [session, isClerkLoaded]);

        console.log("RENDER:", { isClerkLoaded, isSupabaseReady, session: !!session });
    return (
        // <Context.Provider value={{ supabase, isLoaded: isSupaBaseReady}}> 
        //     {!isSupaBaseReady ? <div> Loading...</div> : children }
        // </Context.Provider>
        <Context.Provider value={{ supabase, isLoaded: isSupabaseReady }}> 
            {!isClerkLoaded 
                ? <div>Waiting for Clerk...</div>
                : !isSupabaseReady 
                    ? <div>Waiting for Supabase...</div>
                    : children
            }
        </Context.Provider>
    );
}

// hook again 
export const useSupabase = () => {
    const context = useContext(Context);
    if (context === undefined) {
        throw new Error("useSupabase needs to be inside the provider");
    }
    return context;
}

// now go pass and wrap it around in layout, wrap around children 