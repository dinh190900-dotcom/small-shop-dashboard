# How it works

```
samples/   three invented shops, their untidy files and their clean files
clean/     the cleaning: tools.py for all shops, one script for each shop, book.py writes the result
src/       the dashboard: read-shop.js reads, numbers.js calculates, dashboard.js draws
tests/     cleaned rows against the truth, totals against a second calculation, the page in a browser
dist/      the finished page
```

## The Excel file

Sheets and columns are found by name, in any order. Only **Sales** and **Purchases** are needed.

| Sheet         | Columns (**needed**)                                                  |
| ------------- | --------------------------------------------------------------------- |
| Settings      | Shop, currency, today, and three limits for warnings                  |
| **Sales**     | **Date**, Time, Receipt, **Product**, Option, **Quantity**, **Price** |
| **Purchases** | **Date**, **Item**, **Amount**, **Cost**, Supplier, Best before       |
| Products      | **Product**, Option, Group, Price                                     |
| Items         | **Item**, Unit, Supplier, Days to deliver                             |
| Recipes       | **Product**, Option, **Item**, **Amount for one**                     |
| Waste         | **Date**, **Item**, **Amount**, Reason                                |
| Stock counts  | **Date**, **Item**, **Counted**                                       |
| Events        | **Date**, **Event**                                                   |

A product without a recipe is sold as it was bought: “Rain jacket” with the option “Navy, L” is the item “Rain jacket, Navy, L”. A sale below zero is a refund, and the goods go back on the shelf.

## How the numbers are worked out

| Number           | Rule                                                                                                                                           |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Stock on hand    | Bought, less what the sold products used, less waste. A stock count replaces everything before it                                              |
| Usual use        | Average of the last 28 days that had stock. Days without stock are left out, because nobody could buy                                          |
| Lasts            | Stock divided by usual use                                                                                                                     |
| Best before      | Old goods are used first, so what is left belongs to the newest deliveries                                                                     |
| Left over        | What the usual sales will not use before the date                                                                                              |
| Order            | When stock ends less than two days after a delivery could come. Enough for the delivery time and two weeks, but never more than the goods keep |
| Kept after goods | Revenue less the cost of the goods in it, at the price of the last delivery before each sale. Rent, wages and tax are not included             |
| Price rise       | The latest delivery against the last one at least 60 days ago                                                                                  |
| Slow stock       | Not sold for 60 days, or enough for more than 180 days. The first limit can be changed                                                         |
| Next big day     | An event in the next 30 days, against the same last days before it a year ago                                                                  |

Compared times always have the same number of days: 1 to 20 December against 1 to 20 December. A file younger than a year is compared with the month or quarter before.

## Limits

- Orders are a starting point, not an order. The page does not know about weather, a new menu or a closed week.
- Sales are followed by the hour, not by the minute, and all days count the same when the usual use is worked out.
- Old `.xls`, `.csv` and password-protected files must be saved as `.xlsx` first.
