"""Check saved CSV-to-JSON conversion results without installing dependencies."""

import argparse
import json
from pathlib import Path
import sys


CASES = Path(__file__).with_name("cases")
LIMIT = 1_000_000


def unique_keys(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"duplicate JSON key {ascii(key)}")
        result[key] = value
    return result


def load(path):
    with path.open("rb") as stream:
        data = stream.read(LIMIT + 1)
    if len(data) > LIMIT:
        raise ValueError("file exceeds 1 MB")
    return json.loads(data.decode("utf-8-sig"), object_pairs_hook=unique_keys)


def difference(expected, actual):
    if not isinstance(actual, list):
        return "expected an array of records"
    if len(expected) != len(actual):
        noun = "row" if len(expected) == 1 else "rows"
        return f"expected {len(expected)} {noun}, got {len(actual)}"
    for row, (want, got) in enumerate(zip(expected, actual), start=1):
        if not isinstance(got, dict):
            return f"row {row} must be an object"
        if want.keys() != got.keys():
            missing = sorted(want.keys() - got.keys())
            extra = sorted(got.keys() - want.keys())
            return f"row {row} columns differ, missing {ascii(missing)}, extra {ascii(extra)}"
        for key, value in want.items():
            if value != got[key]:
                return (f"row {row} {ascii(key)} expected {ascii(value)}, "
                        f"got {ascii(got[key])}")
    return None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="directory of actual JSON files")
    args = parser.parse_args()
    expected_files = sorted(CASES.glob("*.json"))
    if not expected_files or not args.output.is_dir():
        parser.error("both the cases and output directories must exist and cases must contain JSON")
    if args.output.samefile(CASES):
        parser.error("put actual results in a separate directory")
    passed = 0
    for path in expected_files:
        try:
            actual = load(args.output / path.name)
            issue = difference(load(path), actual)
        except FileNotFoundError:
            issue = "missing file"
        except (ValueError, RecursionError, OSError) as exc:
            issue = ascii(str(exc))
        if issue:
            print(f"FAIL {path.name}  {issue[:240]}")
        else:
            print(f"PASS {path.name}")
            passed += 1
    print(f"{passed}/{len(expected_files)} cases passed")
    return int(passed != len(expected_files))


if __name__ == "__main__":
    sys.exit(main())
