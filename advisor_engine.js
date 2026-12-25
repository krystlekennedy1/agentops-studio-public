/* AgentOps Studio v0.4 — deterministic, transparent decision support. */
(function(root,factory){
 const R=typeof module==="object"&&module.exports?require("./research_engine"):root.ResearchEngine;
 const api=factory(R);if(typeof module==="object"&&module.exports)module.exports=api;else root.AdvisorEngine=api;
})(globalThis,R=>{
 const defaults={minImprovement:15,minSla:70,maxRework:35,maxOutageSlowdown:10,minOutageSla:50,minStructuralAdvantage:10,stressDelay:120,stressFallback:40,stressQuality:2};
 const ranges={minImprovement:[0,100],minSla:[0,100],maxRework:[0,100],maxOutageSlowdown:[0,300],minOutageSla:[0,100],minStructuralAdvantage:[0,240],stressDelay:[0,240],stressFallback:[0,120],stressQuality:[1,2]};
 const checklist=[
 {id:"baseline",label:"Representative business baseline measured",action:"Measure actual cycle time, rework, SLA and queue delays on representative cases."},
 {id:"owner",label:"Accountable human owner and decision rights confirmed",action:"Assign an accountable business owner and confirm decision and escalation rights."},
 {id:"quality",label:"Quality evaluation and stop conditions defined",action:"Create an acceptance test, review rubric and quality stop conditions."},
 {id:"fallback",label:"Human fallback pathway tested",action:"Rehearse downtime, manual recovery and staffing coverage before a pilot."},
 {id:"governance",label:"Privacy, security and independent approval controls reviewed",action:"Obtain the appropriate privacy, security and governance approvals; keep Finance independent."}
 ];
 function readPolicy(raw={}){
  const p={};for(const [k,[lo,hi]] of Object.entries(ranges)){const v=raw[k]??defaults[k];if(typeof v!=="number"||!Number.isFinite(v)||v<lo||v>hi||(["stressDelay","stressFallback"].includes(k)&&!Number.isInteger(v)))throw Error("Invalid decision threshold: "+k);p[k]=v;}return p;
 }
 function fromExport(x){
  if(x?.version==="0.2")return R.fromExport(x);
  if(x?.version!=="0.3"||!Array.isArray(x.originalDesigns)||!x.settings)throw Error("Upload a completed AgentOps Studio 0.2 or 0.3 experiment JSON.");
  // Never trust imported result tables. Revalidate and recompute.
  return R.fromExport({version:"0.2",settings:x.settings,designs:{evaluatedDesigns:x.originalDesigns,source:x.source?.startsWith?.("Saved live-API")?"live-api":"illustrative-example",model:x.model}});
 }
 const pct=(n,d)=>d>0?100*n/d:null;
 function gate(id,label,value,threshold,direction,unit){const valid=Number.isFinite(value);return {id,label,value,threshold,direction,unit,pass:valid&&(direction==="min"?value>=threshold:value<=threshold)}}
 function evaluate(input,raw,readiness={}){
  if(!input||!Array.isArray(input.designs)||input.designs.length!==2)throw Error("Two evaluated designs required.");
  const p=readPolicy(raw);
  // Normal comparison uses input settings; stress overrides the approved configuration only.
  const s=R.settings(input.settings);
  const normal=R.compare(input.designs,s,["normal"])[0].models;
  const matched=R.compare(R.match(input.designs,0),s,["normal"])[0].models;
  const outage=R.compare(input.designs,{...s,outageDelay:p.stressDelay,fallbackHuman:p.stressFallback},["outage"])[0].models;
  const quality=R.compare(input.designs,{...s,quality:p.stressQuality},["normal"])[0].models;
  const checks=checklist.map(c=>({...c,confirmed:readiness[c.id]===true}));
  const candidates=[1,2].map(i=>{
   const improvement=pct(normal[0].cycle-normal[i].cycle,normal[0].cycle);
   const slowdown=pct(outage[i].cycle-outage[0].cycle,outage[0].cycle);
   const structural=matched[1].cycle-matched[2].cycle;
   const gates=[
    gate("speed","Normal cycle-time improvement vs traditional",improvement,p.minImprovement,"min","%"),
    gate("sla","Normal SLA attainment",normal[i].slaRate,p.minSla,"min","%"),
    gate("rework","Quality-stress cases requiring rework",quality[i].reworkRate,p.maxRework,"max","%"),
    gate("disruption","Disruption cycle-time slowdown vs traditional",slowdown,p.maxOutageSlowdown,"max","%"),
    gate("outageSla","Disruption SLA attainment",outage[i].slaRate,p.minOutageSla,"min","%")
   ];
   if(i===2)gates.push(gate("structure","Matched cycle advantage vs first design",structural,p.minStructuralAdvantage,"min","min"));
   return {id:normal[i].id,name:normal[i].name,index:i,gates,passes:gates.every(g=>g.pass),normal:normal[i],outage:outage[i],quality:quality[i],matched:matched[i]};
  });
  const passing=candidates.filter(c=>c.passes).sort((a,b)=>a.normal.cycle-b.normal.cycle||a.normal.cost-b.normal.cost||a.index-b.index);
  const chosen=passing[0]??null, readinessComplete=checks.every(c=>c.confirmed);
  const status=!chosen?"HOLD — no design clears the modeled gates":!readinessComplete?"PREPARE — a candidate clears modeled gates, readiness incomplete":"PILOT CANDIDATE — modeled gates and attested checklist cleared";
  const guidance={speed:"Validate task effort estimates and identify queue bottlenecks.",sla:"Measure actual SLA and tune the workflow before pilot.",rework:"Run quality evaluation; add review gates and correction capacity.",disruption:"Rehearse manual fallback and measure outage recovery.",outageSla:"Set realistic continuity objectives and test fallback throughput.",structure:"Measure cross-owner handoff latency; validate added value before redesign."};
  const failed=[...new Set((chosen?[chosen]:candidates).flatMap(c=>c.gates.filter(g=>!g.pass).map(g=>g.id)))];
  const nextActions=[...failed.map(id=>guidance[id]),...checks.filter(c=>!c.confirmed).map(c=>c.action)];
  if(!nextActions.length)nextActions.push("Obtain explicit sponsor approval for a bounded, human-reviewed pilot; define stop conditions and monitor against the measured baseline.");
  return {version:"0.4",status,chosen:chosen?.id??null,readinessComplete,checks,policy:p,settings:s,source:input.source||"Source unknown",model:input.model||null,designs:input.designs,candidates,baseline:{normal:normal[0],outage:outage[0],quality:quality[0]},matchedReference:input.designs[0].name,nextActions,pilotPlan:[
   {phase:"Weeks 1–2",title:"Baseline and controls",detail:"Measure representative cases; confirm decision rights, governance, evaluation and manual recovery."},
   {phase:"Weeks 3–4",title:"Bounded shadow pilot",detail:"Only after approval, test on approved work with human review and no autonomous external actions. Monitor cycle, SLA, rework and incidents."},
   {phase:"Weeks 5–6",title:"Review and decision",detail:"Compare measured outcomes against baseline and stop conditions; decide whether to revise, expand or stop."}
  ]};
 }
 function report(a){
  const f=v=>Number.isFinite(v)?v.toFixed(1):"Unavailable", safe=v=>String(v).replace(/[\r\n|<>]/g," ");
  const lines=["# AgentOps Studio | Executive decision brief","","> Synthetic research decision support — not observed business outcomes or deployment approval.","", "## Disposition",a.status,"", "Candidate: "+(a.candidates.find(c=>c.id===a.chosen)?safe(a.candidates.find(c=>c.id===a.chosen).name):"None"),"","Source (reported): "+safe(a.source)+(a.model?" · "+safe(a.model):""),"","Decision thresholds are illustrative/user-selected, not industry benchmarks. Candidate ranking uses lowest modeled normal cycle time among those passing all gates, then modeled direct cost. A passed checklist is user attestation, not verified readiness.","","## Decision evidence","","| Design | Gate | Observed model value | Required threshold | Result |","|---|---|---:|---:|---|"];
  for(const c of a.candidates)for(const g of c.gates)lines.push("| "+safe(c.name)+" | "+g.label+" | "+f(g.value)+" "+g.unit+" | "+(g.direction==="min"?"≥":"≤")+" "+f(g.threshold)+" "+g.unit+" | "+(g.pass?"Pass":"Not met")+" |");
  lines.push("","## Operating trade-offs","","| Model | Normal cycle (min) | Normal modeled cost/run | Normal SLA | Stress rework | Outage cycle (min) | Outage SLA |","|---|---:|---:|---:|---:|---:|---:|");
  for(const c of [{name:"Traditional",...a.baseline},...a.candidates])lines.push("| "+safe(c.name)+" | "+f(c.normal.cycle)+" | $"+c.normal.cost.toFixed(2)+" | "+f(c.normal.slaRate)+"% | "+f(c.quality.reworkRate)+"% | "+f(c.outage.cycle)+" | "+f(c.outage.slaRate)+"% |");
  lines.push("","## Readiness checklist (self-attested)",...a.checks.map(c=>"- ["+(c.confirmed?"x":" ")+"] "+c.label),"","## Next actions",...a.nextActions.map(t=>"- "+t),"","## Illustrative six-week validation plan","Only initiate a real pilot after appropriate approvals.",...a.pilotPlan.map(p=>"- **"+p.phase+" — "+p.title+":** "+p.detail),"","## Reproducibility","- Normal-demand settings: "+JSON.stringify(a.settings),"- Decision and stress thresholds: "+JSON.stringify(a.policy),"- Matched reference: "+safe(a.matchedReference),"- Same seed sequence, five tasks, eight abstract human slots, independent Finance gate.","","## Design assumptions","","| Design | Task | Human owner | Slots (shared by repeated owner) | Human min | AI min | Rework probability |","|---|---|---|---:|---:|---:|---:|");for(const d of a.designs)for(const s of d.stages)lines.push("| "+safe(d.name)+" | "+safe(s.task)+" | "+safe(s.owner)+" | "+s.staff+" | "+s.human_minutes+" | "+s.ai_minutes+" | "+f(s.rework_probability*100)+"% |");lines.push("","## Limitations","Simulation estimates are unvalidated. Stress scenarios are hypotheses, not probabilities. Costs are modeled direct usage, excluding fixed, implementation and governance cost. No real agents execute actions; no staffing or production authorization is provided. Rework is only a modeled quality proxy. Approval counts are model gate passages, not actual approval records. A real pilot requires measured data, formal review and stop conditions.");
  return lines.join("\n")+"\n";
 }
 return {defaults,checklist,readPolicy,fromExport,evaluate,report};
});
