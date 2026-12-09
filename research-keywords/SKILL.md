---
name: research-keywords
description: Researches and prioritizes SEO keywords using public web evidence. Produces a validated keywords.csv file for SEO and GEO content planning.
---

# Research SEO/GEO Keywords

Research traditional SEO and Generative Engine Optimization (GEO) keywords using the agent's existing search and browser tools. Read historical keyword data locally if the user already supplied it.

Your job: take a brand's product, website, and competitive context, then research and deliver a prioritized keyword list as a **strict CSV artifact** ready for the content pipeline.

> **Output contract:** Your final response text IS the deliverable. It MUST be raw CSV matching `keywords.csv.schema.md` exactly. No prose, no code fences, no explanation around the CSV. The harness captures your final output verbatim, validates it against the schema, and fails the artifact if the shape is wrong. See Phase 5 for the exact format.

**Critical rule: SEO target keywords must be 1-3 words.** Longer phrases (4+ words) go in the Blog Topics section.

---

## How This Skill Works

You will walk through 5 phases:

1. **Brand Intelligence** — Understand the product, audience, and positioning
2. **Keyword Discovery** — Cast a wide net using multiple research methods
3. **Validation & Pruning** — Check demand signals and remove terms without supporting evidence
4. **Analysis & Clustering** — Group, evaluate, and prioritize
5. **Deliverable** — Output the final keyword list as a structured file

At each phase, you will:
- Ask the user for missing brand context (Phase 1)
- Do research using web search (Phases 2-4)
- Present findings and get confirmation
- Then move to the next phase

---

## Phase 1: Brand Intelligence

**Start here every time.** Ask the user for:

### Required
1. **Product/brand name** and website URL
2. **What it does** — one-sentence description
3. **Target customer** — who buys this and what problem it solves
4. **Top 2-3 competitors** — brands or products users compare against

### Optional (ask, but proceed without)
5. **Existing keywords** — any keywords they already target or rank for
6. **Content goals** — blog traffic, product pages, landing pages, AI citations, or all
7. **Geographic focus** — global, US, specific country/region

### What to do with the answers
- Visit the user's website using the available page-fetch or browser tool. Read the homepage, product pages, and any blog. Extract:
  - Their language and terminology (exact words they use)
  - Product categories they operate in
  - Features and benefits they highlight
  - Any existing blog topics
- Visit each competitor's website. Extract:
  - What keywords they clearly target
  - Content topics they cover
  - How they position against the user's product
- Identify the **seed keywords**: 3-5 core category terms (e.g., "project management software", "AI writing tool", "home water purifier")

Tell the user what you found, then ask: "Ready to move to Phase 2 — keyword discovery?"

---

## Phase 2: Keyword Discovery

Cast a wide net. Use web search to find keywords across 6 research methods. For each method, run multiple searches and collect results.

**Important: Keep all target keywords to 1-3 words.** When you find a useful long phrase like "how to collect robot training data", split it:
- The **target keyword** is: `robot training data` (1-3 words)
- The **long phrase** goes into the Blog Topics list

### Optional autocomplete helper
Run the bundled `scripts/keyword-explorer.mjs` with Node 18+ and the seed keywords from Phase 1 when a shell is available. It queries Google's public autocomplete endpoint and writes suggestions to a local JSON file. For People Also Ask, related searches, ranking pages, and AI Overviews, use the agent's usual browser or web search. Record features only when directly visible and leave them unknown when access is limited.

### Method 1: Google Autocomplete Mining
Search for each seed keyword and note what Google suggests. Run these patterns:
- `[seed keyword]` — raw autocomplete
- `[seed keyword] for` — use-case variants
- `[seed keyword] vs` — comparison terms
- `[seed keyword] best` — commercial intent
- `[seed keyword] how to` — informational intent
- `[seed keyword] without` / `[seed keyword] free` — objection keywords
- `best [seed keyword] for [audience segment]` — niche variants

Web search query format: search for `[pattern]` and look at Google's "related searches" and autocomplete suggestions in the results.

**Extract 1-3 word target keywords from each suggestion.** If autocomplete shows "best synthetic data generation tools for robotics", the keyword is `synthetic data`, the blog topic is the full phrase.

### Method 2: People Also Ask (PAA) Mining
For each seed keyword, search and extract PAA questions. These are gold for GEO — AI engines love answering these exact questions.

Search: `[seed keyword]` and note all "People Also Ask" questions visible in results.
Search: `how to choose [seed keyword]` for decision-stage PAAs.
Search: `is [seed keyword] worth it` for trust-stage PAAs.

