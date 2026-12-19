import type { Env, AgentRole } from "./types";
const instructions: Record<AgentRole,string> = {
 market_research:"Research the market category, customer segments, demand signals, competitors, substitutes, and market-sizing approach. Separate sourced facts from hypotheses.",
 customer_problem:"Define the target customer, painful job, current workaround, buying trigger, and evidence needed to validate willingness to pay.",
 financial_analysis:"Build transparent unit-economics assumptions, startup costs, operating costs, revenue scenarios, break-even logic, and sensitivity drivers. Never invent sourced figures.",
 business_strategy:"Recommend positioning, business model, channels, operations, defensibility, and a low-risk validation path.",
 red_team:"Challenge the thesis. Identify disconfirming evidence, execution traps, regulatory exposure, hidden costs, and reasons to reject.",
 product_architecture:"Specify a minimal product/service architecture, workflows, data model, integrations, security, and build sequence.",
 prototype_plan:"Define a testable proof of concept, user stories, acceptance criteria, and a bounded implementation plan.",
 investment_committee:"Synthesize prior work into go/hold/kill recommendation, confidence, unresolved assumptions, next gates, and capital-at-risk."
};
export async function runAgent(env:Env, role:AgentRole, context:unknown):Promise<string>{
 if(!env.AI_API_KEY) throw new Error("AI_API_KEY is not configured");
 const response=await fetch(env.AI_API_BASE.replace(/\/$/,"")+"/chat/completions",{
  method:"POST",headers:{"content-type":"application/json","authorization:"Bearer "+env.AI_API_KEY},
  body:JSON.stringify({model:env.AI_MODEL||"gpt-4.1-mini",temperature:0.2,messages:[
   {role:"system",content:"You are an evidence-disciplined venture studio analyst. Label facts, assumptions, and unknowns. Never fabricate sources, customer interviews, market statistics, or validation. Return concise structured Markdown.\n"+instructions[role]},
   {role:"user",content:JSON.stringify(context)}
  ]})
 });
 if(!response.ok) throw new Error("AI provider returned "+response.status+": "+(await response.text()).slice(0,500));
 const data:any=await response.json(); const content=data.choices?.[0]?.message?.content;
 if(typeof content!=="string"||!content.trim()) throw new Error("AI provider returned no content");
 return content;
}