# AgentOps Studio — public research demo

**Independent portfolio project by Krystle Kennedy**

Design work around outcomes, not org charts. AgentOps Studio investigates how human–AI operating models should be evaluated before recommending organizational change.

## Explore

- **[Overview](index.html)** — research question, architecture, interactive experience and findings.
- **[AI designs](architect.html)** — saved live-model proposals from a fictional B2B business.
- **[Research lab](research.html)** — reproducible matched-assumption experiments, handoff penalties, resilience and quality sensitivity.
- **[Executive studio](advisor.html)** — configurable decision gates, self-attested pilot prerequisites, actions and exportable reports.
- **[Research case study 001](AgentOps_Studio_Experiment_001_Case_Study.md)** — comparing traditional, AI-assisted and redesigned operations.
- **[Research case study 002](AgentOps_Studio_Experiment_002_Case_Study.md)** — organizational friction, AI service disruption and quality degradation.

This public release runs in the browser. It is not a live LLM endpoint. The saved proposals came from a live model integration in the private development prototype; no API credentials or server code are included. No sign-in or install required for visitors. Imported experiment files are processed by local JavaScript; do not use real client, employee or employer data.

## Research question and architecture

Can redesigning the ownership of work create additional value beyond introducing AI into existing teams? The private prototype accepts a fictional profile, asks an LLM for alternative designs from prevalidated layout families, validates the proposed task assumptions and enforces five stages, eight distinct modeled human slots and an independent human Finance gate. The public demo replays the saved hypotheses rather than making a new model request.

Separate deterministic JavaScript engines simulate the workflow, match task estimates and test stress scenarios. Decision support applies explicit user-selected thresholds to normal productivity, SLA, quality and interruption resilience. No weighted average masks a failed gate. It returns HOLD, PREPARE or PILOT CANDIDATE; the latter is a hypothesis for formal human review, not deployment approval.

## Selected findings

In the first live-proposal simulation, the acquisition pod was 29.7% faster than the traditional baseline in normal demand, but the advantage against an AI-assisted functional design dropped from 30.5 minutes to 1.7 minutes after matching task assumptions. With a hypothetical 15-minute delay per owner transfer, the matched pod advantage increased to 16.7 minutes. Severe AI disruption reversed the speed advantage versus traditional. Increased rework assumptions materially worsened modeled quality.

These are synthetic, reproducible simulations, not forecasts, realized savings, causally established benefits or workforce recommendations. The model represents a fixed five-task customer lifecycle rather than an entire organization.

## Technical structure

- `simulation.js`, `architect_engine.js`: original model and design validation.
- `research_simulation.js`, `research_engine.js`: extended sensitivity analysis.
- `research_fixture.js`: sanitized, saved Experiment 001 inputs.
- `advisor_engine.js`: deterministic thresholds, readiness checklist and report generation.
- HTML, CSS and browser JavaScript: public interface and local exports.

The private prototype passed 52 automated JavaScript and Python tests through v0.4, including matched-assumption reproduction, decision policy branching, validation, export logic and private static file routing. This static release excludes the private Python backend and its tests; it uses the tested browser engines. Review the limitations in the case studies. The public host and visual rendering require separate deployment verification.

## Run locally

Open `index.html` in a browser from this directory, or serve these files using a static HTTP server such as `python -m http.server 8000`. This directory contains public demo material only. No model API calls are initiated.

## Deploy

Publish only the files in this public-demo folder in a new public GitHub repository, for example `agentops-studio-demo`. Do not put the private development repository, ZIP archives, API keys, raw personal exports or .env files in the public repository. In the new repository's Settings → Pages, select deployment from the main branch, root folder. Use the URL shown by GitHub after the deployment succeeds.

## Limitations

This is a portfolio research prototype, not a production agent or a digital twin. Assumptions are unvalidated; quality and outage scenarios are hypothetical; AI concurrency, demand, queues and staffing are simplified. No autonomous business actions, customer decisions, headcount recommendations or measured organizational outcomes are provided. User readiness selections are self-attested, not verified. Formal human approvals, representative data, and quality and resilience criteria are needed before any real pilot.
