"""Compare two successful go test -count=1 -json runs. All times are seconds."""

import argparse
import csv
import json
import sys
from decimal import Decimal


def read_log(path):
    # Dict insertion order preserves the order of "run", even for parallel tests.
    packages, active, overlapping = {}, {}, set()
    with open(path, encoding="utf-8") as log:
        for line in log:
            event = json.loads(line, parse_float=Decimal, parse_int=Decimal)
            action = event["Action"]
            pkg = event.get("Package")
            name = event.get("Test")
            if action in ("fail", "build-fail"):
                raise ValueError(f"{path}: failed run")
            if action == "output" and not name and "\t(cached)" in event["Output"]:
                raise ValueError(f"{path}: cached result for {pkg}, use -count=1")
            if action in ("output", "build-output"):
                continue
            if action == "start":
                if not pkg or pkg in packages:
                    raise ValueError(f"{path}: missing or repeated package {pkg}")
                packages[pkg] = {}
                active[pkg] = set()
                continue
            if pkg not in active:
                raise ValueError(f"{path}: unexpected event for {pkg}")
            tests, running = packages[pkg], active[pkg]
            if not name:
                if action not in ("pass", "skip") or running:
                    raise ValueError(f"{path}: incomplete package {pkg}")
                del active[pkg]
            elif "/" in name:
                continue  # The parent already accounts for its subtests.
            elif action == "run":
                if name in tests:
                    raise ValueError(f"{path}: repeated {pkg}.{name}, use -count=1")
                if running:
                    overlapping.add(pkg)
                running.add(name)
                tests[name] = None
            elif action in ("pause", "cont"):
                overlapping.add(pkg)
            elif action in ("pass", "skip"):
                if name not in running:
                    raise ValueError(f"{path}: unmatched result for {pkg}.{name}")
                running.remove(name)
                tests[name] = event["Elapsed"] if action == "pass" else "skip"
    if active or not packages:
        raise ValueError(f"{path}: empty or unfinished run")
    return packages, overlapping


def compare(before, after):
    old, parallel_old = read_log(before)
    new, parallel_new = read_log(after)
    for pkg in sorted(old.keys() | new.keys()):
        a, b = old.get(pkg, {}), new.get(pkg, {})
        positions = {name: i for i, name in enumerate(b, 1)}
        sequential = (list(a) == list(b) and pkg not in parallel_old | parallel_new
                      and "skip" not in a.values() and "skip" not in b.values())
        total = Decimal(0)
        # Keep unmatched names. A missing observation does not cost zero seconds.
        for i, name in enumerate(dict.fromkeys([*a, *b]), 1):
            x, y = a.get(name), b.get(name)
            delta = y - x if isinstance(x, Decimal) and isinstance(y, Decimal) else None
            if sequential:
                total += delta
            yield (pkg, name, i if name in a else None, positions.get(name),
                   x, y, delta, total if sequential else None)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("before")
    parser.add_argument("after")
    parser.add_argument("--order", action="store_true",
                        help="group by package in baseline order, then show new tests")
    args = parser.parse_args()
    try:
        rows = list(compare(args.before, args.after))
    except (OSError, ValueError, KeyError, TypeError) as error:
        parser.error(str(error))
    if not args.order:
        rows.sort(key=lambda row: (row[6] is None, -(row[6] or 0)))
    writer = csv.writer(sys.stdout, lineterminator="\n")
    writer.writerow(["package", "test", "before_order", "after_order",
                     "before_s", "after_s", "delta_s", "cumulative_s"])
    writer.writerows(rows)
