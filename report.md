# A second price replaces the first

**Anonymized example · 21 December 2026**

This report shows how to test a converter for lost values. The observations come from one public tool in the Codex in-app browser. Its name and URL are omitted from this public example. Other converters may handle the same input differently. All data is fictional.

## Reproduce

Choose CSV to JSON, set the delimiter to comma, use the first row as headers and turn off type inference. Paste these two lines, run the conversion and count the price values in the JSON preview.

```csv
sku,price,price
MUG-01,12.50,10.00
```

The converter reported success and showed one price. A downstream consumer could use the discounted amount as the only price, with no indication that the list price was present.

```json
[{ "sku": "MUG-01", "price": "10.00" }]
```

## Isolate the cause

| Change | Observed preview |
| --- | --- |
| Leave both headers as `price` and enable type inference | One price, numeric `10` |
| Keep inference on and rename the last header to `list_price` | Both prices, numeric `12.5` and `10` |
| Use `sku,sku,sku_2` with values `RED,GREEN,BLUE` and inference off | Only `GREEN` and `BLUE` remain |

The second case changes only a header. Its label is a test value. A real import needs the spreadsheet owner to identify what each price means.

## Acceptance check

When two headers match, ask the user to rename them before export or show a clear mapping that preserves every value under a unique key. If suffixes are added automatically, check for existing suffixed names too. Re-run all three cases and verify the unrelated columns remain intact.

The five [baseline cases](cases/) matched the expected output in text mode on this same converter. They have unique headers. This separate check covers a policy choice that a single reference JSON file cannot settle for every tool.
