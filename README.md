# CSV → JSON Replay

Check whether a converter keeps the values people care about. Does a SKU like `000042` keep its zeros? Does a product description with a line break stay in one record? Can the converter tell a blank quantity from zero?

[**Compare a sample in your browser**](https://usermax83.github.io/csv-json-replay/) · No installation or account needed. Choose a case, save its CSV, run it through your converter and paste just the sample output into the checker. Select **Try a mismatch** for an instant example.

The browser checks one of the five samples at a time. It uses no uploads, analytics or browser storage. Keep private data out of the checker. The browser limit is 8,192 UTF-16 code units. The Python version below handles files up to 1 MB each.

This kit includes five tiny [CSV inputs and expected JSON files](cases/), a local comparison script and a [worked example of a missing price](report.md). All data is fictional. You can use the examples with any converter that outputs an array of objects.

Working with wholesale orders? [Try a two-line check](wholesale.md) that catches the wrong sizes even when every draft totals $87.50.

Starting with a scanned table? [Compare six product rows at five resolutions](ocr/). One OCR run kept the total quantity of 500 while changing every item code.

## Get all five examples in one request

[Download the JSON test cases](https://usermax83.github.io/csv-json-replay/cases.json) to check a converter in your own test suite. This static file contains only fictional examples. No API key or upload is needed.

1. Read `cases` from the file. Pass each `csv` string to your converter with the settings at the top of the file.
2. Compare the parsed result with `expected`. Keep row order and string values, including blanks. Ignore the order of object keys.
3. Check that your comparison rejects `broken`. This deliberately incorrect result shows what the test catches. For instance, the first case turns the string `"000042"` into the number `42`.

For repeatable builds, [save a copy](docs/cases.json) in your project. The file uses format version 1.

## See two broken conversions

[Download the full project](https://github.com/usermax83/csv-json-replay/archive/refs/heads/main.zip), extract it and open a terminal in the folder containing `replay.py`. With Python 3.10 or newer, run this command.

```sh
python replay.py demo
```

The [demo outputs](demo/) contain two deliberate mistakes. The converter treated a product code as a number and split a quoted note into two records. Both files are valid JSON.

```text
PASS empty.json
FAIL identifiers.json  row 1 'sku' expected '000042', got 42
FAIL lines.json  expected 1 row, got 2
PASS quotes.json
PASS unicode.json
3/5 cases passed
```

The demo exits with code 1 so a build can catch either change. To see all five pass, make a copy of the `demo` folder called `fixed`. In that copy, replace just `identifiers.json` and `lines.json` with the matching files from `cases/` and run `python replay.py fixed`.

## Try a file without Python

[Download the five checks (.zip)](https://github.com/usermax83/csv-json-replay/releases/download/v1.0.0/csv-json-five-checks.zip) and open [START-HERE.txt](START-HERE.txt). The download contains only text, CSV and JSON. Try `lines.csv` first. The converter should keep both lines of the note in one record.

## Compare five outputs with Python

1. Create an empty folder called `actual` next to `cases`.
2. Convert each CSV with the first row as headers. Select comma, UTF-8 and text values. Turn off automatic type inference. Keep empty cells as empty strings.
3. Save the five results in `actual` as `empty.json`, `identifiers.json`, `lines.json`, `quotes.json` and `unicode.json`.
4. Run this from the project directory with Python 3.10 or newer.

```sh
python replay.py actual
```

The script reads local files only. It prints the first mismatch in each case, ignores JSON formatting and key order, and checks the order of rows. It rejects duplicate JSON keys and files over 1 MB. It checks only the five named files. Exit codes are 0 for a match, 1 for a failed case and 2 for a usage error.

A mismatch tells you where the output differs from the text-preserving settings. Some products intentionally convert numbers or omit blanks. Confirm the expected behavior before reporting a defect.

Run `python -m unittest -v` to verify the kit against Python's CSV parser and intentionally damaged test outputs. To check the browser comparison logic and confirm its fixtures match the same CSV and JSON files, run `node --test test_browser.cjs` with Node.js 22 or newer. No packages, logins or service keys are needed.

## Custom conversion checks

The free kit covers five common cases. For a release check tailored to one public CSV-to-JSON workflow, the **US$95 pilot** includes 12 agreed test inputs, expected results, observed differences with reproduction steps and one retest of the affected cases. Testing uses Codex and fictional data. You keep the test files for future releases.

[**Request a release check**](https://docs.google.com/forms/d/e/1FAIpQLSdBUMhstVC1gKmJUP10W-483tx7zSbwtMHOUyTbP5qHOlCodg/viewform) through our short Google Form. Enter your reply address and the public converter URL. We’ll email you the proposed checks so you can decide whether to proceed. The inquiry is free. We use Codex to review requests and reply. Your answers stay out of public GitHub issues.

Prefer a [public discussion on GitHub](https://github.com/usermax83/csv-json-replay/issues/new?template=scope.md)? Share just the public tool URL and the behavior you want to preserve. Keep contact details out of public threads. For either route, leave out customer files, private links, credentials and payment information.
