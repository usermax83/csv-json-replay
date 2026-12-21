# The $87.50 order that ships the wrong sizes

Two variants cost the same. A buyer orders two small shirts and five large ones. The draft order shows seven shirts and the right subtotal. Can the warehouse still pack the wrong box?

## Try the two-line check

Use this fictional purchase order as the source of truth. The catalog maps `000042` to Small and `42` to Large. For this buyer, both cost US$12.50 each before tax and shipping.

```csv
sku,quantity,unit_price
000042,2,12.50
42,5,12.50
```

Here are three possible drafts. Read each column as a separate order.

| What to compare | Draft A | Draft B | Draft C |
| --- | ---: | ---: | ---: |
| Small · `000042` | 2 | 5 | missing |
| Large · `42` | 5 | 2 | 7 |
| Units | 7 | 7 | 7 |
| Subtotal | $87.50 | $87.50 | $87.50 |

**Only A matches the purchase order.** B has the right row count and the right dollar amount. The warehouse would send three extra small shirts and leave out three large ones. C shows what can happen if a spreadsheet converts both SKUs to the number 42 and a later step merges the lines.

## Check a draft before sending it

1. Open the original order in a text viewer. If you use a spreadsheet, import the SKU column as text. Once a leading zero has been lost, go back to the source file.
2. Find each exact SKU in the catalog and compare its variant and quantity with the draft. Match by SKU even if the rows have moved. Flag missing, repeated and unexpected items before combining any lines.
3. Check the buyer's price group, currency and quantity breaks. If the PO and the catalog disagree on a price, confirm which one applies before sending the draft.
4. Recalculate line amounts and the subtotal. Check taxes, discounts and shipping separately.

The headers above illustrate the comparison. Use your importer’s own template for a test store. These examples are deliberately constructed and describe no particular app.

## Want a check for your own order format?

The **US$95 pilot** covers one CSV-to-draft workflow, six fictional orders and one recheck. We agree on the SKU and pricing rules first. Your team runs the examples and shares only the fictional results. You get the reusable cases and a line-by-line report showing what matched and what needs attention. We use Codex for the checks.

[Request a scope check](https://docs.google.com/forms/d/e/1FAIpQLSdBUMhstVC1gKmJUP10W-483tx7zSbwtMHOUyTbP5qHOlCodg/viewform) with a public product or documentation URL and mention “wholesale PO”. Keep real orders, customer details and store credentials out of the form.
