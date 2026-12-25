/* Research Lab v0.3 — deterministic sensitivity analysis. */
(function(root,factory){
  const api=factory(typeof module==="object"&&module.exports?require("./research_simulation"):root.ResearchSimulation,typeof module==="object"&&module.exports?require("./architect_engine"):root.ArchitectEngine);
  if(typeof module==="object"&&module.exports)module.exports=api;else root.ResearchEngine=api;
})(globalThis,(S,E)=>{
  const taskKeys=["human_minutes","ai_minutes","rework_probability"];
  const bounds={rate:[0,1000],aiCost:[0,100],sla:[1,100000],seed:[0,4294967295],replications:[1,50],quality:[.5,2],handoffDelay:[0,120],outageDelay:[0,240],fallbackHuman:[0,120]};
  const defaults={rate:65,aiCost:.2,sla:480,seed:42,replications:10,quality:1,handoffDelay:0,outageDelay:60,fallbackHuman:20};
  function settings(raw={}){
    const o={};for(const [k,[lo,hi]] of Object.entries(bounds)){
      const v=raw[k]??defaults[k];if(typeof v!=="number"||!Number.isFinite(v)||v<lo||v>hi||(["seed","replications","handoffDelay","outageDelay","fallbackHuman"].includes(k)&&!Number.isInteger(v)))throw Error("Invalid setting: "+k);o[k]=v;
    }return o;
  }
  function copyDesign(d){
    E.validate(d);
    const field=(s,k,max)=>{if(typeof s[k]!=="string"||!s[k].trim()||s[k].length>max)throw Error("Invalid design field: "+k);return s[k]};
    return {name:field(d,"name",120),stages:d.stages.map(s=>({task:s.task,owner:s.owner,staff:s.staff,human_minutes:s.human_minutes,ai_minutes:s.ai_minutes,rework_probability:s.rework_probability,human_decision:field(s,"human_decision",1500),agent_role:field(s,"agent_role",1500),escalation:field(s,"escalation",1500)}))};
  }
  function fromExport(x){
    if(x?.version!=="0.2"||!x.designs||!Array.isArray(x.designs.evaluatedDesigns)||x.designs.evaluatedDesigns.length!==2)throw Error("Use a completed AgentOps Studio v0.2 experiment export with two evaluated designs.");
    const designs=x.designs.evaluatedDesigns.map(copyDesign);
    if(!x.settings||Object.keys(defaults).slice(0,6).some(k=>!(k in x.settings)))throw Error("The experiment is missing its settings.");
    return {designs,settings:settings(x.settings),source:x.designs.source==="live-api"?"Saved live-API proposals (source reported in export)":"Saved illustrative proposals",model:typeof x.designs.model==="string"?x.designs.model.slice(0,120):null};
  }
  function match(designs,reference){
    if(![0,1].includes(reference)||designs.length!==2)throw Error("Select a reference design.");
    const ds=designs.map(copyDesign);ds[1-reference].stages.forEach((s,i)=>taskKeys.forEach(k=>{s[k]=ds[reference].stages[i][k]}));return ds.map(copyDesign);
  }
  function compare(designs,raw,scenarios=Object.keys(S.scenarios)){
    if(!Array.isArray(designs)||designs.length!==2)throw Error("Two designs needed");
    const o=settings(raw);const ms=[S.models[0],...designs.map(copyDesign).map((d,i)=>({id:"design-"+i,name:d.name,stages:d.stages.map(s=>[s.owner,s.task,s.human_minutes,s.ai_minutes,s.rework_probability,s.staff])}))];
    return scenarios.map(scenario=>({scenario,name:S.scenarios[scenario].name,models:ms.map(m=>{
      const rs=Array.from({length:o.replications},(_,i)=>S.runModel(m,{...o,scenario,seed:(o.seed+i)>>>0}));
      const avg=k=>rs.reduce((a,r)=>a+r[k],0)/rs.length;
      return {id:m.id,name:m.name,cycle:avg("cycle"),min:Math.min(...rs.map(r=>r.cycle)),max:Math.max(...rs.map(r=>r.cycle)),humanHours:avg("humanHours"),cost:avg("cost"),slaRate:avg("slaRate"),reworkRate:avg("reworkRate"),handoffs:avg("handoffs"),approvals:avg("approvals"),staff:Object.values(rs[0].capacityPerOwner).reduce((a,b)=>a+b,0)};
    })}));
  }
  function analyze(designs,raw,reference=0){
    const o=settings(raw),matchedDesigns=match(designs,reference);
    const original=compare(designs,o),matched=compare(matchedDesigns,o);
    const delays=[...new Set([0,30,60,120,180,o.outageDelay])].sort((a,b)=>a-b);
    const sweep=delays.map(delay=>({delay,models:compare(matchedDesigns,{...o,outageDelay:delay},["outage"])[0].models}));
    return {settings:o,reference,original,matched,matchedDesigns,sweep};
  }
  return {settings,defaults,fromExport,match,compare,analyze};
});
