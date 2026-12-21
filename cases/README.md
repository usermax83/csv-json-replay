# CSV to JSON examples

All values are text. Each CSV has a header row. The corresponding JSON contains one object per data row, using the header names as keys. Preserve row order and the exact text of every field.

| Case | What to check |
| --- | --- |
| quotes | Commas and escaped quotes remain inside their fields. |
| lines | The line break stays inside one field and does not create another row. |
| identifiers | The 18-digit identifier and leading zeros remain intact. |
| unicode | Hebrew, Arabic, Japanese and Greek text survive UTF-8 conversion. |
| empty | An empty field stays an empty string and differs from the text `0`. |

Convert each CSV using UTF-8 and a standard comma-separated parser. Compare the resulting JSON with the matching file. Compare values and row order, ignoring JSON whitespace and object key order. Do not infer numeric or null types.