**PAA questions go into the Blog Topics list. Extract the 1-3 word core term as the target keyword.**

### Method 3: Reddit & Community Mining
Search for real user language — the words actual buyers use (not marketer language).

Search queries:
- `site:reddit.com [seed keyword] recommendation`
- `site:reddit.com best [seed keyword] 2025 2026`
- `site:reddit.com [seed keyword] vs`
- `[seed keyword] reddit review`

Extract: the exact phrases, slang, and pain points users mention.

### Method 4: Competitor Content Analysis
For each competitor, search:
- `site:[competitor.com] blog` — find their content topics
- `[competitor name] vs` — find comparison keywords they attract
- `[competitor name] alternative` — find alternative-seeking traffic

### Method 5: Question & Problem Keywords
Search for problem-awareness keywords that lead to the product:
- `how to [solve problem the product fixes]`
- `why is [pain point] so hard`
- `[industry] challenges [current year]`
- `[task the product helps with] template / checklist / guide`

### Method 6: AI Citation Keywords (GEO-Specific)
These are keywords where AI engines are likely to generate answers and cite sources. Search for:
- `what is the best [seed keyword]` — AI recommendation queries
- `[seed keyword] comparison [current year]` — AI loves fresh comparisons
- `how does [seed keyword] work` — explainer queries AI answers directly
- `[product category] pros and cons` — evaluation queries

For each search, note whether AI Overviews / featured snippets appear — these indicate high GEO opportunity.

### Output of Phase 2
You should have two lists:

1. **SEO Target Keywords** (1-3 words each) — aim for 60-100 candidates
2. **Blog Topics** (4+ word phrases, questions) — aim for 20-30

Before presenting, run a **viability check** — flag and remove keywords that are likely dead:
- Too specific / jargon-heavy (e.g., "affordance labeling robots")
- Compound phrases that nobody searches as a unit
- Terms with no autocomplete, relevant search results, or other demand signals

Present a summary: "Found X target keywords and Y blog topics across 6 methods. Ready to validate and prune?"

---

## Phase 3: Validation & Pruning

This phase ensures you don't deliver a list full of zero-volume keywords.

### Check public demand signals

- **Autocomplete** — whether the search interface suggests the term
- **People Also Ask** — related questions directly visible in results
- **AI Overview** — whether an AI answer appears for the tested query and region
- **Search results** — whether dedicated pages address the term

Use existing customer-supplied CSVs as additional evidence. Copy numeric volume and difficulty only from a supplied export and retain its source label. Remove confirmed zero-volume rows and keep unknown metrics blank.

### Present the pruned list

Show the user how many keywords survived validation:
- "Started with X keywords → Y have confirmed volume / strong signals → Z removed as dead weight"
- Present the surviving list sorted by volume (or signal strength)

Ask: "Ready to cluster and prioritize?"

---

## Phase 4: Analysis & Clustering

### Step 4A: Classify Intent
Tag every keyword with search intent:

| Intent | Signal | Example |
|---|---|---|
| **Informational** | how, what, why, guide, tutorial | "synthetic data" |
| **Commercial** | best, top, review, platform, tool | "data labeling" |
| **Research** | dataset, benchmark, model | "VLA model" |
| **Transactional** | buy, pricing, discount, free trial | "asana pricing" |

### Step 4B: Assign Priority by Difficulty

Use a recorded difficulty score when one is present in a supplied export. Otherwise assign priority qualitatively from observed search competition and leave `kd` blank.

| Priority | KD Range | Meaning |
|---|---|---|
| **Easy Win** | 0-15 | Low competition — target immediately |
| **Target** | 16-50 | Winnable with good content |
| **Content** | Any KD, but broad/tangential | Write about it for authority, don't expect to rank |
| **Hard** | 50+ | Only pursue with strong domain authority |

### Step 4C: Cluster by Topic
Group keywords into topic clusters. A good cluster has:
- 1 **pillar keyword** (broadest relevant term with the strongest observed demand)
- 3-8 **supporting keywords** (related terms in the same topic area)

Name each cluster with a descriptive label. No scoring — just group related keywords so the user can see which topics have depth.

### Step 4D: Identify Top Easy Wins
Extract the best opportunities — keywords with strong relevance, visible demand signals, and weak or outdated competing results. These are the "do first" list.

Present the clustered, scored list to the user. Ask: "Ready for the final deliverable?"

---

## Phase 5: Deliverable — keywords.csv (STRICT FORMAT)

