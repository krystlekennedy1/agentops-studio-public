# AgentOps Studio | Experiment 002
## When does organizational redesign create value — and when does AI dependence become a liability?

**Krystle Kennedy · December 25, 2026 · Research prototype v0.3**

### Executive conclusion

The second AgentOps Studio research experiment explores a distinction that matters to transformation leaders: AI-assisted task productivity is not the same thing as organizational redesign, and neither guarantees operational resilience.

In a fictional B2B customer lifecycle simulation, the modeled cycle-time advantage of a shared acquisition pod nearly disappears when AI-assisted task estimates are equalized. Adding an explicit 15-minute cross-owner handoff penalty increases that advantage. Under severe AI disruption, both AI-enabled designs are slower than a traditional baseline. Higher modeled rework probabilities materially increase the share of cases needing correction even when average cycle times remain comparatively low.

**All outcomes are synthetic. The experiment does not establish real-world ROI, staffing requirements, causal benefits, or an optimal organization.**

### Method

Experiment 002 reuses two previously validated live-API proposals from Experiment 001: Balanced functional teams and Customer acquisition pod. The research lab imports sanitized, saved design assumptions; no new model calls or actual business actions are made. The traditional baseline uses no AI.

Each model covers five consecutive tasks (qualification, scoping, independent Finance review, onboarding and issue resolution). Each retains eight distinct modeled concurrent human slots. Functional departments have four owner handoffs per case; the pod shares qualification and scoping ownership and has three. Finance remains a separate human gate in all designs.

The matched comparison copies task-level human minutes, AI minutes and rework probabilities from the balanced functional design into the pod; it preserves capacity and ownership. All configurations compare three designs over four scenarios and ten repetitions with seed 42–51, in both as-entered and matched modes. Scenario volumes: 24 normal, 45 surge, 24 disruption and 30 complex per run. Labor is modeled at $65/hour, AI effort at $0.20/modeled minute, with a 480-minute SLA. These are assumptions, not business costs or API pricing.

| Configuration | Handoff delay per owner change | AI disruption delay per assisted stage | Fallback human effort per assisted stage | AI rework multiplier |
|---|---:|---:|---:|---:|
| Reference | 0 min | 60 min | 20 min | 1.0 |
| 002A — friction | 15 min | 60 min | 20 min | 1.0 |
| 002B — severe disruption | 0 min | 120 min | 40 min | 1.0 |
| 002C — quality degradation | 0 min | 60 min | 20 min | 2.0 |

Disruption controls affect the disruption scenario only. Rework multiplier scales the AI-assisted stage rework probability before exception adjustments and probability limits. Handoff penalties are modeled elapsed time, not labor.

### 1. Reproducibility and confounding

With normal demand and default settings, the as-entered pod is 30.5 minutes faster than the AI-assisted functional design. After matching assumptions, it is only 1.7 minutes faster. This reproduces the previous analysis and illustrates why comparing unequal task estimates cannot establish the independent value of changing organizational ownership.

### 2. Organizational friction (002A)

| Scenario | Matched functional (min) | Matched pod (min) | Pod minus functional, default | Pod minus functional, 15-min penalty |
|---|---:|---:|---:|---:|
| Normal | 602.0 | 585.3 | −1.7 | −16.7 |
| Surge | 1,215.0 | 1,203.1 | +3.1 | −11.9 |
| Disruption | 922.4 | 906.8 | −0.6 | −15.6 |
| Complex | 905.8 | 888.9 | −1.9 | −16.9 |

The pod is faster in all four matched comparisons at the assumed 15-minute handoff cost, versus three at zero delay. Since the pod has one fewer owner transfer, the additional 15-minute advantage is a direct consequence of the model's explicit penalty; it is not independent evidence of real-world benefits. A real pilot needs to measure transfer latency and context reconstruction separately.

### 3. Severe AI disruption (002B)

| Design | Default disruption cycle (min) | Severe disruption cycle (min) | Severe disruption modeled direct cost/run | Severe disruption SLA |
|---|---:|---:|---:|---:|
| Traditional | 727.9 | 727.9 | $7,316.83 | 23.8% |
| Matched functional | 862.4 | 1,284.0 | $8,472.42 | 0.0% |
| Matched pod | 861.8 | 1,218.5 | $8,472.42 | 0.0% |

The pod is 65.6 minutes faster than the matched functional design in the severe disruption configuration (computed from unrounded values), but approximately 67.4% slower than the traditional baseline. Both AI designs miss the modeled SLA for every case in these runs. Under these assumptions, direct modeled cost also exceeds the traditional cost. The result motivates fallback drills, resilience objectives and recovery-capacity planning before increasing AI dependency.

### 4. AI quality degradation (002C)

| Matched normal demand | Traditional | Functional | Acquisition pod |
|---|---:|---:|---:|
| Cycle time, multiplier 1.0 (min) | 727.9 | 542.0 | 540.3 |
| Cycle time, multiplier 2.0 (min) | 727.9 | 547.3 | 544.7 |
| Cases with rework, multiplier 1.0 | 42.1% | 54.6% | 54.6% |
| Cases with rework, multiplier 2.0 | 42.1% | 78.3% | 78.3% |
| SLA attainment, multiplier 2.0 | 23.8% | 40.4% | 40.8% |
| Direct modeled cost, multiplier 2.0 | $7,316.83 | $4,468.42 | $4,468.42 |

In the normal-demand matched runs, AI-assisted case rework increases by 23.75 percentage points (unrounded), even as both AI designs retain a modeled cycle-time advantage over traditional. Since the model adds a limited correction effort and does not model customer-visible defects or repeated failure loops, the cycle-time impact may be understated. Rework is a quality-risk proxy rather than a measured defect or customer satisfaction rate.

### Executive decision framework for the next release

- **Productivity:** compare cycle time, human effort, modeled direct cost and SLA.
- **Organizational structure:** match task estimates; measure actual handoff latency and shared queue performance.
- **Resilience:** stress test delay, human fallback capacity and SLA under disruption; do not trade independent approval away for speed.
- **Quality:** evaluate rework, customer-visible defects and human review burden; define stop conditions before piloting.
- **Readiness:** treat every recommendation as a conditional hypothesis; establish actual baseline, acceptable quality/SLA thresholds, pilot scope and accountable human owner before deployment.

The appropriate next decision is to test the hypotheses, not to recommend immediate restructuring.

### Evidence and reproducibility

Source: AgentOps Studio v0.3 browser runs completed by Krystle Kennedy, verified using screenshots of the default, friction, disruption and quality configurations. Additional cost, rework and SLA figures not shown in those screenshots were calculated by independently replaying the identical configurations using the local v0.3 simulator and sanitized Experiment 001 fixture. Rounded values may not subtract exactly. Exported v0.3 JSON records can provide a machine-readable audit trail.

Reproduce: open the private Research lab or a safe static offline copy; load saved Experiment 001, select Balanced functional teams as reference, set each configuration above, run and export results. Keep inputs fictional. v0.3 passed 43 automated tests (26 JavaScript including DOM stubs and 17 Python). Browser screenshots verify rendering and the selected comparison outputs, not every browser interaction or production readiness.

### Limitations

This is a simplified deterministic-by-seed queue simulation, not a digital twin or production agent system. Shared staffing pools, fixed task ordering, synthetic arrivals, unlimited AI concurrency, hypothetical outage and rework penalties, and simplified queueing constrain interpretation. No real business outcomes, external autonomous actions, actual staffing changes, revenue impact or measured customer experience are represented. Finance counts are modeled gate passages, not actual approval records. Equal assumptions do not eliminate every possible source of real-world confounding.
