#!/usr/bin/env node

import https from "node:https";
import { writeFileSync } from "node:fs";
import { URL, URLSearchParams } from "node:url";

const AUTOCOMPLETE_SUFFIXES = [
  "",
  " for",
  " vs",
  " best",
  " how to",
  " without",
  " free",
  " alternative",
  " comparison",
  " review",
  " is",
  " can",
  " why",
];

function parseArgs() {
  const args = process.argv.slice(2);
  const opts = {
    seeds: [],
    out: null,
    gl: "us",
    hl: "en",
    depth: "normal",
  };

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case "--seeds":
      case "-s":
        opts.seeds = args[++i].split(",").map((s) => s.trim());
        break;
      case "--free":
        break;
      case "--out":
      case "-o":
        opts.out = args[++i];
        break;
      case "--gl":
        opts.gl = args[++i];
        break;
      case "--hl":
        opts.hl = args[++i];
        break;
      case "--depth":
      case "-d":
        opts.depth = args[++i];
        break;
      case "--help":
      case "-h":
        printHelp();
        process.exit(0);
    }
  }

  if (opts.seeds.length === 0) {
    console.error("Error: --seeds is required. Use --help for usage.");
    process.exit(1);
  }

  return opts;
}

function printHelp() {
  console.log(`
Keyword Explorer — public Google autocomplete

Usage:
  node keyword-explorer.mjs --seeds "keyword1, keyword2"

Options:
  --seeds, -s   Comma-separated seed keywords (required)
  --depth, -d   Research depth: quick | normal | deep (default: normal)
  --gl          Country code (default: us)
  --hl          Language code (default: en)
  --out, -o     Output JSON file path (default: keyword-explorer-<timestamp>.json)
  --free        Accepted for compatibility with existing commands
  --help, -h    Show this help
`);
}

function fetchText(url) {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const options = {
      hostname: parsedUrl.hostname,
      path: parsedUrl.pathname + parsedUrl.search,
      method: "GET",
      headers: { "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36" },
    };

    https
      .get(options, (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => resolve(data));
      })
      .on("error", reject);
  });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function googleSuggest(query, gl = "us", hl = "en") {
  const params = new URLSearchParams({
    q: query,
    client: "firefox",
    gl,
    hl,
  });
  const url = `https://www.google.com/complete/search?${params}`;

  try {
    const text = await fetchText(url);
    const parsed = JSON.parse(text);
    // Response format: [query, [suggestions]]
    return (parsed[1] || []).map((s) =>
      typeof s === "string" ? s : String(s)
    );
  } catch {
    return [];
  }
}

async function runAutocomplete(seeds, gl, hl, depth) {
  const suffixes =
    depth === "quick"
      ? AUTOCOMPLETE_SUFFIXES.slice(0, 5)
      : depth === "deep"
        ? AUTOCOMPLETE_SUFFIXES
        : AUTOCOMPLETE_SUFFIXES.slice(0, 9);

  const allSuggestions = new Map(); // keyword -> { source, seed }

  for (const seed of seeds) {
    console.log(`\n🔍 Autocomplete: "${seed}"`);

    for (const suffix of suffixes) {
      const query = seed + suffix;
      const suggestions = await googleSuggest(query, gl, hl);

      for (const s of suggestions) {
        if (!allSuggestions.has(s.toLowerCase())) {
          allSuggestions.set(s.toLowerCase(), {
            keyword: s,
            source: "autocomplete",
            query: query.trim(),
            seed,
          });
        }
      }

      console.log(
        `  "${query.trim()}" → ${suggestions.length} suggestions`
      );
      await sleep(300); // rate limit
    }

    // Also try alphabet expansion: "seed a", "seed b", etc.
    if (depth === "deep") {
      console.log(`  Running alphabet expansion for "${seed}"...`);
      for (const letter of "abcdefghijklmnopqrstuvwxyz") {
        const query = `${seed} ${letter}`;
        const suggestions = await googleSuggest(query, gl, hl);
        for (const s of suggestions) {
          if (!allSuggestions.has(s.toLowerCase())) {
            allSuggestions.set(s.toLowerCase(), {
              keyword: s,
              source: "autocomplete-alpha",
              query,
              seed,
            });
          }
        }
        await sleep(200);
      }
    }
  }

  return [...allSuggestions.values()];
}

function printSummary(output) {
  // Keyword sources breakdown
  const sources = {};
  const kws = output.keywords;
  for (const k of kws) {
    sources[k.source] = (sources[k.source] || 0) + 1;
  }
  console.log(`\n  Keywords by source:`);
  for (const [src, count] of Object.entries(sources).sort((a, b) => b[1] - a[1])) {
    console.log(`    ${src}: ${count}`);
  }

  // Sample keywords
  console.log(`\n  Sample keywords (first 20):`);
  for (const k of kws.slice(0, 20)) {
    console.log(`    - ${k.keyword} [${k.source}]`);
  }
}

async function main() {
  const opts = parseArgs();
  const keywords = await runAutocomplete(opts.seeds, opts.gl, opts.hl, opts.depth);
  const output = {
    meta: {
      generated: new Date().toISOString(),
      mode: "free",
      totalKeywords: keywords.length,
      note: "Public autocomplete only. Inspect search results separately for other features.",
    },
    keywords,
  };

  console.log(`\nTotal keywords: ${keywords.length}`);
  printSummary(output);

  const outputPath = opts.out ?? `keyword-explorer-${Date.now()}.json`;
  writeFileSync(outputPath, JSON.stringify(output, null, 2));
  console.log(`Results saved to: ${outputPath}`);
}

main().catch((error) => {
  console.error("Fatal error:", error.message);
  process.exitCode = 1;
});
