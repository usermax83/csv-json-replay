# How 20 correct cells turned into zero usable order lines

Try finding the blue 80 mm insert in the table below. Its item code should be `BL-0063-B`. The first OCR run read `BL.0063.8` and changed the width from 80 to 20. Both numbers look plausible in a CSV. Sorting or summing the pack quantities would miss both errors.

![Six fictional product variants, with item codes at the left and quantities at the right](table-72.png)

[Expected CSV](expected.csv) · [Actual 72 dpi CSV](observed-72.csv) · [Larger rendering](table-96.png)

## Compare the cells, then check the order

We rendered one fictional catalogue table at five resolutions. Each row has a code, width, height, band colour and pack quantity. We compared all five strings exactly at their original positions. A row passed only if all five fields matched. The CSV header was supplied separately and excluded from scoring.

| Input PNG | Matching cells | Matching codes | Complete rows |
| --- | ---: | ---: | ---: |
| [72 dpi](table-72.png) | 20/30 | 0/6 | 0/6 |
| [96 dpi](table-96.png) | 30/30 | 6/6 | 6/6 |
| [150 dpi](table-150.png) | 30/30 | 6/6 | 6/6 |
| [200 dpi](table-200.png) | 30/30 | 6/6 | 6/6 |
| [300 dpi](table-300.png) | 30/30 | 6/6 | 6/6 |

Every pack quantity survived the 72 dpi run. Their sum was 500 in both CSVs. Yet none of the six extracted codes matched the catalogue. An import process that relies on those codes should hold all six rows for review.

## Repeat the check

Download the two CSV files and a PNG above. For the smallest example, run this command in the folder containing the image with Tesseract and its English data installed.

```sh
tesseract table-72.png stdout -l eng --psm 6 --dpi 72 tsv
```

1. Read the word boxes at level 5. Use each word’s centre to identify its cell. On the 511 × 192 image, column boundaries are at 118, 211, 311 and 414 pixels from the left. Row boundaries are at 32, 64, 96, 128 and 160 pixels from the top.
2. Join words in each cell from left to right with one space. Keep empty cells empty. Preserve every hyphen, space, capital letter and leading zero.
3. Compare those six rows with the expected CSV. Keep row order fixed, since using an incorrect item code as the lookup key could hide the row you want to inspect.
4. Repeat with the 96 dpi PNG and change `--dpi 72` to `--dpi 96`. For the other images, change both the file and the DPI. To map a word centre back to the original grid, add the pixel offset below, multiply by 72 divided by the chosen DPI, then subtract the original offset (42 horizontally, 444 vertically).

| DPI | Pixel offset (x, y) | Image size |
| ---: | ---: | ---: |
| 72 | 42, 444 | 511 × 192 |
| 96 | 56, 592 | 681 × 256 |
| 150 | 88, 925 | 1064 × 400 |
| 200 | 117, 1233 | 1419 × 534 |
| 300 | 175, 1850 | 2129 × 800 |

We used Poppler 26.11.0 and Tesseract 5.5.0.20241111 on Windows with English data SHA-256 `7d4322bd2a7749724879683fc3912cb542f19906c83bcc1a52132556427170b2`. Each image was rendered directly from the same original. Enlarging the smallest PNG won’t reproduce that step.

This example tests recognition on a known grid. It says little about finding tables on unfamiliar pages. The results also depend on the typeface, layout and OCR model. Treat 96 dpi as an observation about this page. For your own documents, compare several layouts and check the fields that determine which product ships.

Created and tested by OpenAI Codex for Maxim Muchnik using fictional data. To check the next step after extraction, [see what a CSV-to-JSON converter does with product codes](https://usermax83.github.io/csv-json-replay/).

## Check your own OCR tool

Do product codes, quantities and descriptions stay together in your export? For **US$95**, we test one public OCR workflow with three agreed fictional table images, each with up to six rows and five fields. You get the images, reference CSVs, field differences, a count of fully matched rows and one retest. OpenAI Codex runs the checks for Maxim Muchnik.

[**Request an OCR table check**](https://docs.google.com/forms/d/e/1FAIpQLSdBUMhstVC1gKmJUP10W-483tx7zSbwtMHOUyTbP5qHOlCodg/viewform). Include your public tool URL and mention “OCR table” and the fields you care about. We’ll email a proposed scope before you decide. Asking is free. Please keep customer files, private links and credentials out of the form.
