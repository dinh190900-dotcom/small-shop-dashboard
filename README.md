# Small shop dashboard

A messy Excel file goes in. A clean one comes out, and one page shows what the shop needs today.

![The dashboard of a café](docs/cafe.png)

It works for any small shop. The same page, with no change to the code, reads three invented shops that have little in common:

| Shop                       | What makes it different                                   | What was wrong with its file                                                                        |
| -------------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| **Catnap Coffee**, a café  | Drinks are made from ingredients. Milk goes off           | One tab a month, a total under every day, many spellings, `500 g` beside `0.5kg`, sales typed twice |
| **Stem & Ribbon**, flowers | Stock lasts a week. Valentine’s Day sells for a month     | Dates without a year, written once a day, `8 x 20`, notes between the rows, bills entered twice     |
| **Plain Thread**, clothes  | Sizes and colours. Nothing goes off, but things come back | Two tills that overlap for a week, refunds kept apart, sizes spread over columns, test sales        |

## Try it

Open `dist/index.html`. Nothing needs to be installed. Choose a shop at the top, or open your own `.xlsx` file: start from [`samples/template.xlsx`](samples/template.xlsx).

The page reads the Excel file itself. Change a number in Excel, save, open the file again, and everything is worked out anew. The file stays on your computer.

## What it shows

- **To do today**: at most five lines, the most urgent first
- **Money**: revenue and money spent on goods by month or quarter, compared with the same days a year ago
- **Stock on hand**: how long it lasts, what is close to its best-before date, what to order and about how much
- **What sells**, what is kept after paying for the goods, and the busiest hours
- **Losses and warnings**: goods thrown away, returns, suppliers’ higher prices, slow stock
- **The next big day**: what went a year ago, and what is still missing
- **Rows to check**: strange prices, double entries, dates in the future

A part with nothing to say is not shown. A clothes shop never sees “best before”.

| Flowers                              | Clothes                               |
| ------------------------------------ | ------------------------------------- |
| ![The flower shop](docs/flowers.png) | ![The clothes shop](docs/clothes.png) |

## How the files are cleaned

Each shop has one short script in [`clean/`](clean) with its own list of spellings, so a person can check every decision. Every clean file has:

- **Changes**: what was repaired, how often, and one example before and after
- **Questions**: what only the owner can answer, and what was used until then. Nothing is guessed in silence
- **Months**: the main totals as Excel formulas, for people who prefer to stay in Excel

More in [How it works](docs/HOW-IT-WORKS.md).

## How the numbers were checked

- The invented shops are known exactly, so each cleaned sale, delivery and loss is compared with the true one, row by row. The rows that became questions are compared without their price.
- Every monthly total, stock level and best-before date is worked out a second time in Python, in another way, and must agree to the cent.
- The page is tested in Chromium from 320 to 1920 px, also with larger text. It has not been tested in Safari, Firefox or on real phones.

```
pip install openpyxl
npm install
npm test
```

To make the samples again: `python samples/make.py`, then `python clean/run.py`. Open and save each clean file once in Excel or LibreOffice, so that the formulas on the sheet Months get their values.

## About

The shops, their sales and their suppliers are invented. Made with the help of AI tools. Fonts are Bellefair and Be Vietnam Pro, under the SIL Open Font License in `src/fonts/licence/`.
