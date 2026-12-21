import csv
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest

from replay import CASES, LIMIT, difference, load


class ReplayTests(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.output = Path(tmp.name)
        for path in CASES.glob("*.csv"):
            with path.open(encoding="utf-8", newline="") as stream:
                rows = list(csv.DictReader(stream, strict=True))
            dest = self.output / (path.stem + ".json")
            dest.write_text(json.dumps(rows), encoding="utf-8")

    def run_cli(self, folder):
        return subprocess.run(
            [sys.executable, str(CASES.parent / "replay.py"), str(folder)],
            capture_output=True, text=True, check=False,
        )

    def test_reference_conversion(self):
        self.assertEqual({p.stem for p in self.output.glob("*.json")},
                         {p.stem for p in CASES.glob("*.json")})
        result = self.run_cli(self.output)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn("5/5 cases passed", result.stdout)

    def test_demo_matches_quick_start(self):
        result = self.run_cli(CASES.parent / "demo")
        self.assertEqual(result.returncode, 1)
        self.assertIn("3/5 cases passed", result.stdout)
        self.assertIn("FAIL identifiers.json  row 1 'sku' expected '000042', got 42", result.stdout)
        self.assertIn("FAIL lines.json  expected 1 row, got 2", result.stdout)
        readme = (CASES.parent / "README.md").read_text(encoding="utf-8")
        self.assertIn(result.stdout, readme)

    def test_missing_and_corrupted_results(self):
        (self.output / "lines.json").unlink()
        (self.output / "empty.json").write_text("[]")
        (self.output / "quotes.json").write_text("[")
        (self.output / "identifiers.json").write_text(
            '[{"id":"123456789012345678","sku":42}]'
        )
        result = self.run_cli(self.output)
        self.assertEqual(result.returncode, 1)
        self.assertIn("1/5 cases passed", result.stdout)
        self.assertIn("expected '000042', got 42", result.stdout)
        self.assertIn("missing file", result.stdout)

    def test_json_shape_and_order(self):
        rows = [{"a": "0", "b": ""}, {"a": "2", "b": "line\nbreak"}]
        self.assertIsNone(difference(rows, [{"b": "", "a": "0"}, rows[1]]))
        for changed in (None, {}, rows[::-1], [[], {}], [{}, {}],
                        [rows[0], {"a": "2", "b": "line break"}],
                        [{"a": "0", "b": None}, rows[1]]):
            self.assertIsNotNone(difference(rows, changed))

    def test_duplicate_keys_and_oversized_output(self):
        path = self.output / "duplicate.json"
        path.write_text('[{"price":"12.50","price":"10.00"}]')
        with self.assertRaisesRegex(ValueError, "duplicate JSON key"):
            load(path)
        path.write_bytes(b" " * (LIMIT + 1))
        with self.assertRaisesRegex(ValueError, "exceeds"):
            load(path)

    def test_separate_output_required(self):
        self.assertEqual(self.run_cli(CASES).returncode, 2)
        self.assertEqual(self.run_cli(self.output / "absent").returncode, 2)


if __name__ == "__main__":
    unittest.main()
