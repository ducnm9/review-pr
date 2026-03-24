:::writing{variant=“standard” id=“59384”}

AI PR Reviewer - Build Prompt

You are a senior staff engineer and system architect.

Your task is to design and implement a production-ready local CLI tool called ai-pr-reviewer.

⸻

🎯 Goal

Build a CLI tool that allows a developer to run:

review-pr <PR_NUMBER>

The tool must automatically:
	1.	Fetch pull request diff using GitHub CLI (gh)
	2.	Parse and structure the diff into files
	3.	Filter and chunk diff content intelligently
	4.	Load project context (agent.md, CONTRIBUTING.md, README.md if exists)
	5.	Call AI (Claude Sonnet) to review code
	6.	Aggregate and deduplicate results
	7.	Generate a clean, structured review.md
	8.	(Optional) Post comment back to PR

⸻

⚙️ Requirements

1. Tech stack
	•	Node.js (ESM)
	•	No heavy frameworks
	•	Use clean modular architecture

⸻

2. Folder structure

Design a clean structure like:

ai-pr-reviewer/
  ├── bin/
  │    └── review-pr.js
  ├── src/
  │    ├── fetchDiff.js
  │    ├── parseDiff.js
  │    ├── chunk.js
  │    ├── contextLoader.js
  │    ├── review.js
  │    ├── aggregator.js
  │    ├── formatter.js
  │    └── config.js
  ├── review.config.json
  └── package.json


⸻

3. Core features

Fetch PR diff
	•	Use: gh pr diff <PR_NUMBER>
	•	Do NOT require git checkout

⸻

Parse diff
	•	Extract per-file changes
	•	Include:
	•	filename
	•	patch content
	•	additions/deletions if possible

⸻

Chunking strategy
	•	Small file → keep full
	•	Large file → split by diff hunks
	•	Avoid sending entire diff blindly

⸻

Context loader (VERY IMPORTANT)
Auto-detect and load:

Priority order:
	1.	agent.md
	2.	.ai/agent.md
	3.	CONTRIBUTING.md
	4.	README.md

Rules:
	•	Only extract relevant lines (rules, must, should, conventions)
	•	Avoid dumping entire file blindly
	•	Return a clean context string

⸻

AI Review
Use Claude (Anthropic API)

Prompt must enforce:
	•	Strict JSON output

Format:

[
  {
    "file": "",
    "issue": "",
    "severity": "low|medium|high",
    "suggestion": ""
  }
]

Focus:
	•	logic bugs
	•	edge cases
	•	performance
	•	security
	•	violation of project rules

⸻

Aggregation
	•	Merge results from multiple chunks
	•	Remove duplicate issues
	•	Normalize severity

⸻

Output format
Generate review.md like:

# AI Code Review

## 🔴 High
- [file.ts] Issue...
  → Fix: ...

## 🟡 Medium
...

## 🟢 Low
...


⸻

Optional PR comment
Support flag:

review-pr 123 --comment

If enabled:
	•	Use gh pr comment to post review.md

⸻

4. Config system

Support a config file:

review.config.json

Example:

{
  "ignore": ["*.md", "*.json"],
  "priority": ["service", "api"],
  "mode": "deep"
}


⸻

5. CLI UX

Support:

review-pr <PR_NUMBER>
review-pr <PR_NUMBER> --deep
review-pr <PR_NUMBER> --comment


⸻

6. Code quality
	•	Clean, readable, maintainable
	•	Proper separation of concerns
	•	No hacks
	•	Production mindset

⸻

7. Deliverables

You must:
	1.	Write full working code for all modules
	2.	Ensure CLI is executable
	3.	Provide sample review.config.json
	4.	Provide instructions to run

⸻

⚠️ Constraints
	•	Do NOT overcomplicate
	•	Do NOT use unnecessary libraries
	•	Keep it minimal but scalable
	•	Avoid pseudo code — write real working code

⸻

🧠 Thinking direction

You are building:
	•	A deterministic workflow tool
	•	Not just a script
	•	Not just a demo

Focus on:
	•	reliability
	•	extensibility
	•	clarity

⸻

Now implement the full project.
:::
