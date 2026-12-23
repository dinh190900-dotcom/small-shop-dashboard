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

| Sheet         | Columns (**needed**)                                                              |
| ------------- | --------------------------------------------------------------------------------- |
| Settings      | Shop, currency, today, the sales tax in the prices, and three limits for warnings |
| **Sales**     | **Date**, Time, Receipt, **Product**, Option, **Quantity**, **Price**             |
| **Purchases** | **Date**, **Item**, **Amount**, **Cost**, Supplier, Best before                   |
| Products      | **Product**, Option, Group, Price                                                 |
| Items         | **Item**, Unit, Supplier, Days to deliver                                         |
| Recipes       | **Product**, Option, **Item**, **Amount for one**                                 |
| Waste         | **Date**, **Item**, **Amount**, Reason                                            |
| Stock counts  | **Date**, **Item**, **Counted**                                                   |
| Costs         | **Cost**, **A month**                                                             |
| Events        | **Date**, **Event**                                                               |

A product without a recipe is sold as it was bought: “Rain jacket” with the option “Navy, L” is the item “Rain jacket, Navy, L”. A sale below zero is a refund, and the goods go back on the shelf.

## How the numbers are worked out

| Number                  | Rule                                                                                                                                                                                                                                                                                                           |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Net sales               | Quantity times price, less refunds                                                                                                                                                                                                                                                                             |
| Gross profit            | Net sales less the cost of the goods in them, at the price of the last delivery before each sale. Waste, wages, rent and tax are not taken off. Sales with an unknown cost are left out, and the page says so                                                                                                  |
| After all costs         | Gross profit of a month or quarter, less what was thrown away, less the sheet Costs for the whole of it. Before the end of the month: the day that paid them, or what is still missing. Tax on the profit is not taken off                                                                                     |
| Sales tax               | Taken out of every price when the sheet Settings gives a rate. Without a rate the prices are used as they are, and “About this file” says so                                                                                                                                                                   |
| Beside last year        | The same dates a year earlier. A week is compared with the week 364 days before, so the weekdays match. When the weekdays of a month change the result, the page adds a line about it                                                                                                                          |
| Green or red            | Only when the change is more than chance: 1.3 times the square root of all squared differences between single receipts and their average, in both times. Otherwise the change is grey, and the page says that it can be chance. A change below 2% is called “about the same”                                   |
| Why it changed          | Customers: change in receipts times last year's profit on a receipt. Spend: change in the average receipt at last year's margin. Margin: the rest. The three add up to the change                                                                                                                              |
| Stock on hand           | Bought, less what the sold products used, less waste. A stock count replaces everything before it                                                                                                                                                                                                              |
| Usual use               | Average of the last 28 days that had stock, without the five days before a big day. One day counts for at most three times the middle day                                                                                                                                                                      |
| Lasts                   | Stock that sells before its date, divided by usual use                                                                                                                                                                                                                                                         |
| Order                   | When stock is less than the use of the delivery time and one day, and a margin for busy days (1.28 times the spread). Enough for the delivery time and two weeks, but never more than the goods keep, and less when last year's sales fell in the weeks after. Rounded to the packs the shop has always bought |
| Big day                 | What went on the same last days a year ago, day by day, less what is here and still good then. The larger of this and the usual order counts, never both. One sale that was more than a quarter of all is left out, and said. The page speaks up a week before the last day to order                           |
| Price rise              | The latest delivery against the middle price of two to six months ago, when it costs more than 0.5% of a month's sales                                                                                                                                                                                         |
| End of a season         | For goods that hardly sell for 60 days after it. What is here, less last year's sales until the season ends, at the pace of this year when it is slower. Orders not yet here are not counted                                                                                                                   |
| By the end of the month | What was sold so far and what the remaining days brought last year. In the six months that could be tried, from the 15th on, it was up to 11% off                                                                                                                                                              |
| Hardly sells            | Not sold for 60 days, or enough for more than 180 days, and last year's next half year would not use it up either. If it would, the goods wait for their season                                                                                                                                                |

Days after the last sale are not counted as bad days: the pages stop at the last day in the file and say so. A usual closing day is no gap.

## What to do next

Today opens with one job, or with none. Four fixed rules look for it. Each needs a fact that the owner can check on paper.

| Rule        | It speaks when                                                                                                                                                | What it cannot know, so it asks    |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Left off    | A size that sells was not in the last deliveries, while at least half of the other sizes were, and it will be sold out before a new one can come              | Did you stop it? Is it on its way? |
| Big day     | A day on the sheet Events needs more than a usual order, there is less than 60% of what it took last year, and an order still arrives in time                 | Is the next delivery already big?  |
| Dearer      | A named supplier asked more on two deliveries or more. One bill can be a mistake. Not in the week before a big day                                            | Did they say why, and until when?  |
| Quiet hours | The first or last two hours of the day leave under 40% of a usual hour, and nobody came on 15% of the days. Only a question, shown when there is nothing else | Is someone paid only for it?       |

- **How much of a left-off size:** last year's sales in the weeks the order is for, times the pace of this year. The pace is the lower of two: how the other sizes sell, and how the size itself sold until it ran out. Days on which the shop was closed in one of the years are left out. Rounded down to whole packs, because what is left over has to be sold off. Without last year, only for two weeks.
- **Money both ways:** every card says what the order costs, what stays if all of it sells, and what happens if it does not. An order that leaves less than a tenth of its cost is not suggested, and nothing is that is worth less than half a day's gross profit in four weeks.
- **Nothing** is an answer too. It says what it rests on and what could not be checked. When the file is more than six days old, there is no advice at all.
- **Answers** stay in the browser, for each item. The lists follow them. After “I’ll order” there is a message to send to each supplier. After “Someone is paid” the page asks for an hour’s pay and finishes the sum. On the day to look again, the page says what was bought and sold since. It does not claim that the advice was the reason.

Two rules were tried and dropped. “Too much stock” was wrong 21 times in 24, because the goods were waiting for their season. “Too much is thrown away” was wrong 4 times in 7.

## Limits

- Orders are a starting point, not an order. The page does not know about weather, a new menu or a closed week.
- Orders that are already on the way are not in the file, so take them off the advice.
- The advice was tried on invented shops only, with one autumn to learn from, and the thresholds were chosen by looking at that autumn. In the test year the café could not serve 1.8% of what was wanted and threw away 1.6%, the flower shop 6.5% and 5.8%, the clothes shop 4.1% and nothing.
- One year is little to compare with. A card says so.
- Sales are followed by the hour, not by the minute, and all days count the same when the usual use is worked out.
- Old `.xls`, `.csv` and password-protected files must be saved as `.xlsx` first.
