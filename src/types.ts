export interface Env {
 DB: D1Database; ARTIFACTS: R2Bucket; AGENT_EVENTS: Queue;
 PROJECT_COORDINATOR: DurableObjectNamespace; ASSETS: Fetcher;
 AI_API_BASE: string; AI_API_KEY: string; AI_MODEL: string;
}
export type AgentRole = "market_research" | "customer_problem" | "financial_analysis" | "business_strategy" | "red_team" | "product_architecture" | "prototype_plan" | "investment_committee";
export interface Opportunity { id:string; name:string; thesis:string; status:string; score:number|null; created_at:string; updated_at:string; }
export interface AgentResult { summary:string; findings:string[]; assumptions:string[]; risks:string[]; recommendation?:string; }