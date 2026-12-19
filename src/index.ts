import type { Env } from "./types";
import { runOpportunityWorkflow } from "./workflow";
const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json","cache-control":"no-store"}});
const cors=(r:Response)=>{const h=new Headers(r.headers);h.set("access-control-allow-origin","'self'");h.set("x-content-type-options","nosniff");return new Response(r.body,{status:r.status,headers:h});};
export class ProjectCoordinator { state:DurableObjectState; constructor(state:DurableObjectState){this.state=state;} async fetch(){return new Response("Project coordinator ready");} }
export default {
 async fetch(request:Request,env:Env):Promise<Response>{
  const url=new URL(request.url);
  if(request.method==="OPTIONS") return new Response(null,{status:204,headers:{"access-control-allow-methods":"GET,POST,OPTIONS","access-control-allow-headers":"content-type"}});
  try{
   if(url.pathname==="/api/health") return cors(json({ok:true,service:"ventureforge-ai"}));
   if(url.pathname==="/api/opportunities"&&request.method==="GET"){
    const rows=await env.DB.prepare("SELECT * FROM opportunities ORDER BY created_at DESC LIMIT 100").all();return cors(json(rows.results));
   }
   if(url.pathname==="/api/opportunities"&&request.method==="POST"){
    const body:any=await request.json(); if(typeof body.name!=="string"||!body.name.trim())return cors(json({error:"name is required"},400));
    const id=crypto.randomUUID();
    await env.DB.prepare("INSERT INTO opportunities(id,name,thesis,status) VALUES(?,?,?,'discovered')").bind(id,body.name.trim(),String(body.thesis||"")).run();
    return cors(json({id,name:body.name.trim(),status:"discovered"},201));
   }
   const match=url.pathname.match(/^\/api\/opportunities\/([\w-]+)$/);
   if(match&&request.method==="GET"){
    const opportunity=await env.DB.prepare("SELECT * FROM opportunities WHERE id=?").bind(match[1]).first();
    if(!opportunity)return cors(json({error:"Not found"},404));
    const [runs,deliverables]=await Promise.all([
     env.DB.prepare("SELECT id,agent,status,error,started_at,finished_at FROM agent_runs WHERE opportunity_id=? ORDER BY started_at").bind(match[1]).all(),
     env.DB.prepare("SELECT id,kind,title,content,created_at FROM deliverables WHERE opportunity_id=? ORDER BY created_at").bind(match[1]).all()
    ]);return cors(json({opportunity,runs:runs.results,deliverables:deliverables.results}));
   }
   const run=url.pathname.match(/^\/api\/opportunities\/([\w-]+)\/run$/);
   if(run&&request.method==="POST"){
    const approval=await env.DB.prepare("INSERT INTO approvals(id,opportunity_id,action,reason,status) VALUES(?,?,? ,?,'pending')").bind(crypto.randomUUID(),run[1],"run_ai_workflow","User requested AI research and analysis workflow").run();
    return cors(json({status:"approval_required",message:"Workflow execution requires approval before AI-provider usage.",approvalId:approval.meta.last_row_id??null},202));
   }
   if(url.pathname==="/api/approvals"&&request.method==="GET"){
    const rows=await env.DB.prepare("SELECT * FROM approvals WHERE status='pending' ORDER BY created_at").all();return cors(json(rows.results));
   }
   return cors(await env.ASSETS.fetch(request));
  }catch(error){return cors(json({error:String(error)},500));}
 }
};