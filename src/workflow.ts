import type { Env, AgentRole } from "./types";
import { runAgent } from "./agents";
const stages:AgentRole[]=["market_research","customer_problem","financial_analysis","business_strategy","red_team","product_architecture","prototype_plan","investment_committee"];
const id=()=>crypto.randomUUID();
export async function runOpportunityWorkflow(env:Env, opportunityId:string){
 const opp=await env.DB.prepare("SELECT * FROM opportunities WHERE id=?").bind(opportunityId).first();
 if(!opp) throw new Error("Opportunity not found");
 const prior:any[]=[];
 for(const role of stages){
  const runId=id();
  await env.DB.prepare("INSERT INTO agent_runs(id,opportunity_id,agent,status,input_json) VALUES(?,?,?,'running',?)").bind(runId,opportunityId,role,JSON.stringify({opportunity:opp,prior})).run();
  try{
   const output=await runAgent(env,role,{opportunity:opp,prior_outputs:prior});
   prior.push({agent:role,output});
   await env.DB.batch([
    env.DB.prepare("UPDATE agent_runs SET status='completed',output_json=?,finished_at=CURRENT_TIMESTAMP WHERE id=?").bind(JSON.stringify({markdown:output}),runId),
    env.DB.prepare("INSERT INTO deliverables(id,opportunity_id,kind,title,content) VALUES(?,?,?,?,?)").bind(id(),opportunityId,role,role.replaceAll("_"," "),output)
   ]);
  }catch(error){
   await env.DB.prepare("UPDATE agent_runs SET status='failed',error=?,finished_at=CURRENT_TIMESTAMP WHERE id=?").bind(String(error),runId).run();
   await env.DB.prepare("UPDATE opportunities SET status='needs_attention',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(opportunityId).run();
   throw error;
  }
 }
 await env.DB.prepare("UPDATE opportunities SET status='committee_review',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(opportunityId).run();
 return {opportunityId,completed:stages.length};
}