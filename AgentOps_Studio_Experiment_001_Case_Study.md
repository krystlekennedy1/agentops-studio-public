# AgentOps Studio | Experiment 001
## Does AI-enabled organizational redesign outperform AI assistance?

**Krystle Kennedy · December 25, 2026 · Research prototype v0.2.2**

> Design work around outcomes, not org charts. Test operating models before recommending organizational change.

### Executive summary

AgentOps Studio is a decision-support research prototype that uses an LLM to propose human–AI operating models and a separate, reproducible simulator to compare their operational trade-offs. This first live experiment suggests a customer acquisition pod is a promising candidate for further study, but not yet a case for restructuring: its apparent advantage largely disappears when task-level assumptions are matched. During modeled AI disruption, the traditional workflow is faster.

**These are simulated outcomes on fictional data, not measured performance, realized savings, staffing recommendations or a forecast.**

### The business problem

Adding AI to existing workflows can speed up individual tasks without addressing duplicated context, department queues, fragmented ownership, or unclear decision rights. The experiment asks whether changing the structure of work itself delivers additional value beyond AI assistance, while preserving human accountability.

The fictional organization is a 100-person B2B software business. Only a bounded five-stage customer lifecycle is modeled: qualify → scope → review terms → onboard → resolve issue. The model does not represent all 100 employees or the enterprise's financial performance.

### How the prototype works

1. Enter a synthetic company profile, strategic objective, bottlenecks, available AI capabilities and governance constraints.
2. Request two alternatives through the server-side OpenAI API. The model selects from prevalidated staffing layouts, proposes task-level effort and rework estimates, and describes decision rights, AI support, escalation conditions and pilot hypotheses.
3. Validate proposals in deterministic code: same five stages, eight distinct concurrent human worker slots per design, and an independent Finance approval gate with fixed assumptions. Reject invalid output.
4. Review and optionally edit assumptions before simulation. The original experiment used the accepted estimates unchanged.
5. Run seeded scenarios in a separate JavaScript discrete-event model; compare measures and export results as JSON.

The model used for this export was `gpt-5.4-mini-2026-03-17`; the export identifies its source as `live-api` and generation method as `constrained-layout-selection-v0.2.2`. The API generated design proposals, not executed business actions. AI task execution in the simulation is hypothetical.

An early unconstrained proposal violated staffing requirements. The revised architecture separates structural constraints from model discretion by offering prevalidated layouts and enforcing governance in code. This is a reliability improvement, not evidence that all future model outputs will pass validation.

### The three designs

| Dimension | Traditional baseline | Balanced functional teams | Customer acquisition pod |
|---|---|---|---|
| Ownership | Existing functional departments | Existing functional departments with AI support | Shared qualify/scope pod; separate Finance, Customer Success and Support |
| Concurrent human slots | 8 | 8 | 8 |
| Owner handoffs per case | 4 | 4 | 3 |
| Finance approval | Independent human | Independent human | Independent human |
| AI role | None | Research, drafting, summarization and triage | Same categories, with shared intake ownership |

**Task assumptions (human minutes / AI minutes / rework probability):**

| Stage | Traditional | Balanced functions | Acquisition pod |
|---|---:|---:|---:|
| Qualify | 35 / 0 / 9% | 20 / 10 / 15% | 15 / 10 / 10% |
| Scope | 50 / 0 / 10% | 15 / 10 / 10% | 15 / 10 / 10% |
| Review terms | 40 / 0 / 8% | 40 / 0 / 8% | 40 / 0 / 8% |
| Onboard | 70 / 0 / 12% | 25 / 15 / 12% | 20 / 10 / 10% |
| Resolve issue | 45 / 0 / 10% | 30 / 15 / 18% | 25 / 10 / 15% |

### Experimental protocol

- Four scenarios: normal demand (24 cases/run), surge (45), AI disruption (24), and high complexity (30).
- Ten repeated runs per scenario per design; common seeds 42–51 (120 runs, 3,690 modeled case completions).
- Labor: $65 per modeled human hour; AI usage: $0.20 per modeled AI minute, not an API billing quote.
- SLA threshold: 480 elapsed minutes. AI rework multiplier: 1.0.
- Identical seeded case characteristics across designs, including complexity, exception flags and stage-level random draws.
- Outage scenario adds 60 minutes of delay and 20 minutes of fallback human effort per AI-assisted stage.
- Costs reflect modeled consumed labor and AI usage, not fixed staffing costs, implementation, licensing, governance overhead or revenue.

### Results

Means across ten runs per cell. Cost and human effort are per run; case volumes differ across scenarios.

