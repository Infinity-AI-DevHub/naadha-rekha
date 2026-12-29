# Naada Rekha engineering instructions

Use the approved stack in [Architecture](docs/ARCHITECTURE.md) and the coding rules in [Coding Standards](docs/CODING_STANDARDS.md). This file is the canonical shared agent instruction source. Add narrower AGENTS.md files only when a workspace needs distinct rules.

Before editing, read Architecture, Requirements, Plan, Tasks, Progress, Development Log and the relevant ADRs. Confirm new product requirements and stack or architecture changes with the owner. Preserve the approved UI and working behavior during migrations.

Reference task IDs in implementation and review. Update the affected documentation, task status, progress and development log after meaningful changes. Record real verification outcomes, open risks and blockers. Never describe a launch gate as passed without evidence.

Protect secrets, customer data, payments and availability. Use validated configuration and approved tooling. Keep separate environment data. Do not commit, push, merge, deploy or perform destructive operations without authorization.

Follow [Security](docs/SECURITY.md) for every change. Review and update the threat model before implementing security-sensitive work. Record the controls tested, evidence, residual risks and affected launch gates in the task and review. Resolve security conflicts with the owner before proceeding.
