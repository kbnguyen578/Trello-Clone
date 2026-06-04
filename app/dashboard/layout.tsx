import { PlanProvider } from "@/lib/contexts/planContexts";
import { auth } from "@clerk/nextjs/server"

// server component
export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {   
    const { has } = await auth(); 
    const hasProPlan = has({plan: "pro_user"}); 
    const hasEnterprisePlan = has({plan: "enterprise_user"}); 

    return (<PlanProvider
        hasProPlan={hasProPlan}
        hasEnterprisePlan={hasEnterprisePlan}
    >
        { children }
    </PlanProvider>); 
}