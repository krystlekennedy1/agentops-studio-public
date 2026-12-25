"use strict";
const R=ResearchEngine,$=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=v=>Number(v).toLocaleString(undefined,{minimumFractionDigits:1,maximumFractionDigits:1});
const money=v=>Number(v).toLocaleString(undefined,{style:"currency",currency:"USD"});
const diff=v=>(v>0?"+":"")+fmt(v)+" min";
const fields=["handoffDelay","outageDelay","fallbackHuman","replications","seed","sla","quality"];
const colors=["#89928a","#7198b0","#287959"];
let experiment,record=null,loadGeneration=0;
function map(d){return '<article class="panel map-panel"><h3>'+esc(d.name)+'</h3>'+d.stages.map((s,i)=>{
 const shared=(d.stages[i-1]?.owner===s.owner||d.stages[i+1]?.owner===s.owner);
 return (i?'<div class="stage-link" aria-hidden="true">'+(d.stages[i-1].owner===s.owner?'│':'↓')+'</div>':'')+'<div class="flow-stage '+(s.owner==="Finance"?"finance":shared?"shared":"")+'"><h4>'+esc(s.task)+' · '+esc(s.owner)+'</h4><small>'+s.staff+(shared?' shared':'')+' human slot'+(s.staff!==1?'s':'')+' · '+s.human_minutes+' human min · '+s.ai_minutes+' AI min</small><details class="role-detail"><summary>Decision rights and escalation</summary><p><strong>Human:</strong> '+esc(s.human_decision)+'</p><p><strong>AI:</strong> '+esc(s.agent_role)+'</p><p><strong>Escalation:</strong> '+esc(s.escalation)+'</p></details></div>';
 }).join("")+'</article>'}
function load(x,isFixture=false){
 const e=R.fromExport(x); experiment=e;record=null;
 $("source-label").textContent=(isFixture?"Experiment 001 · saved live generation":e.source)+(e.model?" · "+e.model:"");
 $("maps").innerHTML=e.designs.map(map).join("");
 $("reference").innerHTML=e.designs.map((d,i)=>'<option value="'+i+'">'+esc(d.name)+'</option>').join("");
 for(const k of fields)$(k).value=e.settings[k];
 $("cost-note").textContent="Retained assumptions: "+money(e.settings.rate)+" per human hour · "+money(e.settings.aiCost)+" per modeled AI minute (not API billing).";
 $("results").hidden=true;$("run-status").textContent="Ready to compare. No API request needed.";$("import-error").textContent="";
}
function table(head,rows){return '<table><thead><tr>'+head.map(h=>'<th scope="col">'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((v,i)=>i===0?'<th scope="row">'+esc(v)+'</th>':'<td>'+esc(v)+'</td>').join("")+'</tr>').join("")+'</tbody></table>'}
function render(a){
 const original=a.original[0].models, matched=a.matched[0].models, v=original[2].cycle-original[1].cycle,w=matched[2].cycle-matched[1].cycle;
 $("insights").innerHTML='<div class="panel insight"><h3>Normal demand · as entered</h3><strong class="metric">'+diff(v)+'</strong><p>Difference in average cycle time, second versus first AI-supported design.</p></div><div class="panel insight"><h3>Normal demand · matched</h3><strong class="metric">'+diff(w)+'</strong><p>Same effort and rework assumptions. Remaining difference reflects modeled structure and handoff effects.</p></div>';
 $("comparison").innerHTML=table(["Scenario","As-entered difference","Matched difference","Matched first design","Matched second design"],a.original.map((s,i)=>{const m=a.matched[i].models;return [s.name,diff(s.models[2].cycle-s.models[1].cycle),diff(m[2].cycle-m[1].cycle),fmt(m[1].cycle)+" min",fmt(m[2].cycle)+" min"]}));
 const maximum=Math.max(...a.sweep.flatMap(s=>s.models.map(m=>m.cycle)),1);
 $("sweep").innerHTML='<div class="chart-layout"><div class="chart-key">'+a.sweep[0].models.map((m,i)=>'<span><span class="key-dot" style="background:'+colors[i]+'"></span>'+esc(m.name)+'</span>').join("")+'</div>'+a.sweep.map(s=>'<div class="chart-group"><strong>'+s.delay+' min outage delay</strong>'+s.models.map((m,i)=>'<div class="chart-row"><span>'+["Baseline","First","Second"][i]+'</span><div class="chart-track"><div class="chart-fill" style="width:'+Math.min(100,100*m.cycle/maximum)+'%;background:'+colors[i]+'"></div></div><span>'+fmt(m.cycle)+'</span></div>').join("")+'</div>').join("")+'</div>';
 const bad=a.sweep.filter(s=>s.models.slice(1).every(m=>m.cycle>s.models[0].cycle));
 $("resilience-note").textContent=bad.length?"Both AI-supported designs are slower than traditional at the following tested outage delays: "+bad.map(s=>s.delay).join(", ")+" minutes. This is a tested grid, not a precise threshold.":"Neither the tested delay grid nor this model establishes a universal disruption threshold.";
 $("tradeoffs").innerHTML=a.matched.map(s=>'<div class="scenario-block"><h3>'+esc(s.name)+'</h3><div class="table-wrap">'+table(["Measure",...s.models.map(m=>m.name)],[["Mean cycle",...s.models.map(m=>fmt(m.cycle)+" min")],["Human effort",...s.models.map(m=>fmt(m.humanHours)+" h")],["Modeled direct cost",...s.models.map(m=>money(m.cost))],["SLA attainment",...s.models.map(m=>fmt(m.slaRate)+"%")],["Cases with rework",...s.models.map(m=>fmt(m.reworkRate)+"%")],["Owner handoffs",...s.models.map(m=>fmt(m.handoffs))],["Finance gates per run",...s.models.map(m=>fmt(m.approvals))],["Human slots",...s.models.map(m=>m.staff)]])+'</div></div>').join("");
 $("results").hidden=false;
}
$("controls").addEventListener("submit",e=>{
 e.preventDefault();record=null;$("results").hidden=true;try{const s={...experiment.settings};for(const k of fields){const el=$(k);if(!el.checkValidity()||el.value==="")throw Error("Check "+k);s[k]=Number(el.value)}
 const ref=Number($("reference").value);const a=R.analyze(experiment.designs,s,ref);render(a);record={version:"0.3",disclaimer:"Synthetic sensitivity analysis; no actual business outcomes",source:experiment.source,model:experiment.model,originalDesigns:experiment.designs,...a};
 $("run-status").textContent="Comparison complete. "+a.settings.replications+" repetitions per scenario and design; no API request made.";$("results").scrollIntoView({block:"start",behavior:"smooth"});
 }catch(err){$("run-status").textContent=err.message;}
});
$("controls").addEventListener("input",()=>{if(record){record=null;$("results").hidden=true;$("run-status").textContent="Controls changed. Run again to see updated results."}});
$("restore").addEventListener("click",()=>{loadGeneration++;$("import").value="";load(ResearchFixture,true)});
$("import").addEventListener("change",async()=>{const generation=++loadGeneration;const file=$("import").files[0];if(!file)return;try{if(file.size>2_000_000)throw Error("Experiment file must be below 2 MB.");const parsed=JSON.parse(await file.text());if(generation!==loadGeneration)return;load(parsed)}catch(err){if(generation===loadGeneration)$("import-error").textContent=err.message+" Previous experiment unchanged."}});
$("export").addEventListener("click",()=>{if(!record)return;const url=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="agentops-research-v03.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),500)});
load(ResearchFixture,true);
