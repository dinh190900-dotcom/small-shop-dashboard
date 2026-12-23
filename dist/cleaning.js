(() => {
  // samples/compare.json
  var compare_default = {
    cafe: {
      name: "Catnap Coffee",
      currency: "$",
      money: {
        before: 207183.5,
        steps: [
          [
            "Totals written between the sales",
            -103430
          ],
          [
            "Sales typed twice",
            -323.5
          ]
        ],
        after: 103430
      },
      lines: {
        all: 21762,
        kept: 21252,
        out: [
          [
            "Totals written between the sales",
            446
          ],
          [
            "Sales typed twice",
            64
          ]
        ]
      },
      tables: [
        {
          title: "Totals between the sales, a sale typed twice, and misspelled names",
          sheet: "Nov 2025",
          first: 67,
          last: 80,
          old: [
            "date",
            "time",
            "rcpt",
            "product",
            "how many",
            "price each",
            "total"
          ],
          new: [
            "Date",
            "Time",
            "Receipt",
            "Product",
            "Quantity",
            "Price"
          ],
          rows: [
            {
              row: 67,
              old: [
                [
                  "01/11/2025",
                  true
                ],
                [
                  "19:38",
                  false
                ],
                [
                  "R1892",
                  false
                ],
                [
                  "Cinnamon late",
                  true
                ],
                [
                  "1",
                  false
                ],
                [
                  "$5.00",
                  true
                ],
                [
                  "5",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Nov 2025",
                    true
                  ],
                  [
                    "19:38",
                    false
                  ],
                  [
                    "R1892",
                    false
                  ],
                  [
                    "Cinnamon latte",
                    true
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "5.00",
                    true
                  ]
                ]
              ]
            },
            {
              row: 68,
              old: [
                [
                  "01/11/2025",
                  true
                ],
                [
                  "19:38",
                  false
                ],
                [
                  "R1892",
                  false
                ],
                [
                  "Pour-over",
                  false
                ],
                [
                  "1",
                  false
                ],
                [
                  "5",
                  false
                ],
                [
                  "5",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Nov 2025",
                    true
                  ],
                  [
                    "19:38",
                    false
                  ],
                  [
                    "R1892",
                    false
                  ],
                  [
                    "Pour-over",
                    false
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "5.00",
                    false
                  ]
                ]
              ]
            },
            {
              row: 69,
              old: [
                [
                  "01/11/2025",
                  true
                ],
                [
                  "19:40",
                  false
                ],
                [
                  "R1893",
                  false
                ],
                [
                  "Late",
                  true
                ],
                [
                  "x1",
                  true
                ],
                [
                  "4.5",
                  false
                ],
                [
                  "4.5",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Nov 2025",
                    true
                  ],
                  [
                    "19:40",
                    false
                  ],
                  [
                    "R1893",
                    false
                  ],
                  [
                    "Latte",
                    true
                  ],
                  [
                    "1",
                    true
                  ],
                  [
                    "4.50",
                    false
                  ]
                ]
              ]
            },
            {
              row: 70,
              old: [
                [
                  "01/11/2025",
                  false
                ],
                [
                  "19:40",
                  false
                ],
                [
                  "R1893",
                  false
                ],
                [
                  "Late",
                  false
                ],
                [
                  "x1",
                  false
                ],
                [
                  "4.5",
                  false
                ],
                [
                  "4.5",
                  false
                ]
              ],
              why: "The same sale again",
              new: []
            },
            {
              row: 71,
              old: [
                [
                  "01/11/2025",
                  true
                ],
                [
                  "19:40",
                  false
                ],
                [
                  "R1893",
                  false
                ],
                [
                  "Cinamon latte",
                  true
                ],
                [
                  "1",
                  false
                ],
                [
                  "$5.00",
                  true
                ],
                [
                  "5",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Nov 2025",
                    true
                  ],
                  [
                    "19:40",
                    false
                  ],
                  [
                    "R1893",
                    false
                  ],
                  [
                    "Cinnamon latte",
                    true
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "5.00",
                    true
                  ]
                ]
              ]
            },
            {
              row: 72,
              old: [
                [
                  "01/11/2025",
                  true
                ],
                [
                  "20:10",
                  false
                ],
                [
                  "R1894",
                  false
                ],
                [
                  "LATTE ",
                  true
                ],
                [
                  "1",
                  false
                ],
                [
                  "4.5",
                  false
                ],
                [
                  "4.5",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Nov 2025",
                    true
                  ],
                  [
                    "20:10",
                    false
                  ],
                  [
                    "R1894",
                    false
                  ],
                  [
                    "Latte",
                    true
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "4.50",
                    false
                  ]
                ]
              ]
            },
            {
              row: 73,
              old: [
                [
                  "01/11/2025",
                  true
                ],
                [
                  "20:10",
                  false
                ],
                [
                  "R1894",
                  false
                ],
                [
                  "Biscuits (cat)",
                  true
                ],
                [
                  "1",
                  false
                ],
                [
                  "4",
                  false
                ],
                [
                  "4",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Nov 2025",
                    true
                  ],
                  [
                    "20:10",
                    false
                  ],
                  [
                    "R1894",
                    false
                  ],
                  [
                    "Cat biscuits",
                    true
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "4.00",
                    false
                  ]
                ]
              ]
            },
            {
              row: 74,
              old: [
                [
                  "01/11/2025",
                  true
                ],
                [
                  "20:29",
                  false
                ],
                [
                  "R1895",
                  false
                ],
                [
                  "matcha",
                  true
                ],
                [
                  "1",
                  false
                ],
                [
                  "5.5",
                  false
                ],
                [
                  "5.5",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Nov 2025",
                    true
                  ],
                  [
                    "20:29",
                    false
                  ],
                  [
                    "R1895",
                    false
                  ],
                  [
                    "Iced matcha latte",
                    true
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "5.50",
                    false
                  ]
                ]
              ]
            },
            {
              row: 75,
              old: [
                [
                  "01/11/2025",
                  true
                ],
                [
                  "21:02",
                  false
                ],
                [
                  "R1896",
                  false
                ],
                [
                  "Latte",
                  false
                ],
                [
                  "1",
                  false
                ],
                [
                  "4.5",
                  false
                ],
                [
                  "4.5",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Nov 2025",
                    true
                  ],
                  [
                    "21:02",
                    false
                  ],
                  [
                    "R1896",
                    false
                  ],
                  [
                    "Latte",
                    false
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "4.50",
                    false
                  ]
                ]
              ]
            },
            {
              row: 76,
              old: [
                [
                  "01/11/2025",
                  true
                ],
                [
                  "21:02",
                  false
                ],
                [
                  "R1896",
                  false
                ],
                [
                  "Crossiant",
                  true
                ],
                [
                  "1",
                  false
                ],
                [
                  "3.5",
                  false
                ],
                [
                  "3.5",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Nov 2025",
                    true
                  ],
                  [
                    "21:02",
                    false
                  ],
                  [
                    "R1896",
                    false
                  ],
                  [
                    "Croissant",
                    true
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "3.50",
                    false
                  ]
                ]
              ]
            },
            {
              row: 77,
              old: [
                [
                  "",
                  false
                ],
                [
                  "",
                  false
                ],
                [
                  "",
                  false
                ],
                [
                  "TOTAL",
                  false
                ],
                [
                  "",
                  false
                ],
                [
                  "",
                  false
                ],
                [
                  "352.5",
                  false
                ]
              ],
              why: "A total, not a sale",
              new: []
            },
            {
              row: 78,
              old: [
                [
                  "",
                  false
                ],
                [
                  "",
                  false
                ],
                [
                  "",
                  false
                ],
                [
                  "",
                  false
                ],
                [
                  "",
                  false
                ],
                [
                  "",
                  false
                ],
                [
                  "",
                  false
                ]
              ],
              why: "An empty line",
              new: []
            },
            {
              row: 79,
              old: [
                [
                  "02/11/2025",
                  true
                ],
                [
                  "07:17",
                  false
                ],
                [
                  "R1897",
                  false
                ],
                [
                  "Cat biscuits",
                  false
                ],
                [
                  "1",
                  false
                ],
                [
                  "4",
                  false
                ],
                [
                  "4",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "2 Nov 2025",
                    true
                  ],
                  [
                    "07:17",
                    false
                  ],
                  [
                    "R1897",
                    false
                  ],
                  [
                    "Cat biscuits",
                    false
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "4.00",
                    false
                  ]
                ]
              ]
            },
            {
              row: 80,
              old: [
                [
                  "02/11/2025",
                  true
                ],
                [
                  "07:17",
                  false
                ],
                [
                  "R1897",
                  false
                ],
                [
                  "Vietnamese ice coffee",
                  true
                ],
                [
                  "1",
                  false
                ],
                [
                  "4.5",
                  false
                ],
                [
                  "4.5",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "2 Nov 2025",
                    true
                  ],
                  [
                    "07:17",
                    false
                  ],
                  [
                    "R1897",
                    false
                  ],
                  [
                    "Vietnamese iced coffee",
                    true
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "4.50",
                    false
                  ]
                ]
              ]
            }
          ]
        },
        {
          title: "Grams beside kilos, and one supplier under several names",
          sheet: "Buying",
          first: 3,
          last: 10,
          old: [
            "date",
            "what",
            "how much",
            "paid",
            "from",
            "best before"
          ],
          new: [
            "Date",
            "Item",
            "Amount",
            "Cost",
            "Supplier",
            "Best before"
          ],
          rows: [
            {
              row: 3,
              old: [
                [
                  "01/10/2025",
                  true
                ],
                [
                  "Coffee beans",
                  false
                ],
                [
                  "12000 g",
                  true
                ],
                [
                  "228",
                  false
                ],
                [
                  "Hill Road Roasters",
                  false
                ],
                [
                  "2026-01-29",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "Coffee beans",
                    false
                  ],
                  [
                    "12",
                    true
                  ],
                  [
                    "228.00",
                    false
                  ],
                  [
                    "Hill Road Roasters",
                    false
                  ],
                  [
                    "29 Jan 2026",
                    false
                  ]
                ]
              ]
            },
            {
              row: 4,
              old: [
                [
                  "2025-10-01",
                  false
                ],
                [
                  "Whole milk",
                  false
                ],
                [
                  "30l",
                  true
                ],
                [
                  "34.5",
                  false
                ],
                [
                  "Maple Dairy",
                  false
                ],
                [
                  "2025-10-10",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Oct 2025",
                    false
                  ],
                  [
                    "Whole milk",
                    false
                  ],
                  [
                    "30",
                    true
                  ],
                  [
                    "34.50",
                    false
                  ],
                  [
                    "Maple Dairy",
                    false
                  ],
                  [
                    "10 Oct 2025",
                    false
                  ]
                ]
              ]
            },
            {
              row: 5,
              old: [
                [
                  "01/10/2025",
                  true
                ],
                [
                  "Condensed milk",
                  false
                ],
                [
                  "24 tin",
                  true
                ],
                [
                  "$45.60",
                  true
                ],
                [
                  "Citywholesale",
                  true
                ],
                [
                  "2026-07-28",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "Condensed milk",
                    false
                  ],
                  [
                    "24",
                    true
                  ],
                  [
                    "45.60",
                    true
                  ],
                  [
                    "City Wholesale",
                    true
                  ],
                  [
                    "28 Jul 2026",
                    false
                  ]
                ]
              ]
            },
            {
              row: 6,
              old: [
                [
                  "2025-10-01",
                  false
                ],
                [
                  "Matcha powder",
                  false
                ],
                [
                  "1 kg",
                  true
                ],
                [
                  "$118.00",
                  true
                ],
                [
                  "Green Leaf Tea",
                  false
                ],
                [
                  "2026-02-28",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Oct 2025",
                    false
                  ],
                  [
                    "Matcha powder",
                    false
                  ],
                  [
                    "1",
                    true
                  ],
                  [
                    "118.00",
                    true
                  ],
                  [
                    "Green Leaf Tea",
                    false
                  ],
                  [
                    "28 Feb 2026",
                    false
                  ]
                ]
              ]
            },
            {
              row: 7,
              old: [
                [
                  "01/10/2025",
                  true
                ],
                [
                  "Cocoa powder",
                  false
                ],
                [
                  "3000 g",
                  true
                ],
                [
                  "40.5",
                  false
                ],
                [
                  "City wholesale",
                  true
                ],
                [
                  "2026-07-28",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "Cocoa powder",
                    false
                  ],
                  [
                    "3",
                    true
                  ],
                  [
                    "40.50",
                    false
                  ],
                  [
                    "City Wholesale",
                    true
                  ],
                  [
                    "28 Jul 2026",
                    false
                  ]
                ]
              ]
            },
            {
              row: 8,
              old: [
                [
                  "01/10/2025",
                  true
                ],
                [
                  "whipping cream",
                  true
                ],
                [
                  "1000 ml",
                  true
                ],
                [
                  "4.4",
                  false
                ],
                [
                  "MAPLE DAIRY",
                  true
                ],
                [
                  "2025-10-15",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "Whipping cream",
                    true
                  ],
                  [
                    "1",
                    true
                  ],
                  [
                    "4.40",
                    false
                  ],
                  [
                    "Maple Dairy",
                    true
                  ],
                  [
                    "15 Oct 2025",
                    false
                  ]
                ]
              ]
            },
            {
              row: 9,
              old: [
                [
                  "2025-10-01",
                  false
                ],
                [
                  "ground cinnamon",
                  true
                ],
                [
                  "500 g",
                  true
                ],
                [
                  "$12.00",
                  true
                ],
                [
                  "City Wholesale",
                  false
                ],
                [
                  "13.02.2027",
                  true
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Oct 2025",
                    false
                  ],
                  [
                    "Ground cinnamon",
                    true
                  ],
                  [
                    "0.5",
                    true
                  ],
                  [
                    "12.00",
                    true
                  ],
                  [
                    "City Wholesale",
                    false
                  ],
                  [
                    "13 Feb 2027",
                    true
                  ]
                ]
              ]
            },
            {
              row: 10,
              old: [
                [
                  "2025-10-01",
                  false
                ],
                [
                  "Croissants",
                  false
                ],
                [
                  "18 piece",
                  true
                ],
                [
                  "24.3",
                  false
                ],
                [
                  "Oven Lane Bakery",
                  false
                ],
                [
                  "04.10.2025",
                  true
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Oct 2025",
                    false
                  ],
                  [
                    "Croissants",
                    false
                  ],
                  [
                    "18",
                    true
                  ],
                  [
                    "24.30",
                    false
                  ],
                  [
                    "Oven Lane Bakery",
                    false
                  ],
                  [
                    "4 Oct 2025",
                    true
                  ]
                ]
              ]
            }
          ]
        },
        {
          title: "Four facts in one cell",
          sheet: "bin",
          first: 2,
          last: 5,
          old: [
            "Thrown away"
          ],
          new: [
            "Date",
            "Item",
            "Amount",
            "Reason"
          ],
          rows: [
            {
              row: 2,
              old: [
                [
                  "02/10/2025: 1 piece croissants, fell",
                  true
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "2 Oct 2025",
                    true
                  ],
                  [
                    "Croissants",
                    true
                  ],
                  [
                    "1",
                    true
                  ],
                  [
                    "Dropped",
                    true
                  ]
                ]
              ]
            },
            {
              row: 3,
              old: [
                [
                  "07/10/2025: 3 slice cheesecake slices, expired",
                  true
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "7 Oct 2025",
                    true
                  ],
                  [
                    "Cheesecake slices",
                    true
                  ],
                  [
                    "3",
                    true
                  ],
                  [
                    "Past its date",
                    true
                  ]
                ]
              ]
            },
            {
              row: 4,
              old: [
                [
                  "10/10/2025: 1l whole milk, spilled",
                  true
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "10 Oct 2025",
                    true
                  ],
                  [
                    "Whole milk",
                    true
                  ],
                  [
                    "1",
                    true
                  ],
                  [
                    "Spilled",
                    true
                  ]
                ]
              ]
            },
            {
              row: 5,
              old: [
                [
                  "15/10/2025: 1 piece croissants, dropped",
                  true
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "15 Oct 2025",
                    true
                  ],
                  [
                    "Croissants",
                    true
                  ],
                  [
                    "1",
                    true
                  ],
                  [
                    "Dropped",
                    true
                  ]
                ]
              ]
            }
          ]
        }
      ],
      repairs: [
        [
          "Sales",
          "Different spellings brought to one name",
          14955,
          "matcha",
          "Iced matcha latte"
        ],
        [
          "Sales",
          "Dates typed as text turned into real dates",
          14158,
          "01/11/2025",
          "2025-11-01"
        ],
        [
          "Sales",
          "Amounts typed as text turned into numbers",
          4538,
          "$5.50",
          "5.5"
        ],
        [
          "Purchases",
          "Different spellings brought to one name",
          608,
          "Citywholesale",
          "City Wholesale"
        ],
        [
          "Purchases",
          "Dates typed as text turned into real dates",
          537,
          "01/10/2025",
          "2025-10-01"
        ],
        [
          "Sales",
          "Totals written between the sales taken out",
          446,
          "TOTAL",
          "left out"
        ],
        [
          "Purchases",
          "Amounts typed as text turned into numbers",
          177,
          "$45.60",
          "45.6"
        ],
        [
          "Waste",
          "Different spellings brought to one name",
          94,
          "croissants",
          "Croissants"
        ],
        [
          "Waste",
          "Notes split into date, item, amount and reason",
          94,
          "02/10/2025: 1 piece croissants, fell",
          "Dropped"
        ],
        [
          "Waste",
          "Dates typed as text turned into real dates",
          94,
          "02/10/2025",
          "2025-10-02"
        ],
        [
          "Purchases",
          "Different units brought to one unit",
          90,
          "12000 g",
          "12 kg"
        ],
        [
          "Sales",
          "Missing dates taken from the next receipt of the same day",
          89,
          "(empty), R1128",
          "date filled in"
        ],
        [
          "Sales",
          "Sales typed twice",
          64,
          "2025-10-03, R1038, Iced matcha latte",
          "counted once"
        ],
        [
          "Waste",
          "Different units brought to one unit",
          5,
          "1000 ml",
          "1 l"
        ],
        [
          "Costs",
          "Amounts typed as text turned into numbers",
          4,
          "$1,300",
          "1300"
        ],
        [
          "Costs",
          "Yearly bills spread over twelve months",
          1,
          "$ 960 a year",
          "80 a month"
        ]
      ],
      questions: [
        [
          "6 Croissants on 2026-04-18 cost 82.30, usually about 8.25",
          "8.25, the usual price"
        ],
        [
          "No price for 6 Croissants on 2026-08-24",
          "8.25, the usual price"
        ]
      ]
    },
    flowers: {
      name: "Stem & Ribbon",
      currency: "£",
      money: {
        before: 45967.62,
        steps: [
          [
            "Deliveries entered twice",
            -814.87
          ]
        ],
        after: 45152.75
      },
      lines: {
        all: 5170,
        kept: 5075,
        out: [
          [
            "Headings repeated down the page",
            92
          ],
          [
            "Notes written between the sales",
            3
          ]
        ]
      },
      tables: [
        {
          title: "Days without a year, empty cells, and numbers written as words",
          sheet: "Sales book",
          first: 2,
          last: 14,
          old: [
            "Day",
            "Time",
            "No.",
            "Sold",
            "How many",
            "Each",
            "Paid"
          ],
          new: [
            "Date",
            "Time",
            "Receipt",
            "Product",
            "Quantity",
            "Price"
          ],
          rows: [
            {
              row: 2,
              old: [
                [
                  "Wed 1 Oct",
                  true
                ],
                [
                  "12.37",
                  true
                ],
                [
                  "R1001",
                  false
                ],
                [
                  "Sunflowers x5",
                  true
                ],
                [
                  "1",
                  false
                ],
                [
                  "15.00 GBP",
                  true
                ],
                [
                  "15",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "12:37",
                    true
                  ],
                  [
                    "R1001",
                    false
                  ],
                  [
                    "Sunflowers, bunch of five",
                    true
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "15.00",
                    true
                  ]
                ]
              ]
            },
            {
              row: 3,
              old: [
                [
                  "",
                  false
                ],
                [
                  "13.18",
                  true
                ],
                [
                  "R1002",
                  false
                ],
                [
                  "Seasonal bouquet",
                  false
                ],
                [
                  "1",
                  false
                ],
                [
                  "34",
                  false
                ],
                [
                  "34",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "13:18",
                    true
                  ],
                  [
                    "R1002",
                    false
                  ],
                  [
                    "Seasonal bouquet",
                    false
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "34.00",
                    false
                  ]
                ]
              ]
            },
            {
              row: 4,
              old: [
                [
                  "",
                  false
                ],
                [
                  "16.09",
                  true
                ],
                [
                  "R1003",
                  false
                ],
                [
                  "Lillies bouquet",
                  true
                ],
                [
                  "two",
                  true
                ],
                [
                  "£ 30.00",
                  true
                ],
                [
                  "60",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "16:09",
                    true
                  ],
                  [
                    "R1003",
                    false
                  ],
                  [
                    "Lily bouquet",
                    true
                  ],
                  [
                    "2",
                    true
                  ],
                  [
                    "30.00",
                    true
                  ]
                ]
              ]
            },
            {
              row: 5,
              old: [
                [
                  "",
                  false
                ],
                [
                  "",
                  false
                ],
                [
                  "",
                  false
                ],
                [
                  "single rose",
                  true
                ],
                [
                  "1",
                  false
                ],
                [
                  "4",
                  false
                ],
                [
                  "4",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "16:09",
                    true
                  ],
                  [
                    "R1003",
                    true
                  ],
                  [
                    "Single rose",
                    true
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "4.00",
                    false
                  ]
                ]
              ]
            },
            {
              row: 6,
              old: [
                [
                  "",
                  false
                ],
                [
                  "16.45",
                  true
                ],
                [
                  "R1004",
                  false
                ],
                [
                  "White orchid",
                  true
                ],
                [
                  "1",
                  false
                ],
                [
                  "28",
                  false
                ],
                [
                  "28",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "16:45",
                    true
                  ],
                  [
                    "R1004",
                    false
                  ],
                  [
                    "White orchid in a pot",
                    true
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "28.00",
                    false
                  ]
                ]
              ]
            },
            {
              row: 7,
              old: [
                [
                  "",
                  false
                ],
                [
                  "16.50",
                  true
                ],
                [
                  "R1005",
                  false
                ],
                [
                  "Sunflowers x5",
                  true
                ],
                [
                  "1",
                  false
                ],
                [
                  "15",
                  false
                ],
                [
                  "15",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "16:50",
                    true
                  ],
                  [
                    "R1005",
                    false
                  ],
                  [
                    "Sunflowers, bunch of five",
                    true
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "15.00",
                    false
                  ]
                ]
              ]
            },
            {
              row: 8,
              old: [
                [
                  "",
                  false
                ],
                [
                  "17.12",
                  true
                ],
                [
                  "R1006",
                  false
                ],
                [
                  "Single rose",
                  false
                ],
                [
                  "1",
                  false
                ],
                [
                  "4",
                  false
                ],
                [
                  "4",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "17:12",
                    true
                  ],
                  [
                    "R1006",
                    false
                  ],
                  [
                    "Single rose",
                    false
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "4.00",
                    false
                  ]
                ]
              ]
            },
            {
              row: 9,
              old: [
                [
                  "",
                  false
                ],
                [
                  "17.45",
                  true
                ],
                [
                  "R1007",
                  false
                ],
                [
                  "Rose bouquet",
                  false
                ],
                [
                  "1",
                  false
                ],
                [
                  "£42",
                  true
                ],
                [
                  "42",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "17:45",
                    true
                  ],
                  [
                    "R1007",
                    false
                  ],
                  [
                    "Rose bouquet",
                    false
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "42.00",
                    true
                  ]
                ]
              ]
            },
            {
              row: 10,
              old: [
                [
                  "",
                  false
                ],
                [
                  "17.46",
                  true
                ],
                [
                  "R1008",
                  false
                ],
                [
                  "rose bqt",
                  true
                ],
                [
                  "",
                  false
                ],
                [
                  "£ 42.00",
                  true
                ],
                [
                  "42",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "17:46",
                    true
                  ],
                  [
                    "R1008",
                    false
                  ],
                  [
                    "Rose bouquet",
                    true
                  ],
                  [
                    "1",
                    true
                  ],
                  [
                    "42.00",
                    true
                  ]
                ]
              ]
            },
            {
              row: 11,
              old: [
                [
                  "",
                  false
                ],
                [
                  "",
                  false
                ],
                [
                  "",
                  false
                ],
                [
                  "Seasonal bouquet",
                  false
                ],
                [
                  "1",
                  false
                ],
                [
                  "£34",
                  true
                ],
                [
                  "34",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "17:46",
                    true
                  ],
                  [
                    "R1008",
                    true
                  ],
                  [
                    "Seasonal bouquet",
                    false
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "34.00",
                    true
                  ]
                ]
              ]
            },
            {
              row: 12,
              old: [
                [
                  "",
                  false
                ],
                [
                  "17.57",
                  true
                ],
                [
                  "R1009",
                  false
                ],
                [
                  "seasonal bqt",
                  true
                ],
                [
                  "",
                  false
                ],
                [
                  "34",
                  false
                ],
                [
                  "34",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "17:57",
                    true
                  ],
                  [
                    "R1009",
                    false
                  ],
                  [
                    "Seasonal bouquet",
                    true
                  ],
                  [
                    "1",
                    true
                  ],
                  [
                    "34.00",
                    false
                  ]
                ]
              ]
            },
            {
              row: 13,
              old: [
                [
                  "Thu 2 Oct",
                  true
                ],
                [
                  "10.54",
                  true
                ],
                [
                  "R1010",
                  false
                ],
                [
                  "Glass vase",
                  false
                ],
                [
                  "2",
                  false
                ],
                [
                  "18",
                  false
                ],
                [
                  "36",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "2 Oct 2025",
                    true
                  ],
                  [
                    "10:54",
                    true
                  ],
                  [
                    "R1010",
                    false
                  ],
                  [
                    "Glass vase",
                    false
                  ],
                  [
                    "2",
                    false
                  ],
                  [
                    "18.00",
                    false
                  ]
                ]
              ]
            },
            {
              row: 14,
              old: [
                [
                  "",
                  false
                ],
                [
                  "",
                  false
                ],
                [
                  "",
                  false
                ],
                [
                  "Seasonal bouquet",
                  false
                ],
                [
                  "",
                  false
                ],
                [
                  "34",
                  false
                ],
                [
                  "34",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "2 Oct 2025",
                    true
                  ],
                  [
                    "10:54",
                    true
                  ],
                  [
                    "R1010",
                    true
                  ],
                  [
                    "Seasonal bouquet",
                    false
                  ],
                  [
                    "1",
                    true
                  ],
                  [
                    "34.00",
                    false
                  ]
                ]
              ]
            }
          ]
        },
        {
          title: "One delivery entered from the note, and again from the bill",
          sheet: "deliveries",
          first: 16,
          last: 21,
          old: [
            "When",
            "Flower / item",
            "Packs",
            "Bill",
            "Keeps",
            "Grower"
          ],
          new: [
            "Date",
            "Item",
            "Amount",
            "Cost",
            "Supplier",
            "Best before"
          ],
          rows: [
            {
              row: 16,
              old: [
                [
                  "3-Oct-2025",
                  true
                ],
                [
                  "Mixed seasonal stems",
                  false
                ],
                [
                  "2 x 25",
                  true
                ],
                [
                  "£36.00",
                  true
                ],
                [
                  "6 days",
                  true
                ],
                [
                  "Green Gate Growers",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "3 Oct 2025",
                    true
                  ],
                  [
                    "Mixed seasonal stems",
                    false
                  ],
                  [
                    "50",
                    true
                  ],
                  [
                    "36.00",
                    true
                  ],
                  [
                    "Green Gate Growers",
                    false
                  ],
                  [
                    "9 Oct 2025",
                    true
                  ]
                ]
              ]
            },
            {
              row: 17,
              old: [
                [
                  "2025-10-04",
                  false
                ],
                [
                  "Red roses",
                  false
                ],
                [
                  "3 x 20",
                  true
                ],
                [
                  "57.01",
                  false
                ],
                [
                  "7 days",
                  true
                ],
                [
                  "Polder Flowers",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "4 Oct 2025",
                    false
                  ],
                  [
                    "Red roses",
                    false
                  ],
                  [
                    "60",
                    true
                  ],
                  [
                    "57.01",
                    false
                  ],
                  [
                    "Polder Flowers",
                    false
                  ],
                  [
                    "11 Oct 2025",
                    true
                  ]
                ]
              ]
            },
            {
              row: 18,
              old: [
                [
                  "2025-10-04",
                  false
                ],
                [
                  "Eucalyptus",
                  false
                ],
                [
                  "4 x 10",
                  true
                ],
                [
                  "15.2",
                  false
                ],
                [
                  "14 days",
                  true
                ],
                [
                  "Green Gate Growers",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "4 Oct 2025",
                    false
                  ],
                  [
                    "Eucalyptus",
                    false
                  ],
                  [
                    "40",
                    true
                  ],
                  [
                    "15.20",
                    false
                  ],
                  [
                    "Green Gate Growers",
                    false
                  ],
                  [
                    "18 Oct 2025",
                    true
                  ]
                ]
              ]
            },
            {
              row: 19,
              old: [
                [
                  "4-Oct-2025",
                  true
                ],
                [
                  "Sunflowers",
                  false
                ],
                [
                  "2 x 10",
                  true
                ],
                [
                  "16",
                  false
                ],
                [
                  "7 days",
                  true
                ],
                [
                  "Green Gate Growers",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "4 Oct 2025",
                    true
                  ],
                  [
                    "Sunflowers",
                    false
                  ],
                  [
                    "20",
                    true
                  ],
                  [
                    "16.00",
                    false
                  ],
                  [
                    "Green Gate Growers",
                    false
                  ],
                  [
                    "11 Oct 2025",
                    true
                  ]
                ]
              ]
            },
            {
              row: 20,
              old: [
                [
                  "04/10/2025",
                  false
                ],
                [
                  "SUNFLOWERS",
                  false
                ],
                [
                  "2 x 10",
                  false
                ],
                [
                  "16",
                  false
                ],
                [
                  "7 days",
                  false
                ],
                [
                  "Green Gate Growers (bill)",
                  false
                ]
              ],
              why: "The same delivery as the row above",
              new: []
            },
            {
              row: 21,
              old: [
                [
                  "2025-10-05",
                  false
                ],
                [
                  "Lilies",
                  false
                ],
                [
                  "3 x 10",
                  true
                ],
                [
                  "£40.51",
                  true
                ],
                [
                  "8 days",
                  true
                ],
                [
                  "Polder Flowers",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "5 Oct 2025",
                    false
                  ],
                  [
                    "Lilies",
                    false
                  ],
                  [
                    "30",
                    true
                  ],
                  [
                    "40.51",
                    true
                  ],
                  [
                    "Polder Flowers",
                    false
                  ],
                  [
                    "13 Oct 2025",
                    true
                  ]
                ]
              ]
            }
          ]
        }
      ],
      repairs: [
        [
          "Sales",
          "Empty dates filled from the line above",
          4630,
          "(empty)",
          "2025-10-01"
        ],
        [
          "Sales",
          "Different spellings brought to one name",
          3657,
          "Sunflowers x5",
          "Sunflowers, bunch of five"
        ],
        [
          "Sales",
          "Amounts typed as text turned into numbers",
          3050,
          "15.00 GBP",
          "15"
        ],
        [
          "Purchases",
          "Packs multiplied into single pieces",
          756,
          "8 x 20",
          "160"
        ],
        [
          "Sales",
          "Missing numbers worked out from the amount paid",
          722,
          "42 paid at 42 each",
          "1"
        ],
        [
          "Purchases",
          "“Keeps 7 days” turned into a best-before date",
          716,
          "2025-10-01, 7 days",
          "2025-10-08"
        ],
        [
          "Sales",
          "Dates without a year completed",
          445,
          "Wed 1 Oct",
          "2025-10-01"
        ],
        [
          "Purchases",
          "Dates typed as text turned into real dates",
          264,
          "1-Oct-2025",
          "2025-10-01"
        ],
        [
          "Waste",
          "Negative numbers and mixed reasons made regular",
          191,
          "-3, snapped",
          "Broken stem"
        ],
        [
          "Purchases",
          "Amounts typed as text turned into numbers",
          185,
          "£152.00",
          "152"
        ],
        [
          "Sales",
          "Page headings repeated in the list taken out",
          92,
          "Day, Time, No., Sold",
          "left out"
        ],
        [
          "Sales",
          "Numbers written as words",
          72,
          "two",
          "2"
        ],
        [
          "Purchases",
          "Different spellings brought to one name",
          18,
          "SUNFLOWERS",
          "Sunflowers"
        ],
        [
          "Purchases",
          "Deliveries entered from the note and again from the bill",
          18,
          "2025-10-04, Sunflowers, 20, 16",
          "counted once"
        ],
        [
          "Events",
          "Dates typed as text turned into real dates",
          5,
          "24/12/2025",
          "2025-12-24"
        ],
        [
          "Costs",
          "Amounts typed as text turned into numbers",
          4,
          "£1,200",
          "1200"
        ],
        [
          "Sales",
          "Notes written between the sales taken out",
          3,
          "last day for wreaths",
          "left out"
        ],
        [
          "Costs",
          "Yearly bills spread over twelve months",
          1,
          "£ 1,080 a year",
          "90 a month"
        ]
      ],
      questions: []
    },
    clothes: {
      name: "Plain Thread",
      currency: "€",
      money: {
        before: 381084,
        steps: [
          [
            "Test sales",
            -79992
          ],
          [
            "A code that no product has, now a question",
            -45
          ],
          [
            "Sales found in both tills",
            -5404
          ],
          [
            "Money given back, from the sheet Refunds",
            -21916
          ]
        ],
        after: 273727
      },
      lines: {
        all: 5888,
        kept: 5780,
        out: [
          [
            "Sales found in both tills",
            99
          ],
          [
            "Test sales",
            8
          ],
          [
            "A code that no product has, now a question",
            1
          ]
        ]
      },
      tables: [
        {
          title: "The old till: dates with the month first, and sales that the new till has too",
          sheet: "old till",
          first: 2299,
          last: 2306,
          old: [
            "DATE",
            "TIME",
            "REF",
            "DESCRIPTION",
            "QTY",
            "UNIT PRICE"
          ],
          new: [
            "Date",
            "Time",
            "Receipt",
            "Product",
            "Option",
            "Quantity",
            "Price"
          ],
          rows: [
            {
              row: 2299,
              old: [
                [
                  "03/31/2026",
                  true
                ],
                [
                  "14:37",
                  false
                ],
                [
                  "2881",
                  true
                ],
                [
                  "Cotton T-shirt Black XL",
                  true
                ],
                [
                  "2",
                  false
                ],
                [
                  "24",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "31 Mar 2026",
                    true
                  ],
                  [
                    "14:37",
                    false
                  ],
                  [
                    "R2881",
                    true
                  ],
                  [
                    "Cotton T-shirt",
                    true
                  ],
                  [
                    "Black, XL",
                    true
                  ],
                  [
                    "2",
                    false
                  ],
                  [
                    "24.00",
                    false
                  ]
                ]
              ]
            },
            {
              row: 2300,
              old: [
                [
                  "03/31/2026",
                  true
                ],
                [
                  "14:57",
                  false
                ],
                [
                  "2882",
                  true
                ],
                [
                  "Straight jeans Indigo 28",
                  true
                ],
                [
                  "1",
                  false
                ],
                [
                  "69",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "31 Mar 2026",
                    true
                  ],
                  [
                    "14:57",
                    false
                  ],
                  [
                    "R2882",
                    true
                  ],
                  [
                    "Straight jeans",
                    true
                  ],
                  [
                    "Indigo, 28",
                    true
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "69.00",
                    false
                  ]
                ]
              ]
            },
            {
              row: 2301,
              old: [
                [
                  "03/31/2026",
                  true
                ],
                [
                  "15:32",
                  false
                ],
                [
                  "2883",
                  true
                ],
                [
                  "Tote bag Natural",
                  true
                ],
                [
                  "1",
                  false
                ],
                [
                  "18",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "31 Mar 2026",
                    true
                  ],
                  [
                    "15:32",
                    false
                  ],
                  [
                    "R2883",
                    true
                  ],
                  [
                    "Tote bag",
                    true
                  ],
                  [
                    "Natural",
                    true
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "18.00",
                    false
                  ]
                ]
              ]
            },
            {
              row: 2302,
              old: [
                [
                  "03/31/2026",
                  true
                ],
                [
                  "15:32",
                  false
                ],
                [
                  "2884",
                  true
                ],
                [
                  "Straight jeans Indigo 34",
                  true
                ],
                [
                  "1",
                  false
                ],
                [
                  "69",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "31 Mar 2026",
                    true
                  ],
                  [
                    "15:32",
                    false
                  ],
                  [
                    "R2884",
                    true
                  ],
                  [
                    "Straight jeans",
                    true
                  ],
                  [
                    "Indigo, 34",
                    true
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "69.00",
                    false
                  ]
                ]
              ]
            },
            {
              row: 2303,
              old: [
                [
                  "03/31/2026",
                  true
                ],
                [
                  "15:47",
                  false
                ],
                [
                  "2885",
                  true
                ],
                [
                  "Straight jeans Indigo 34",
                  true
                ],
                [
                  "1",
                  false
                ],
                [
                  "69",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "31 Mar 2026",
                    true
                  ],
                  [
                    "15:47",
                    false
                  ],
                  [
                    "R2885",
                    true
                  ],
                  [
                    "Straight jeans",
                    true
                  ],
                  [
                    "Indigo, 34",
                    true
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "69.00",
                    false
                  ]
                ]
              ]
            },
            {
              row: 2304,
              old: [
                [
                  "04/01/2026",
                  false
                ],
                [
                  "11:17",
                  false
                ],
                [
                  "2887",
                  false
                ],
                [
                  "Cotton T-shirt White S",
                  false
                ],
                [
                  "2",
                  false
                ],
                [
                  "24",
                  false
                ]
              ],
              why: "The new till has this sale too",
              new: []
            },
            {
              row: 2305,
              old: [
                [
                  "04/01/2026",
                  false
                ],
                [
                  "11:17",
                  false
                ],
                [
                  "2887",
                  false
                ],
                [
                  "Straight jeans Indigo 30",
                  false
                ],
                [
                  "2",
                  false
                ],
                [
                  "69",
                  false
                ]
              ],
              why: "The new till has this sale too",
              new: []
            },
            {
              row: 2306,
              old: [
                [
                  "04/01/2026",
                  false
                ],
                [
                  "13:09",
                  false
                ],
                [
                  "2888",
                  false
                ],
                [
                  "Cotton T-shirt Black Small",
                  false
                ],
                [
                  "1",
                  false
                ],
                [
                  "24",
                  false
                ]
              ],
              why: "The new till has this sale too",
              new: []
            }
          ]
        },
        {
          title: "The new till: codes for names, and a test sale of €9,999",
          sheet: "till_export_new",
          first: 52,
          last: 58,
          old: [
            "created_at",
            "receipt",
            "sku",
            "qty",
            "price"
          ],
          new: [
            "Date",
            "Time",
            "Receipt",
            "Product",
            "Option",
            "Quantity",
            "Price"
          ],
          rows: [
            {
              row: 52,
              old: [
                [
                  "2026-04-04T13:21:00",
                  true
                ],
                [
                  "R2930",
                  false
                ],
                [
                  "ls-blu-s",
                  true
                ],
                [
                  "1",
                  false
                ],
                [
                  "58,00 €",
                  true
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "4 Apr 2026",
                    true
                  ],
                  [
                    "13:21",
                    true
                  ],
                  [
                    "R2930",
                    false
                  ],
                  [
                    "Linen shirt",
                    true
                  ],
                  [
                    "Blue, S",
                    true
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "58.00",
                    true
                  ]
                ]
              ]
            },
            {
              row: 53,
              old: [
                [
                  "2026-04-04T13:22:00",
                  true
                ],
                [
                  "R2931",
                  false
                ],
                [
                  "JN-IND-30",
                  true
                ],
                [
                  "1",
                  false
                ],
                [
                  "69,00 €",
                  true
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "4 Apr 2026",
                    true
                  ],
                  [
                    "13:22",
                    true
                  ],
                  [
                    "R2931",
                    false
                  ],
                  [
                    "Straight jeans",
                    true
                  ],
                  [
                    "Indigo, 30",
                    true
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "69.00",
                    true
                  ]
                ]
              ]
            },
            {
              row: 54,
              old: [
                [
                  "2026-04-04T13:31:00",
                  true
                ],
                [
                  "R2932",
                  false
                ],
                [
                  "TS-BLK-L",
                  true
                ],
                [
                  "1",
                  false
                ],
                [
                  "24,00 €",
                  true
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "4 Apr 2026",
                    true
                  ],
                  [
                    "13:31",
                    true
                  ],
                  [
                    "R2932",
                    false
                  ],
                  [
                    "Cotton T-shirt",
                    true
                  ],
                  [
                    "Black, L",
                    true
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "24.00",
                    true
                  ]
                ]
              ]
            },
            {
              row: 55,
              old: [
                [
                  "2026-04-04T13:31:00",
                  true
                ],
                [
                  "R2932",
                  false
                ],
                [
                  "TB-NAT",
                  true
                ],
                [
                  "1",
                  false
                ],
                [
                  "18,00 €",
                  true
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "4 Apr 2026",
                    true
                  ],
                  [
                    "13:31",
                    true
                  ],
                  [
                    "R2932",
                    false
                  ],
                  [
                    "Tote bag",
                    true
                  ],
                  [
                    "Natural",
                    true
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "18.00",
                    true
                  ]
                ]
              ]
            },
            {
              row: 56,
              old: [
                [
                  "2026-04-04T13:31:00",
                  false
                ],
                [
                  "TEST",
                  false
                ],
                [
                  "TEST",
                  false
                ],
                [
                  "1",
                  false
                ],
                [
                  "9 999,00 €",
                  false
                ]
              ],
              why: "A test, not a sale",
              new: []
            },
            {
              row: 57,
              old: [
                [
                  "2026-04-04T13:34:00",
                  true
                ],
                [
                  "R2933",
                  false
                ],
                [
                  "LS-SND-S",
                  true
                ],
                [
                  "1",
                  false
                ],
                [
                  "58,00 €",
                  true
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "4 Apr 2026",
                    true
                  ],
                  [
                    "13:34",
                    true
                  ],
                  [
                    "R2933",
                    false
                  ],
                  [
                    "Linen shirt",
                    true
                  ],
                  [
                    "Sand, S",
                    true
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "58.00",
                    true
                  ]
                ]
              ]
            },
            {
              row: 58,
              old: [
                [
                  "2026-04-04T13:34:00",
                  true
                ],
                [
                  "R2933",
                  false
                ],
                [
                  "TB-NAT",
                  true
                ],
                [
                  "1",
                  false
                ],
                [
                  "18,00 €",
                  true
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "4 Apr 2026",
                    true
                  ],
                  [
                    "13:34",
                    true
                  ],
                  [
                    "R2933",
                    false
                  ],
                  [
                    "Tote bag",
                    true
                  ],
                  [
                    "Natural",
                    true
                  ],
                  [
                    "1",
                    false
                  ],
                  [
                    "18.00",
                    true
                  ]
                ]
              ]
            }
          ]
        },
        {
          title: "Refunds were kept on a sheet of their own",
          sheet: "Refunds",
          first: 2,
          last: 4,
          old: [
            "Refund date",
            "Ref",
            "Article",
            "Pieces",
            "Money back"
          ],
          new: [
            "Date",
            "Receipt",
            "Product",
            "Option",
            "Quantity",
            "Price"
          ],
          rows: [
            {
              row: 2,
              old: [
                [
                  "4 October 2025",
                  true
                ],
                [
                  "R1025",
                  false
                ],
                [
                  "JN-IND-34",
                  true
                ],
                [
                  "1",
                  true
                ],
                [
                  "69,00 €",
                  true
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "4 Oct 2025",
                    true
                  ],
                  [
                    "R1025",
                    false
                  ],
                  [
                    "Straight jeans",
                    true
                  ],
                  [
                    "Indigo, 34",
                    true
                  ],
                  [
                    "-1",
                    true
                  ],
                  [
                    "69.00",
                    true
                  ]
                ]
              ]
            },
            {
              row: 3,
              old: [
                [
                  "6 October 2025",
                  true
                ],
                [
                  "R1053",
                  false
                ],
                [
                  "KN-GRN-S",
                  true
                ],
                [
                  "1",
                  true
                ],
                [
                  "79,00 €",
                  true
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "6 Oct 2025",
                    true
                  ],
                  [
                    "R1053",
                    false
                  ],
                  [
                    "Wool jumper",
                    true
                  ],
                  [
                    "Green, S",
                    true
                  ],
                  [
                    "-1",
                    true
                  ],
                  [
                    "79.00",
                    true
                  ]
                ]
              ]
            },
            {
              row: 4,
              old: [
                [
                  "6 October 2025",
                  true
                ],
                [
                  "R1054",
                  false
                ],
                [
                  "TS-BLK-S",
                  true
                ],
                [
                  "1",
                  true
                ],
                [
                  "24,00 €",
                  true
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "6 Oct 2025",
                    true
                  ],
                  [
                    "R1054",
                    false
                  ],
                  [
                    "Cotton T-shirt",
                    true
                  ],
                  [
                    "Black, S",
                    true
                  ],
                  [
                    "-1",
                    true
                  ],
                  [
                    "24.00",
                    true
                  ]
                ]
              ]
            }
          ]
        },
        {
          title: "One row for all sizes becomes one row for each",
          sheet: "stock in",
          first: 3,
          last: 5,
          old: [
            "Date",
            "Style",
            "Colour",
            "S",
            "M",
            "L",
            "XL",
            "Cost per piece",
            "Supplier"
          ],
          new: [
            "Date",
            "Item",
            "Amount",
            "Cost",
            "Supplier"
          ],
          rows: [
            {
              row: 3,
              old: [
                [
                  "01.10.25",
                  true
                ],
                [
                  "Cotton T-shirt",
                  true
                ],
                [
                  "White",
                  true
                ],
                [
                  "18",
                  true
                ],
                [
                  "30",
                  true
                ],
                [
                  "24",
                  true
                ],
                [
                  "9",
                  true
                ],
                [
                  "7,50 €",
                  true
                ],
                [
                  "Loom & Co",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "Cotton T-shirt, White, S",
                    true
                  ],
                  [
                    "18",
                    true
                  ],
                  [
                    "135.00",
                    true
                  ],
                  [
                    "Loom & Co",
                    false
                  ]
                ],
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "Cotton T-shirt, White, M",
                    true
                  ],
                  [
                    "30",
                    true
                  ],
                  [
                    "225.00",
                    true
                  ],
                  [
                    "Loom & Co",
                    false
                  ]
                ],
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "Cotton T-shirt, White, L",
                    true
                  ],
                  [
                    "24",
                    true
                  ],
                  [
                    "180.00",
                    true
                  ],
                  [
                    "Loom & Co",
                    false
                  ]
                ],
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "Cotton T-shirt, White, XL",
                    true
                  ],
                  [
                    "9",
                    true
                  ],
                  [
                    "67.50",
                    true
                  ],
                  [
                    "Loom & Co",
                    false
                  ]
                ]
              ]
            },
            {
              row: 4,
              old: [
                [
                  "01.10.25",
                  true
                ],
                [
                  "Cotton T-shirt",
                  true
                ],
                [
                  "Black",
                  true
                ],
                [
                  "18",
                  true
                ],
                [
                  "27",
                  true
                ],
                [
                  "21",
                  true
                ],
                [
                  "12",
                  true
                ],
                [
                  "7,50 €",
                  true
                ],
                [
                  "Loom & Co",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "Cotton T-shirt, Black, S",
                    true
                  ],
                  [
                    "18",
                    true
                  ],
                  [
                    "135.00",
                    true
                  ],
                  [
                    "Loom & Co",
                    false
                  ]
                ],
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "Cotton T-shirt, Black, M",
                    true
                  ],
                  [
                    "27",
                    true
                  ],
                  [
                    "202.50",
                    true
                  ],
                  [
                    "Loom & Co",
                    false
                  ]
                ],
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "Cotton T-shirt, Black, L",
                    true
                  ],
                  [
                    "21",
                    true
                  ],
                  [
                    "157.50",
                    true
                  ],
                  [
                    "Loom & Co",
                    false
                  ]
                ],
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "Cotton T-shirt, Black, XL",
                    true
                  ],
                  [
                    "12",
                    true
                  ],
                  [
                    "90.00",
                    true
                  ],
                  [
                    "Loom & Co",
                    false
                  ]
                ]
              ]
            },
            {
              row: 5,
              old: [
                [
                  "01.10.25",
                  true
                ],
                [
                  "Linen shirt",
                  true
                ],
                [
                  "Sand",
                  true
                ],
                [
                  "3",
                  true
                ],
                [
                  "3",
                  true
                ],
                [
                  "3",
                  true
                ],
                [
                  "",
                  false
                ],
                [
                  "21,00 €",
                  true
                ],
                [
                  "Loom & Co",
                  false
                ]
              ],
              why: "",
              new: [
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "Linen shirt, Sand, S",
                    true
                  ],
                  [
                    "3",
                    true
                  ],
                  [
                    "63.00",
                    true
                  ],
                  [
                    "Loom & Co",
                    false
                  ]
                ],
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "Linen shirt, Sand, M",
                    true
                  ],
                  [
                    "3",
                    true
                  ],
                  [
                    "63.00",
                    true
                  ],
                  [
                    "Loom & Co",
                    false
                  ]
                ],
                [
                  [
                    "1 Oct 2025",
                    true
                  ],
                  [
                    "Linen shirt, Sand, L",
                    true
                  ],
                  [
                    "3",
                    true
                  ],
                  [
                    "63.00",
                    true
                  ],
                  [
                    "Loom & Co",
                    false
                  ]
                ]
              ]
            }
          ]
        }
      ],
      repairs: [
        [
          "Sales",
          "Dates typed as text turned into real dates",
          5879,
          "10/01/2025",
          "2025-10-01"
        ],
        [
          "Sales",
          "Amounts typed as text turned into numbers",
          3478,
          "24,00 €",
          "24"
        ],
        [
          "Sales",
          "Product codes turned into names",
          3141,
          "TS-WHT-S",
          "Cotton T-shirt, White, S"
        ],
        [
          "Sales",
          "Sizes written in different ways brought to one",
          735,
          "Large",
          "L"
        ],
        [
          "Purchases",
          "Sizes spread over columns turned into one row each",
          338,
          "Cotton T-shirt, column S",
          "Cotton T-shirt, White, S"
        ],
        [
          "Purchases",
          "Dates typed as text turned into real dates",
          338,
          "01.10.25",
          "2025-10-01"
        ],
        [
          "Sales",
          "Refunds brought in as sales below zero",
          337,
          "1 piece, 69,00 € back",
          "-1 piece"
        ],
        [
          "Purchases",
          "Amounts typed as text turned into numbers",
          132,
          "7,50 €",
          "7.5"
        ],
        [
          "Sales",
          "Sales found in both the old and the new till",
          99,
          "2026-04-01, R2887, Cotton T-shirt, White, S",
          "counted once"
        ],
        [
          "Sales",
          "Test sales taken out",
          8,
          "TEST, 9 999,00 €",
          "left out"
        ],
        [
          "Products",
          "Amounts typed as text turned into numbers",
          7,
          "24,00 €",
          "24"
        ],
        [
          "Costs",
          "Amounts typed as text turned into numbers",
          4,
          "€2,400",
          "2400"
        ],
        [
          "Costs",
          "Yearly bills spread over twelve months",
          1,
          "€ 1,440 a year",
          "120 a month"
        ]
      ],
      questions: [
        [
          "Receipt R9001 on 2026-06-12 sold XX-000 for 45,00 €. No product has this code",
          "left out of the totals"
        ]
      ]
    }
  };

  // src/dom.js
  var byId = (id) => document.getElementById(id);
  function fill(element, props, children) {
    for (const [name, value] of Object.entries(props ?? {})) {
      if (value === null || value === void 0 || value === false) continue;
      if (name.startsWith("on")) element.addEventListener(name.slice(2), value);
      else element.setAttribute(name, value === true ? "" : value);
    }
    element.append(
      ...children.flat(3).filter((child) => child !== null && child !== void 0 && child !== false)
    );
    return element;
  }
  var make = (tag, props, ...children) => fill(document.createElement(tag), props, children);
  function table(caption, columns, rows) {
    return make(
      "div",
      { class: "table", tabindex: 0, role: "region", "aria-label": caption },
      make(
        "table",
        null,
        make("caption", { class: "unseen" }, caption),
        make(
          "thead",
          null,
          make(
            "tr",
            null,
            columns.map(([title, kind]) => make("th", { scope: "col", class: kind || null }, title))
          )
        ),
        make(
          "tbody",
          null,
          rows.map(
            (cells) => make(
              "tr",
              null,
              cells.map(
                (cell2, i) => make(i ? "td" : "th", { class: columns[i][1] || null, scope: i ? null : "row" }, cell2)
              )
            )
          )
        )
      )
    );
  }
  function shortTable(caption, columns, rows, limit) {
    const holder = make("div", null, table(caption, columns, rows.slice(0, limit)));
    if (rows.length > limit) {
      const button = make(
        "button",
        { type: "button", class: "more", "aria-expanded": "false" },
        `Show all ${rows.length}`
      );
      button.addEventListener("click", () => {
        const open = button.getAttribute("aria-expanded") === "false";
        holder.firstChild.replaceWith(table(caption, columns, open ? rows : rows.slice(0, limit)));
        button.setAttribute("aria-expanded", open);
        button.textContent = open ? "Show fewer" : `Show all ${rows.length}`;
      });
      holder.append(button);
    }
    return holder;
  }

  // src/cleaning.js
  var count = (number) => number.toLocaleString("en-US");
  var HEADLINES = {
    cafe: ({ before, after }) => `The old file adds up to ${before}. The café took ${after}.`,
    flowers: ({ before, after }) => `The old file says ${before} was spent on goods. It was ${after}.`,
    clothes: ({ before, after }) => `The two tills add up to ${before}. The shop took ${after}.`
  };
  var PROOF = {
    cafe: "The totals that the café wrote under each day add up to the same amount.",
    flowers: "The takings in the old file were right. Only the bills were counted twice.",
    clothes: "One sale waits for the owner’s answer, below."
  };
  var LABELS = {
    cafe: ["The column “Amount” in 15 sheets", "What the café took"],
    flowers: ["All bills in the old file", "What the goods cost"],
    clothes: ["Both tills added together", "What the shop took"]
  };
  function sums(key, { money, currency }) {
    const amount = (value, digits = 2) => `${value < 0 ? "−" : ""}${currency}${Math.abs(value).toLocaleString("en-US", {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits
    })}`;
    const line = (name, value, kind) => make("div", { class: kind }, make("dt", null, name), make("dd", null, value));
    return make(
      "section",
      { class: "card seven" },
      make(
        "h2",
        { class: "headline" },
        HEADLINES[key]({ before: amount(money.before, 0), after: amount(money.after, 0) })
      ),
      make(
        "dl",
        { class: "sums" },
        line(LABELS[key][0], amount(money.before)),
        money.steps.map(([why, value]) => line(why, amount(value))),
        line(LABELS[key][1], amount(money.after), "result")
      ),
      make("p", { class: "soft" }, PROOF[key])
    );
  }
  function lines(key, { lines: { all, kept, out } }) {
    return make(
      "section",
      { class: "card five" },
      make("h2", null, "Every line of sales is accounted for"),
      make(
        "dl",
        { class: "sums" },
        make("div", null, make("dt", null, "Lines in the old file"), make("dd", null, count(all))),
        out.map(
          ([why, number]) => make("div", null, make("dt", null, why), make("dd", null, `−${count(number)}`))
        ),
        make(
          "div",
          { class: "result" },
          make("dt", null, "Lines in the clean file"),
          make("dd", null, count(kept))
        )
      ),
      make(
        "p",
        { class: "files" },
        make("a", { class: "button", href: `samples/${key}-before.xlsx`, download: true }, "Old file"),
        make("a", { class: "button", href: `samples/${key}-after.xlsx`, download: true }, "Clean file"),
        make("a", { class: "button main", href: `index.html#${key}/today` }, "Its dashboard")
      )
    );
  }
  var cell = (side, [text, repaired], more) => make("td", { class: side, ...more }, repaired ? make("mark", null, text) : text);
  function pair({ row, old, why, new: clean }, columns) {
    const rowspan = clean.length > 1 ? clean.length : null;
    const [first, ...others] = clean;
    return [
      make(
        "tr",
        { class: why ? "out" : null },
        make("th", { scope: "row", rowspan }, row),
        old.map((value) => cell("old", value, { rowspan })),
        first ? first.map((value) => cell("new", value)) : make("td", { class: "new why", colspan: columns }, why)
      ),
      others.map(
        (values) => make(
          "tr",
          { class: "more-rows" },
          values.map((value) => cell("new", value))
        )
      )
    ];
  }
  function sideBySide(part, index) {
    const { title, sheet, first, last, old, new: clean, rows } = part;
    const box = make(
      "div",
      { class: "table pairs", tabindex: 0, role: "region", "aria-label": title },
      make(
        "table",
        null,
        make("caption", { class: "unseen" }, `${title}. Rows ${first} to ${last} of the sheet ${sheet}`),
        make(
          "thead",
          null,
          make(
            "tr",
            { class: "sides" },
            make("td", null),
            make("th", { class: "old", scope: "colgroup", colspan: old.length }, "Before"),
            make("th", { class: "new", scope: "colgroup", colspan: clean.length }, "After")
          ),
          make(
            "tr",
            null,
            make("th", { scope: "col" }, "Row"),
            old.map((name) => make("th", { class: "old", scope: "col" }, name)),
            clean.map((name) => make("th", { class: "new", scope: "col" }, name))
          )
        ),
        // A group for each old row, so that its height ends with the clean rows it became.
        rows.map((row) => make("tbody", null, pair(row, clean.length)))
      )
    );
    const choose = (side) => box.dataset.side = side;
    choose("old");
    const option = (side, name) => make(
      "label",
      null,
      make("input", {
        type: "radio",
        name: `side-${index}`,
        checked: side === "old",
        onchange: () => choose(side)
      }),
      make("span", null, name)
    );
    return make(
      "section",
      { class: "card twelve" },
      make(
        "div",
        { class: "pair-head" },
        make(
          "div",
          null,
          make("h2", null, title),
          make("p", { class: "soft" }, `Sheet “${sheet}”, rows ${first} to ${last}`)
        ),
        make(
          "fieldset",
          { class: "switch" },
          make("legend", { class: "unseen" }, "Which file to show"),
          option("old", "Before"),
          option("new", "After")
        )
      ),
      box,
      rows.some((row) => row.old.some(([text]) => /^\d+ ?(g|ml)$/.test(text))) && make("p", { class: "soft" }, "The unit of each amount, such as kg, is on the sheet “Items”.")
    );
  }
  function repairs({ repairs: list }) {
    return make(
      "section",
      { class: "card twelve" },
      make("h2", null, "Everything that was repaired"),
      shortTable(
        "Everything that was repaired",
        [
          ["What", ""],
          ["Sheet", ""],
          ["Times", "number"],
          ["For example", ""],
          ["Became", ""]
        ],
        list.map(([where, what, times, before, after]) => [what, where, count(times), before, after]),
        6
      )
    );
  }
  function questions({ questions: list }) {
    return make(
      "section",
      { class: "card twelve" },
      make("h2", null, "What only the owner can answer"),
      list.length ? make(
        "ul",
        { class: "questions" },
        list.map(
          ([problem, used]) => make("li", null, `${problem}. `, make("span", { class: "soft" }, `Until answered: ${used}.`))
        )
      ) : make("p", null, "Nothing in this file. Every gap could be filled from the lines around it.")
    );
  }
  function show() {
    const key = location.hash.slice(1) in compare_default ? location.hash.slice(1) : "cafe";
    const shop = compare_default[key];
    document.title = `Before and after cleaning: ${shop.name}`;
    for (const link of byId("shops").children)
      if (link.hash === `#${key}`) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    byId("cleaning").replaceChildren(
      sums(key, shop),
      lines(key, shop),
      ...shop.tables.map(sideBySide),
      repairs(shop),
      questions(shop)
    );
  }
  addEventListener("hashchange", () => {
    show();
    scrollTo({ top: 0 });
  });
  show();
})();