Your final response **must be raw CSV content and nothing else**. The harness captures your final output verbatim, saves it as `keywords.csv`, and validates it against `keywords.csv.schema.md`. Any deviation fails the artifact.

### Absolute rules

1. **No prose before or after the CSV.** The first character of your final response must be `k` (start of the header `keyword,...`). The last character must be the final character of the last data row.
2. **No code fences.** Do not wrap the CSV in ` ``` ` or ` ```csv `. Just emit the CSV content.
3. **Exact header, exact order.** First row must be:
   ```
   keyword,volume,kd,intent,priority,cluster,is_pillar,ai_overview_present,source,notes
   ```
4. **Exactly 10 fields per row.** Empty fields are allowed where the schema permits; write them as two adjacent commas (e.g. `,,`).
5. **Quote fields containing commas, newlines, or double-quotes.** Escape embedded `"` as `""`.
6. **Minimum 10 data rows.** Fewer rows fails validation.

### Column contract

| # | Column | Type | Required | Allowed values |
|---|--------|------|----------|----------------|
| 1 | `keyword` | string | yes | 1–3 words, unique (case is normalized by the harness — write naturally, e.g. `GEO tool`) |
| 2 | `volume` | integer \| empty | no | `0`+; empty if unknown |
| 3 | `kd` | integer \| empty | no | `0`–`100`; empty if unknown |
| 4 | `intent` | enum | yes | `informational` \| `commercial` \| `research` \| `transactional` |
| 5 | `priority` | enum | yes | `easy_win` \| `target` \| `content` \| `hard` |
| 6 | `cluster` | string | yes | non-empty |
| 7 | `is_pillar` | boolean | yes | `true` \| `false` |
| 8 | `ai_overview_present` | boolean \| empty | no | `true` \| `false` \| empty |
| 9 | `source` | string | yes | one of `ahrefs`, `semrush`, `serpapi`, `autocomplete`, `paa`, `reddit`, `competitor`, `manual` |
| 10 | `notes` | string | no | free text |

### Semantic rules

- Remove rows with confirmed `volume=0` in a supplied export. Leave unknown volume blank.
- Every `cluster` must have at least one row with `is_pillar=true`
- No duplicate `keyword` values
- Apply your intent/priority classification from Phase 4 consistently

### Example (what your entire final response must look like)

```
keyword,volume,kd,intent,priority,cluster,is_pillar,ai_overview_present,source,notes
synthetic data,,,research,target,synthetic_data,true,true,autocomplete,observed AI Overview
data labeling,,,commercial,target,synthetic_data,false,,competitor,
vla model,,,research,easy_win,robotics_models,true,,autocomplete,uncontested niche
robot training,,,commercial,target,robotics_models,false,false,reddit,
teleoperation,,,research,easy_win,robotics_models,false,,paa,strong PAA coverage
```

(Above is illustrative — your actual CSV has 10+ rows covering your full validated keyword set.)

### Strategic notes, blog topics, killed keywords

These do NOT go in the final CSV. If you want to surface them, fold signal into the `notes` column per row (e.g. `notes="polluted by enterprise infra — always use modifiers"`). Everything else is dropped for this artifact.

### Before emitting

Mentally run through the checklist:
- [ ] Final response starts with `keyword,volume,kd,intent,priority,cluster,is_pillar,ai_overview_present,source,notes\n`
- [ ] No code fences anywhere
- [ ] No prose before or after
- [ ] ≥ 10 data rows
- [ ] Every row has exactly 10 comma-separated fields
- [ ] Every enum value is from the allowed set (exact spelling)
- [ ] No duplicate keywords
- [ ] Every cluster has one pillar

Then emit the CSV. Nothing else.

---

## Rules

1. **Target keywords must be 1-3 words** — this is non-negotiable. Longer phrases go in Blog Topics or GEO Queries. Keywords like "teleoperation data collection for robots" are blog titles, not target keywords.
2. **No fabricated data** — do not invent search volumes. Record observed signals and leave unknown volume and difficulty blank.
3. **Kill dead keywords early** — if a keyword lacks evidence from autocomplete, PAA, relevant search results, or supplied data, remove it. A list of 50 real keywords beats 100 with half dead.
4. **This skill is SEO-focused** — SEO keywords (1-3 words) optimize pages for Google ranking. For GEO prompt targeting (full questions for AI citation), use the **geo-content-research** skill separately.
5. **Real language over marketer language** — prioritize the words actual users type, not industry jargon
6. **Interactive** — do not skip phases. Get user confirmation before moving to the next phase
7. **Output is actionable** — the deliverable should be directly usable for content planning without further analysis
