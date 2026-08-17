#!/usr/bin/env python3
"""Mutate a SARIF 2.1.0 file to prove a scoring harness can fail.

A harness that cannot produce a red result is not measuring anything. Run each
mutation through your scorer and check the outcome against the expectation:

    --corrupt-uri    break every result's file path   -> detections must drop to 0
    --strip-cwe      remove CWE tags from rules       -> detections must drop to 0
    --line-shift N   offset every startLine by N      -> score must NOT change
                                                         (default LINE_TOLERANCE is 5)

Usage:
    python3 mutate_sarif.py --corrupt-uri  in.sarif > out.sarif
    python3 mutate_sarif.py --strip-cwe    in.sarif > out.sarif
    python3 mutate_sarif.py --line-shift 1 in.sarif > out.sarif

Python 3 stdlib only. Reads a file, writes SARIF to stdout, stats to stderr.
"""

import argparse
import json
import sys


def iter_results(sarif):
    for run in sarif.get("runs", []):
        for result in run.get("results", []):
            yield result


def iter_rules(sarif):
    for run in sarif.get("runs", []):
        driver = run.get("tool", {}).get("driver", {})
        for rule in driver.get("rules", []):
            yield rule
        for ext in run.get("tool", {}).get("extensions", []):
            for rule in ext.get("rules", []):
                yield rule


def corrupt_uri(sarif):
    """Replace every artifact URI basename with CORRUPTED, keeping the extension."""
    n = 0
    for result in iter_results(sarif):
        for loc in result.get("locations", []):
            art = loc.get("physicalLocation", {}).get("artifactLocation")
            if not art or "uri" not in art:
                continue
            uri = art["uri"]
            head, _, tail = uri.rpartition("/")
            stem, dot, ext = tail.partition(".")
            art["uri"] = f"{head}/CORRUPTED{dot}{ext}" if head else f"CORRUPTED{dot}{ext}"
            n += 1
    return n


def strip_cwe(sarif):
    """Remove CWE identifiers from rule tags and properties."""
    n = 0
    for rule in iter_rules(sarif):
        props = rule.get("properties")
        if not isinstance(props, dict):
            continue
        tags = props.get("tags")
        if isinstance(tags, list):
            kept = [t for t in tags if "cwe" not in str(t).lower()]
            if len(kept) != len(tags):
                props["tags"] = kept
                n += len(tags) - len(kept)
        for key in list(props):
            if "cwe" in key.lower():
                del props[key]
                n += 1
    return n


def line_shift(sarif, delta):
    """Offset startLine and endLine on every result location."""
    n = 0
    for result in iter_results(sarif):
        for loc in result.get("locations", []):
            region = loc.get("physicalLocation", {}).get("region")
            if not region:
                continue
            for key in ("startLine", "endLine"):
                if isinstance(region.get(key), int):
                    region[key] = max(1, region[key] + delta)
            n += 1
    return n


def main():
    parser = argparse.ArgumentParser(description=__doc__,
                                     formatter_class=argparse.RawDescriptionHelpFormatter)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--corrupt-uri", action="store_true")
    group.add_argument("--strip-cwe", action="store_true")
    group.add_argument("--line-shift", type=int, metavar="N")
    parser.add_argument("sarif")
    args = parser.parse_args()

    with open(args.sarif, encoding="utf-8") as handle:
        sarif = json.load(handle)

    total = sum(1 for _ in iter_results(sarif))

    if args.corrupt_uri:
        changed, label, expect = corrupt_uri(sarif), "URIs corrupted", "detections must drop to 0"
    elif args.strip_cwe:
        changed, label, expect = strip_cwe(sarif), "CWE tags removed", "detections must drop to 0"
    else:
        changed = line_shift(sarif, args.line_shift)
        label = f"locations shifted by {args.line_shift:+d}"
        expect = "score must NOT change within tolerance"

    print(f"{total} results in file; {changed} {label}. Expect: {expect}.", file=sys.stderr)
    json.dump(sarif, sys.stdout, indent=1)
    sys.stdout.write("\n")


if __name__ == "__main__":
    main()
