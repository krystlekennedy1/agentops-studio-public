"use strict";
const A=AdvisorEngine,$=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=v=>Number.isFinite(v)?v.toLocaleString(undefined,{minimumFractionDigits:1,maximumFractionDigits:1}):"Unavailable";
const cash=v=>v.toLocaleString(undefined,{style:"currency",currency:"USD"});
let experiment,record=null,loadGeneration=0;
function clear(msg){record=null;$("results").hidden=true;$("empty").hidden=false;$("status").textContent=msg;}
function reset(){for(const [k,v] of Object.entries(A.defaults))$(k).value=v;for(const c of A.checklist)$("check-"+c.id).checked=false;clear("Ready to evaluate.")}
function load(x,fixture=false){const e=A.fromExport(x);experiment=e;$("source").textContent=(fixture?"Experiment 001 · saved live generation":e.source)+(e.model?" · "+e.model:"");$("import-error").textContent="";reset();}
function table(head,rows){return '<table><thead><tr>'+head.map(h=>'<th scope="col">'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((v,i)=>i===0?'<th scope="row">'+esc(v)+'</th>':'<td>'+esc(v)+'</td>').join("")+'</tr>').join("")+'</tbody></table>'}
function render(a){
 const chosen=a.candidates.find(c=>c.id===a.chosen);
 $("verdict").className="panel verdict"+(chosen&&a.readinessComplete?" good":"");
 $("verdict").innerHTML='<span class="disposition">Conditional research recommendation</span><h2>'+esc(a.status)+'</h2><p><strong>Candidate:</strong> '+esc(chosen?chosen.name:"None")+'</p><p>'+esc(chosen?"Selected among designs clearing all modeled gates; further human assessment is required.":"Keep the current process as the comparison baseline and address unmet gates before considering a pilot.")+'</p><p class="note">'+a.checks.filter(c=>c.confirmed).length+' of '+a.checks.length+' prerequisites self-attested. No real deployment authorized.</p>';
 $("assumptions").textContent="Seed "+a.settings.seed+" · "+a.settings.replications+" repetitions · SLA "+a.settings.sla+" min · normal quality multiplier "+a.settings.quality+" · outage stress "+a.policy.stressDelay+" min and "+a.policy.stressFallback+" min fallback · quality stress multiplier "+a.policy.stressQuality+".";
 $("metrics").innerHTML=table(["Model","Normal cycle","Modeled cost/run","Normal SLA","Stress rework","Outage cycle","Outage SLA"],[{name:"Traditional",...a.baseline},...a.candidates].map(c=>[c.name,num(c.normal.cycle)+" min",cash(c.normal.cost),num(c.normal.slaRate)+"%",num(c.quality.reworkRate)+"%",num(c.outage.cycle)+" min",num(c.outage.slaRate)+"%"]));
 $("gates").innerHTML=a.candidates.map(c=>'<div class="gate-block"><h3>'+esc(c.name)+'</h3><div class="table-wrap"><table><thead><tr><th scope="col">Gate</th><th scope="col">Modeled</th><th scope="col">Required</th><th scope="col">Status</th></tr></thead><tbody>'+c.gates.map(g=>'<tr><th scope="row">'+esc(g.label)+'</th><td>'+num(g.value)+' '+g.unit+'</td><td>'+(g.direction==="min"?"≥":"≤")+' '+num(g.threshold)+' '+g.unit+'</td><td><span class="flag '+(g.pass?"pass":"fail")+'">'+(g.pass?"Pass":"Not met")+'</span></td></tr>').join("")+'</tbody></table></div></div>').join("");
 $("actions").innerHTML=a.nextActions.map(x=>'<li>'+esc(x)+'</li>').join("");
 $("plan").innerHTML=a.pilotPlan.map(p=>'<div class="plan-step"><strong>'+esc(p.phase)+'</strong><div><b>'+esc(p.title)+'</b><p>'+esc(p.detail)+'</p></div></div>').join("");
 $("empty").hidden=true;$("results").hidden=false;
}
$("readiness").innerHTML=A.checklist.map(c=>'<label class="check-row"><input id="check-'+c.id+'" type="checkbox">'+esc(c.label)+'</label>').join("");
$("policy").addEventListener("submit",e=>{e.preventDefault();clear("Evaluating…");try{const p={},r={};for(const k of Object.keys(A.defaults)){const el=$(k);if(!el.checkValidity()||el.value==="")throw Error("Check "+k);p[k]=Number(el.value)}for(const c of A.checklist)r[c.id]=$("check-"+c.id).checked;const a=A.evaluate(experiment,p,r);render(a);record=a;$("status").textContent="Evaluation complete. No API request made.";$("verdict").scrollIntoView({block:"start",behavior:"smooth"});}catch(err){clear(err.message)}});
$("policy").addEventListener("input",()=>{if(record)clear("Inputs changed. Evaluate again for updated results.")});
$("reset-policy").addEventListener("click",reset);
$("restore").addEventListener("click",()=>{loadGeneration++;$("import").value="";load(ResearchFixture,true)});
$("import").addEventListener("change",async()=>{const g=++loadGeneration,file=$("import").files[0];if(!file)return;try{if(file.size>2_000_000)throw Error("File must be below 2 MB.");const x=JSON.parse(await file.text());if(g!==loadGeneration)return;load(x)}catch(e){if(g===loadGeneration)$("import-error").textContent=e.message+" Previous evidence unchanged."}});
function download(text,name,type){const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),500)}
$("export").addEventListener("click",()=>{if(record)download(A.report(record),"agentops-executive-brief.md","text/markdown")});
$("export-json").addEventListener("click",()=>{if(record)download(JSON.stringify(record,null,2),"agentops-decision-v04.json","application/json")});
load(ResearchFixture,true);
