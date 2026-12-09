# Research SEO/GEO Keywords

Researches and prioritizes SEO and GEO keywords using public search evidence and any exports you already have.

---

## Install

Clone the repo, then symlink or copy `research-keywords/` into either `~/.codex/skills/` or `~/.claude/skills/`. See the root [README](../README.md) for installation examples.

## Usage

```
/research-keywords
```

Or:
> "Research keywords for my product"
> "Find SEO and GEO keywords for [brand/URL]"
> "Run keyword research for my [product category]"

The skill is **interactive** — it asks you questions, researches, and delivers a structured keyword file.

---

## Workflow

### Phase 1: Brand Intelligence
The skill asks about your product, audience, and competitors. It visits your website and competitor sites to extract language, positioning, and content gaps.

### Phase 2: Keyword Discovery
Research keywords across six public sources and methods.

| Method | What It Finds |
|---|---|
| Google Autocomplete Mining | Real search suggestions and long-tail variants |
| People Also Ask (PAA) | Question-format keywords AI engines love to answer |
| Reddit & Community Mining | Real user language, pain points, and slang |
| Competitor Content Analysis | Topics competitors cover that you don't |
| Question & Problem Keywords | Problem-aware searches that lead to your product |
| AI Citation Keywords (GEO) | Queries where AI generates answers and cites sources |

### Phase 3: Validation
Check public demand signals and discard unsupported ideas. Use any existing local exports for numeric volume and difficulty.

### Phase 4: Clustering and priority
Group related terms by topic, choose a pillar for each group, and rank candidates using relevance and observed competition.

### Phase 5: CSV deliverable
Return raw CSV using the exact [keyword schema](keywords.csv.schema.md). Keep unobserved numbers and AI Overview status empty.

---

## Works With Other Skills

The keyword deliverable feeds directly into:
- **[write-seo-geo-content](../write-seo-geo-content/)** — write pages for top keyword and prompt clusters
- **[geo-content-research](../geo-content-research/)** — build full AI-ready content for high-GEO keywords
- **[create-geo-charts](../create-geo-charts/)** — create data visualizations for data-driven keywords

---

## Optional autocomplete helper

The helper uses Node 18+ and Google's public autocomplete endpoint. Run it from the `research-keywords/` directory.

```bash
node scripts/keyword-explorer.mjs --seeds "physical AI, DePAI" --out keywords.json
```

| Flag | Description | Default |
|---|---|---|
| `--seeds, -s` | Comma-separated seed keywords | Required |
| `--depth, -d` | `quick`, `normal`, or `deep` | `normal` |
| `--out, -o` | JSON file path | `keyword-explorer-<timestamp>.json` |
| `--gl` | Country code | `us` |
| `--hl` | Language code | `en` |
| `--free` | Accepted for compatibility with existing commands | Always keyless |

The JSON records the suggestion, source, autocomplete query, and seed. Use ordinary search results or the browser to inspect People Also Ask, competing pages, and AI Overviews. Leave evidence and metrics unavailable from those surfaces blank.

See the [schema example](keywords.csv.schema.md#example-header--3-rows) for the output layout.
