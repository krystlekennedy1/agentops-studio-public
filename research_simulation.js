/* v0.3 research simulator: isolated extension of legacy simulator; no real business actions. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ResearchSimulation=api})(typeof globalThis!=='undefined'?globalThis:this,()=>{
const models=[
{id:"traditional",name:"Traditional",description:"Functional teams; specialized queues and human approvals.",stages:[
["Sales","Qualify",35,0,0.09,2],["Sales Ops","Scope",50,0,0.10,1],["Finance","Review terms",40,0,0.08,1],["Customer Success","Onboard",70,0,0.12,2],["Support","Resolve issue",45,0,0.10,2]]},
{id:"augmented",name:"AI-augmented",description:"Same functional ownership; AI assists research, drafting and triage.",stages:[
["Sales","Qualify",25,5,0.10,2],["Sales Ops","Scope",30,7,0.12,1],["Finance","Review terms",32,3,0.08,1],["Customer Success","Onboard",43,9,0.12,2],["Support","Resolve issue",28,6,0.11,2]]},
{id:"agentic",name:"Agent-native",description:"Outcome pod manages delivery; accountable human retains commercial and exception decisions.",stages:[
["Outcome pod","Qualify and scope",32,12,0.12,3],["Finance","Approve terms",28,4,0.08,1],["Outcome pod","Onboard and resolve",48,18,0.15,3]]}
];
const scenarios={normal:{name:"Normal demand",volume:24,spacing:20,exception:.15,delay:15},surge:{name:"Demand surge",volume:45,spacing:8,exception:.20,delay:15},outage:{name:"AI service disruption",volume:24,spacing:20,exception:.15,delay:60},complex:{name:"High-complexity customers",volume:30,spacing:15,exception:.45,delay:20}};
function random(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
function run(id, settings={}){
 const m=models.find(x=>x.id===id);if(!m)throw Error("Unknown model");
 return runModel(m,settings);
}
function runModel(m, settings={}){
 const id=m.id;
 const s=scenarios[settings.scenario||"normal"];if(!s)throw Error("Unknown scenario");
 const volume=Number(settings.volume??s.volume), rate=Number(settings.rate??65), aiCost=Number(settings.aiCost??.20), quality=Number(settings.quality??1), seed=Number(settings.seed??42), sla=Number(settings.sla??480);
 if(!Number.isInteger(volume)||volume<1||volume>200||![rate,aiCost,quality,seed,sla].every(Number.isFinite)||rate<0||aiCost<0||quality<.5||quality>2||sla<=0)throw Error("Invalid parameters");
 const queues={}, cases=[]; const rng=random(seed); 
 // Common case characteristics & stage uniforms across models, independent of execution order.
 for(let i=0;i<volume;i++){const complexity=.8+rng()*.6,exception=rng()<s.exception,draws=Array.from({length:5},()=>rng());cases.push({id:i+1,arrival:i*s.spacing,complexity,exception,draws,trace:[],human:0,ai:0,waiting:0,rework:0,finished:0,stage:0,handoffs:0,approvals:0})}
 // Event queue: next ready case first, FIFO on ties. Shared pools by owner.
 let events=cases.map(c=>({at:c.arrival,c}));
 while(events.length){
  events.sort((a,b)=>a.at-b.at||a.c.id-b.c.id);const {at,c}=events.shift();const j=c.stage;const [owner,task,base,ai,prob,staff]=m.stages[j];
  const pool=queues[owner]??(queues[owner]=Array(staff).fill(0));const slot=pool.indexOf(Math.min(...pool));
  const needsApproval=owner==="Finance";const disrupted=ai>0&&settings.scenario==="outage";const recovery=disrupted?(settings.outageDelay??s.delay):0;
  const isRework=c.draws[j]<Math.min(.95,prob*(ai>0?quality:1)+(c.exception?.13:0));
  const human=Math.round(base*c.complexity)+(isRework?Math.round(base*.45):0)+(needsApproval&&c.exception?25:0)+(disrupted?(settings.fallbackHuman??20):0);
  const aiMinutes=ai?Math.round(ai*c.complexity):0;
  // AI runs before the human service; outage delay includes fallback human effort.
  const ready=at+aiMinutes+recovery,start=Math.max(ready,pool[slot]),end=start+human;pool[slot]=end;
  c.human+=human;c.ai+=aiMinutes;c.waiting+=start-ready+recovery;c.rework+=isRework?1:0;c.approvals+=needsApproval?1:0;
  if(j&&m.stages[j-1][0]!==owner)c.handoffs++;
  c.trace.push({task,owner,ready:at,start,end,human,ai:aiMinutes,rework:isRework,approval:needsApproval,outage:!!recovery});
  c.stage++;if(c.stage<m.stages.length)events.push({at:end+(m.stages[c.stage][0]!==owner?(settings.handoffDelay??0):0),c});else c.finished=end;
 }
 const sum=(fn)=>cases.reduce((a,c)=>a+fn(c),0); const mean=fn=>sum(fn)/volume;
 const totalHuman=sum(c=>c.human),totalAI=sum(c=>c.ai),cycle=mean(c=>c.finished-c.arrival);
 return {model:id,volume,scenario:settings.scenario||"normal",seed,cycle, humanHours:totalHuman/60,aiHours:totalAI/60,
 cost:totalHuman/60*rate+totalAI*aiCost, waiting:mean(c=>c.waiting),handoffs:mean(c=>c.handoffs),reworkRate:100*mean(c=>c.rework>0?1:0),slaRate:100*mean(c=>c.finished-c.arrival<=sla?1:0),approvals:sum(c=>c.approvals),
 capacityPerOwner:Object.fromEntries(Object.entries(queues).map(([k,v])=>[k,v.length])),cases};
}
return {models,scenarios,run,runModel};
});
