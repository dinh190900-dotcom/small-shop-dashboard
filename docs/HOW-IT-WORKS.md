# How it works

```
samples/   three invented shops, their untidy files and their clean files
clean/     the cleaning: tools.py for all shops, one script for each shop, book.py writes the result
src/       the dashboards: read-shop.js reads, numbers.js and stock.js calculate, findings.js puts it into words,
           charts.js draws, pages/ has one file for each dashboard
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

| Number           | Rule                                                                                                                                                                                                                                                                         |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Net sales        | Quantity times price, less refunds                                                                                                                                                                                                                                           |
| Gross profit     | Net sales less the cost of the goods in them, at the price of the last delivery before each sale. Waste, wages, rent and tax are not taken off. Sales with an unknown cost are left out, and the page says so                                                                |
| Beside last year | The same dates a year earlier. A week is compared with the week 364 days before, so the weekdays match. When the weekdays of a month change the result, the page adds a line about it                                                                                        |
| Green or red     | Only when the change is more than chance: 1.3 times the square root of all squared differences between single receipts and their average, in both times. Otherwise the change is grey, and the page says that it can be chance. A change below 2% is called “about the same” |
| Why it changed   | Customers: change in receipts times last year's profit on a receipt. Spend: change in the average receipt at last year's margin. Margin: the rest. The three add up to the change                                                                                            |
| Stock on hand    | Bought, less what the sold products used, less waste. A stock count replaces everything before it                                                                                                                                                                            |
| Usual use        | Average of the last 28 days that had stock, without the five days before a big day. One day counts for at most three times the middle day                                                                                                                                    |
| Lasts            | Stock that sells before its date, divided by usual use                                                                                                                                                                                                                       |
| Order            | When stock is less than the use of the delivery time and one day, and a margin for busy days (1.28 times the spread). Enough for the delivery time and two weeks, but never more than the goods keep, and less when last year's sales fell in the weeks after                |
| Big day          | What went on the same last days a year ago, day by day, less what is here and still good then. The larger of this and the usual order counts, never both                                                                                                                     |
| Price rise       | The latest delivery against the middle price of two to six months ago, when it costs more than 0.5% of a month's sales                                                                                                                                                       |
| Hardly sells     | Not sold for 60 days, or enough for more than 180 days, and last year's next half year would not use it up either. If it would, the goods wait for their season                                                                                                              |

Days after the last sale are not counted as bad days: the pages stop at the last day in the file and say so. A usual closing day is no gap.

## Limits

- Orders are a starting point, not an order. The page does not know about weather, a new menu or a closed week.
- Orders that are already on the way are not in the file, so take them off the advice.
- The advice was tried on invented shops only. In the test year the café could not serve 1.6% of what was wanted and threw away 7.8%, the flower shop 6.7% and 12.6%, the clothes shop 3.9% and nothing.
- Sales are followed by the hour, not by the minute, and all days count the same when the usual use is worked out.
- Old `.xls`, `.csv` and password-protected files must be saved as `.xlsx` first.