| Scenario | Design | Cycle (min) | Human effort (h) | Direct modeled cost | SLA met | Cases with rework |
|---|---|---:|---:|---:|---:|---:|
| Normal | Traditional | 727.9 | 112.6 | $7,316.83 | 23.8% | 42.1% |
| Normal | Balanced functions | 542.0 | 62.3 | $4,312.42 | 41.3% | 54.6% |
| Normal | Acquisition pod | 511.5 | 54.9 | $3,778.87 | 45.4% | 48.8% |
| Surge | Traditional | 1,403.5 | 213.2 | $13,859.30 | 9.1% | 43.3% |
| Surge | Balanced functions | 1,155.0 | 118.3 | $8,191.54 | 16.4% | 53.3% |
| Surge | Acquisition pod | 1,124.9 | 104.4 | $7,185.51 | 17.3% | 48.2% |
| Disruption | Traditional | 727.9 | 112.6 | $7,316.83 | 23.8% | 42.1% |
| Disruption | Balanced functions | 862.4 | 94.3 | $6,392.42 | 0.0% | 54.6% |
| Disruption | Acquisition pod | 832.2 | 86.9 | $5,858.87 | 2.5% | 48.8% |
| Complex | Traditional | 964.4 | 147.3 | $9,571.25 | 15.0% | 51.3% |
| Complex | Balanced functions | 845.8 | 83.1 | $5,734.85 | 23.3% | 61.3% |
| Complex | Acquisition pod | 814.3 | 73.6 | $5,050.86 | 26.3% | 55.7% |

All runs preserve the modeled capacity and one Finance approval step per case. Normal-demand cycle-time ranges across seeds: traditional 661.5–790.0 min; balanced functions 499.7–600.5 min; acquisition pod 470.6–568.0 min. These are observed simulation ranges, not confidence intervals.

### Interpretation

- Under normal demand, the acquisition pod is 29.7% faster than traditional, with 48.4% less modeled direct cost, 51.3% less human effort and 25% fewer owner handoffs.
- During disruption, the pod is 14.3% slower than traditional, despite lower modeled direct cost. Its SLA attainment falls to 2.5%, compared with 23.8% for traditional. Both AI-supported designs have more modeled rework than traditional in every scenario.
- Even the best normal-demand design meets the 480-minute SLA in fewer than half of cases. The model does not justify an immediate rollout.

### Follow-up: isolate organizational structure

An additional analysis independently reproduced the exported results exactly, then copied the balanced functional design's human minutes, AI minutes and rework probabilities into the acquisition pod. The pod retained its shared intake queue, three intake slots, distinct ownership and identical Finance gate. All other simulation settings and seeds stayed fixed.

| Scenario | Balanced functions (min) | Matched-assumption pod (min) | Pod difference |
|---|---:|---:|---:|
| Normal | 542.0 | 540.3 | −1.7 min |
| Surge | 1,155.0 | 1,158.1 | +3.1 min |
| Disruption | 862.4 | 861.8 | −0.6 min |
| Complex | 845.8 | 843.9 | −1.9 min |

Under this counterfactual, modeled direct cost and rework are identical for the two designs in all four scenarios. The normal-demand cycle advantage falls from about 30.5 minutes to 1.7 minutes, and the pod is slightly slower during surge. These results show that the initially stronger pod performance is sensitive to the hypothesized task estimates rather than establishing a causal benefit of pooling ownership.

This secondary analysis was performed after the original user-run experiment. It is not part of the original exported results.

### Governance and limitations

The application enforces structural constraints before accepting a design; human owners retain commercial decisions, exception handling and customer communications. The prototype does not execute external agent actions, use real client data, or validate accuracy of AI-generated business artifacts. Proposed escalation rules are descriptive, not a production enforcement mechanism for live work. Finance steps in the simulator are modeled approvals, not actual human approvals.

The numerical assumptions are elicited hypotheses, not empirical benchmarks. The simulator uses simplified queues and arrivals, a fixed task sequence, synthetic complexity and rework, no explicit handoff-time penalty, and unlimited modeled AI concurrency. Real-world dependency, staffing schedules, correlated failures, privacy, total cost and customer outcomes need separate validation. Equal modeled capacity does not establish causal equivalence. No inference should be made about headcount reduction.

### Next research agenda

1. Add a matched-assumptions experiment mode so leaders can separate AI productivity hypotheses from organizational structure effects.
2. Introduce explicit handoff and context-reconstruction delay, and compare pooling against specialization at different demand levels.
3. Stress-test fallback pathways and quality guardrails with different AI reliability and adoption assumptions.
4. Design a controlled, human-approved pilot with synthetic rehearsal followed by a measured, consented business trial. The model proposed six weeks; define a baseline, matched workload, success criteria and stop conditions before launch.
5. Publish a recruiter-facing offline demo, reproducibility instructions, validation tests, and a clear distinction between live generation and saved synthetic examples.

### Portfolio relevance

AgentOps Studio connects GTM operations experience with AI solution design, constraint-based LLM integration, human oversight, quantitative evaluation, resilience testing and evidence-based change management. Its goal is not to predict the ideal organization, but to help leaders determine which transformations are worth testing and under what conditions.

**Evidence:** AgentOps Studio experiment export, `agentops-architect-experiment.json` (December 25, 2026; export schema 0.2, generation method v0.2.2). Original results were replayed using the local simulator; matched-assumption results are a separate analytical rerun. The export contains fictional business data and no actual pilot results.
