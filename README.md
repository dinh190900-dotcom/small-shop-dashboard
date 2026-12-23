# Small shop dashboard

A messy Excel file goes in. A clean one comes out, and four short dashboards show what the shop needs to know.

![Today, for a clothes shop](docs/today.png)

It works for any small shop. The same pages, with no change to the code, reads three invented shops that have little in common:

| Shop                       | What makes it different                                   | What was wrong with its file                                                                        |
| -------------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| **Catnap Coffee**, a café  | Drinks are made from ingredients. Milk goes off           | One tab a month, a total under every day, many spellings, `500 g` beside `0.5kg`, sales typed twice |
| **Stem & Ribbon**, flowers | Stock lasts a week. Valentine’s Day sells for a month     | Dates without a year, written once a day, `8 x 20`, notes between the rows, bills entered twice     |
| **Plain Thread**, clothes  | Sizes and colours. Nothing goes off, but things come back | Two tills that overlap for a week, refunds kept apart, sizes spread over columns, test sales        |

## Try it

**Before and after cleaning, side by side:** [café](https://dinh190900-dotcom.github.io/small-shop-dashboard/cleaning.html#cafe) · [flower shop](https://dinh190900-dotcom.github.io/small-shop-dashboard/cleaning.html#flowers) · [clothes shop](https://dinh190900-dotcom.github.io/small-shop-dashboard/cleaning.html#clothes)

**The dashboards:** [café](https://dinh190900-dotcom.github.io/small-shop-dashboard/#cafe/today) · [flower shop](https://dinh190900-dotcom.github.io/small-shop-dashboard/#flowers/today) · [clothes shop](https://dinh190900-dotcom.github.io/small-shop-dashboard/#clothes/today). A file that you open there is read in your browser and sent to nobody.

**On your computer:** open `dist/index.html`. Nothing needs to be installed. Choose a shop at the top, or open your own `.xlsx` file: start from [`samples/template.xlsx`](samples/template.xlsx).

The page reads the Excel file itself. Change a number in Excel, save, open the file again, and everything is worked out anew. The file stays on your computer.

## Four dashboards, four questions

| Dashboard    | The question                            | How it answers                                                                                                                                                          |
| ------------ | --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Today**    | What should I do next?                  | One job with its cost, its gain and its risk, or none. Then at most five small things, the last eight weeks beside last year, and what to order                         |
| **Sales**    | Do we earn more or less, and why?       | Net sales and gross profit by week, month or quarter beside last year, whether customers, spending or margin made the difference, and what is left after rent and wages |
| **Products** | What earns the money, and what changed? | Every product by gross profit, with its change on last year. Choose one to see its months, returns and sizes that are sold out                                          |
| **Stock**    | What to buy, and what to stop buying?   | How many days the goods last, against the days a delivery takes. One order amount for each item, with the next big day already in it                                    |

The one job on Today is never a guess dressed up as a fact. What is counted is said, why it happened is asked, and the sums can be opened and redone by hand. When nothing is worth doing, it says so. The rules, and two that were dropped because they were wrong too often, are in [How it works](docs/HOW-IT-WORKS.md#what-to-do-next).

They lead into each other: “Sales are 18% below last year” on Today opens Sales, which shows that fewer customers came. From there it is one step to the wool jumper, whose middle size has been sold out for 37 days.

A part with nothing to say is not shown. A clothes shop never sees goods past their date. Every page prints on one sheet of A4.

| Sales                    | Products                       | Stock                    |
| ------------------------ | ------------------------------ | ------------------------ |
| ![Sales](docs/sales.png) | ![Products](docs/products.png) | ![Stock](docs/stock.png) |

## How the files are cleaned

[![Rows of the old file beside the clean ones](docs/cleaning.png)](https://dinh190900-dotcom.github.io/small-shop-dashboard/cleaning.html)

| Shop         | The old file says      | What was wrong                                                                       | What is true |
| ------------ | ---------------------- | ------------------------------------------------------------------------------------ | ------------ |
| Café         | $207,183.50 of sales   | 446 totals between the sales, 64 sales typed twice                                   | $103,430.00  |
| Flower shop  | £45,967.62 of bills    | 18 deliveries entered twice                                                          | £45,152.75   |
| Clothes shop | €381,084.00 in 2 tills | 8 test sales, 99 sales in both tills, refunds kept apart, one code nobody recognises | €273,727.00  |

The rows, sums and counts on [that page](https://dinh190900-dotcom.github.io/small-shop-dashboard/cleaning.html) come from `npm run compare`. Every line of sales in the old files is either in the clean file or left out for a named reason.

Each shop has one short script in [`clean/`](clean) with its own list of spellings, so a person can check every decision. Every clean file has:

- **Changes**: what was repaired, how often, and one example before and after
- **Questions**: what only the owner can answer, and what was used until then. Nothing is guessed in silence
- **Months**: the main totals as Excel formulas, for people who prefer to stay in Excel

More in [How it works](docs/HOW-IT-WORKS.md).

## How the numbers were checked

- The invented shops are known exactly, so each cleaned sale, delivery and loss is compared with the true one, row by row. The rows that became questions are compared without their price.
- The order advice was followed day by day for a year in each invented shop: `node tests/backtest.js`. Between 2% and 7% of what people wanted could not be sold.
- What to do next was replayed for every day of the autumn, and tried on some sixty more invented shops: closed for three weeks, open for one month, one customer who bought fifty, no sizes, no dates.
- Every monthly total, stock level and best-before date is worked out a second time in Python, in another way, and must agree to the cent. The changes of the products add up to the change of the shop, for every week, month and quarter.
- The pages are tested in Chromium from 320 to 1920 px, also with larger text. They have not been tested in Safari, Firefox or on real phones.

```
pip install openpyxl
npm install
npm test
```

To make the samples again: `python samples/make.py`, then `python clean/run.py`. Open and save each clean file once in Excel or LibreOffice, so that the formulas on the sheet Months get their values.

## About

The shops, their sales and their suppliers are invented. Made with the help of AI tools. The font is Be Vietnam Pro, under the SIL Open Font License in `src/fonts/licence/`.
