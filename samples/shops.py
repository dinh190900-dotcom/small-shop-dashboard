"""Three invented shops. They share nothing but the way a small shop works."""
from datetime import date

START, TODAY = date(2025, 10, 1), date(2026, 12, 20)

# Products: (id, name, option, group, price, how often people choose it, {item: amount used for one})
# Items:    id: (name, unit, supplier, cost of one unit, days until a delivery comes, order every n days,
#                pack size, days it keeps or None)

CAFE = {
    "key": "cafe",
    "costs": [("Rent", 1300), ("Wages", 2700), ("Power, water, phone", 360), ("Insurance", 80)],  # a month
    "settings": {"Shop": "Catnap Coffee", "Currency": "$", "Warn before best-before date (days)": 5,
                 "Slow stock after (days)": 60, "Price rise to mention (%)": 8},
    "receipts_a_day": 28,
    "weekdays": [0.85, 0.8, 0.85, 0.95, 1.1, 1.45, 1.3],
    "months": {1: 0.92, 2: 0.95, 3: 1, 4: 1, 5: 1.03, 6: 1.08, 7: 1.12, 8: 1.1, 9: 1, 10: 1, 11: 1.03, 12: 1.15},
    "growth": 0.10,
    "hours": {7: 5, 8: 12, 9: 11, 10: 8, 11: 6, 12: 8, 13: 8, 14: 6, 15: 8, 16: 7, 17: 5, 18: 4, 19: 4, 20: 3, 21: 2},
    "lines": [0.55, 0.33, 0.12],
    "products": [
        ("C01", "Latte", "", "Coffee", 4.5, 20, {"beans": 0.018, "milk": 0.22, "cup": 1}),
        ("C02", "Iced black coffee", "", "Coffee", 3.5, 12, {"beans": 0.02, "cup": 1}),
        ("C03", "Pour-over", "", "Coffee", 5, 6, {"beans": 0.022, "cup": 1}),
        ("C04", "Vietnamese iced coffee", "", "Coffee", 4.5, 13, {"beans": 0.022, "condensed": 0.08, "cup": 1}),
        ("T01", "Iced matcha latte", "", "Tea and more", 5.5, 10, {"matcha": 0.004, "milk": 0.2, "cup": 1}),
        ("T02", "Hot chocolate", "", "Tea and more", 4.5, 6, {"cocoa": 0.025, "milk": 0.25, "cream": 0.03, "cup": 1}),
        ("W01", "Cinnamon latte", "", "Winter drinks", 5, 5, {"beans": 0.018, "milk": 0.22, "cinnamon": 0.002, "cup": 1}),
        ("F01", "Croissant", "", "Something to eat", 3.5, 12, {"croissant": 1}),
        ("F02", "Baked cheesecake", "", "Something to eat", 5.5, 8, {"cheesecake": 1}),
        ("F03", "Cat biscuits", "", "Something to eat", 4, 5, {"biscuits": 1}),
    ],
    "seasonal": {"W01": {10: 0.6, 11: 1.5, 12: 2.6, 1: 2, 2: 1.4, 3: 0.3, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0},
                 "T02": {6: 0.4, 7: 0.3, 8: 0.3, 12: 1.7, 1: 1.5}, "C02": {6: 1.5, 7: 1.7, 8: 1.6, 12: 0.7, 1: 0.7}},
    "items": {
        "beans": ("Coffee beans", "kg", "Hill Road Roasters", 19, 4, 14, 1, 120),
        "milk": ("Whole milk", "l", "Maple Dairy", 1.15, 1, 3, 6, 9),
        "condensed": ("Condensed milk", "tin", "City Wholesale", 1.9, 3, 28, 12, 300),
        "matcha": ("Matcha powder", "kg", "Green Leaf Tea", 118, 9, 30, 0.25, 150),
        "cocoa": ("Cocoa powder", "kg", "City Wholesale", 13.5, 3, 30, 1, 300),
        "cream": ("Whipping cream", "l", "Maple Dairy", 4.4, 1, 7, 1, 14),
        "cinnamon": ("Ground cinnamon", "kg", "City Wholesale", 24, 3, 60, 0.25, 500),
        "croissant": ("Croissants", "piece", "Oven Lane Bakery", 1.35, 1, 2, 6, 3),
        "cheesecake": ("Cheesecake slices", "slice", "Oven Lane Bakery", 3.6, 2, 3, 8, 5),
        "biscuits": ("Cat biscuits", "bag", "Oven Lane Bakery", 1.5, 2, 21, 10, 60),
        "cup": ("Cups with lids", "piece", "City Wholesale", 0.11, 3, 21, 100, None),
    },
    "price_rises": {"matcha": (date(2026, 11, 2), 1.18), "milk": (date(2026, 7, 1), 1.05)},
    "events": [(date(2025, 12, 24), "Christmas", 1.2, 5), (date(2026, 12, 24), "Christmas", 1.2, 5)],
    "waste": [("milk", "Spilled", 0.05, 1), ("croissant", "Dropped", 0.04, 1), ("cup", "Damaged box", 0.004, 60)],
    "late": {"matcha": 13},
    "bought_too_much": {"cream": (date(2026, 12, 9), 5), "milk": (date(2026, 12, 13), 18)},
}

FLOWERS = {
    "key": "flowers",
    "costs": [("Rent", 1200), ("Wages", 2600), ("Van and power", 420), ("Insurance", 90)],  # a month
    "settings": {"Shop": "Stem & Ribbon", "Currency": "£", "Warn before best-before date (days)": 3,
                 "Slow stock after (days)": 45, "Price rise to mention (%)": 10},
    "receipts_a_day": 9,
    "weekdays": [0.7, 0.75, 0.85, 1, 1.5, 1.6, 0.6],
    "months": {1: 0.75, 2: 1, 3: 1.1, 4: 1.05, 5: 1.15, 6: 1.1, 7: 0.9, 8: 0.85, 9: 0.95, 10: 0.95, 11: 0.85, 12: 1.15},
    "growth": 0.05,
    "hours": {9: 6, 10: 8, 11: 9, 12: 11, 13: 8, 14: 6, 15: 7, 16: 9, 17: 13, 18: 9},
    "lines": [0.78, 0.19, 0.03],
    "products": [
        ("B01", "Rose bouquet", "", "Bouquets", 42, 12, {"rose": 12, "gyp": 2, "wrap": 1}),
        ("B02", "Seasonal bouquet", "", "Bouquets", 34, 16, {"mixed": 10, "euc": 3, "wrap": 1}),
        ("B03", "Lily bouquet", "", "Bouquets", 30, 7, {"lily": 6, "euc": 2, "wrap": 1}),
        ("S01", "Single rose", "", "By the stem", 4, 9, {"rose": 1, "wrap": 0.25}),
        ("S02", "Tulips, bunch of ten", "", "By the stem", 13, 10, {"tulip": 10, "wrap": 0.5}),
        ("S03", "Sunflowers, bunch of five", "", "By the stem", 15, 8, {"sun": 5, "wrap": 0.5}),
        ("P01", "White orchid in a pot", "", "Plants", 28, 4, {"orchid": 1}),
        ("P02", "Winter wreath", "", "Plants", 38, 5, {"wreath": 1}),
        ("G01", "Glass vase", "", "Gifts", 18, 3, {"vase": 1}),
        ("G02", "Handwritten card", "", "Gifts", 3.5, 8, {"card": 1}),
        ("G03", "Ceramic planter", "", "Gifts", 24, 0.25, {"planter": 1}),
    ],
    "seasonal": {"S02": {1: 1.4, 2: 1.6, 3: 2, 4: 1.6, 5: 0.6, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0, 11: 0, 12: 0.5},
                 "S03": {6: 1.5, 7: 2, 8: 2.2, 9: 1.4, 10: 0.5, 11: 0, 12: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0.5},
                 "P02": {m: 0 for m in range(1, 11)} | {11: 1.6, 12: 3.5}},
    "items": {
        "rose": ("Red roses", "stem", "Polder Flowers", 0.95, 2, 3, 20, 7),
        "gyp": ("Gypsophila", "stem", "Polder Flowers", 0.45, 2, 7, 10, 10),
        "mixed": ("Mixed seasonal stems", "stem", "Green Gate Growers", 0.72, 1, 3, 25, 6),
        "euc": ("Eucalyptus", "stem", "Green Gate Growers", 0.38, 1, 7, 10, 14),
        "lily": ("Lilies", "stem", "Polder Flowers", 1.35, 2, 4, 10, 8),
        "tulip": ("Tulips", "stem", "Polder Flowers", 0.34, 2, 3, 50, 6),
        "sun": ("Sunflowers", "stem", "Green Gate Growers", 0.8, 1, 3, 10, 7),
        "orchid": ("White orchids", "pot", "Polder Flowers", 12.5, 2, 14, 4, 45),
        "wreath": ("Wreaths", "piece", "Green Gate Growers", 15, 1, 7, 4, 35),
        "vase": ("Glass vases", "piece", "Harbour Gifts", 7, 6, 45, 6, None),
        "card": ("Cards", "piece", "Harbour Gifts", 0.9, 6, 45, 25, None),
        "planter": ("Ceramic planters", "piece", "Harbour Gifts", 11, 6, 200, 12, None),
        "wrap": ("Wrapping paper and ribbon", "set", "Harbour Gifts", 0.6, 6, 30, 50, None),
    },
    "price_rises": {"rose": (date(2026, 12, 7), 1.32), "euc": (date(2026, 8, 3), 1.06)},
    "events": [(date(2025, 12, 24), "Christmas", 2.3, 5), (date(2026, 2, 14), "Valentine’s Day", 6, 3),
               (date(2026, 3, 15), "Mother’s Day", 4.2, 3), (date(2026, 12, 24), "Christmas", 2.3, 5),
               (date(2027, 2, 14), "Valentine’s Day", 6, 3)],
    "waste": [("rose", "Broken stem", 0.12, 3), ("mixed", "Broken stem", 0.1, 4), ("vase", "Broken", 0.01, 1)],
    "late": {},
    "bought_too_much": {"lily": (date(2026, 12, 15), 40)},
}


COLOUR_CODES = {"White": "WHT", "Black": "BLK", "Sand": "SND", "Blue": "BLU", "Grey": "GRY", "Green": "GRN",
                "Indigo": "IND", "Navy": "NVY", "Rust": "RST", "Natural": "NAT"}


def _clothes():
    """Every size and colour is its own product, and its own item in stock."""
    kinds = [  # code, name, group, price, cost, weight, colours, sizes, supplier
        ("TS", "Cotton T-shirt", "Tops", 24, 7.5, 16, ["White", "Black"], ["S", "M", "L", "XL"], "Loom & Co"),
        ("LS", "Linen shirt", "Tops", 58, 21, 8, ["Sand", "Blue"], ["S", "M", "L"], "Loom & Co"),
        ("KN", "Wool jumper", "Tops", 79, 31, 8, ["Grey", "Green"], ["S", "M", "L"], "North Knit"),
        ("JN", "Straight jeans", "Trousers", 69, 26, 11, ["Indigo"], ["28", "30", "32", "34"], "Denim Works"),
        ("RC", "Rain jacket", "Coats", 119, 52, 5, ["Navy"], ["S", "M", "L"], "North Knit"),
        ("SC", "Wool scarf", "Extras", 32, 11, 6, ["Rust", "Grey"], [""], "North Knit"),
        ("TB", "Tote bag", "Extras", 18, 5, 6, ["Natural"], [""], "Loom & Co"),
    ]
    size_share = {"S": 0.8, "M": 1.3, "L": 1.1, "XL": 0.5, "28": 0.6, "30": 1.2, "32": 1.3, "34": 0.8, "": 1.5}
    products, items = [], {}
    for code, name, group, price, cost, weight, colours, sizes, supplier in kinds:
        for colour in colours:
            for size in sizes:
                sku = "-".join(filter(None, [code, COLOUR_CODES[colour], size]))
                option = ", ".join(filter(None, [colour, size]))
                share = weight * size_share[size] / len(colours) / len(sizes)
                products.append((sku, name, option, group, price, share, {sku: 1}))
                items[sku] = (f"{name}, {option}", "piece", supplier, cost, 12, 35, 3, None)
    cold = {10: 1.3, 11: 1.8, 12: 2.2, 1: 1.7, 2: 1.2, 3: 0.6, 4: 0.3, 5: 0.1, 6: 0, 7: 0, 8: 0.1, 9: 0.6}
    warm = {4: 1, 5: 1.8, 6: 2.4, 7: 2.4, 8: 1.8, 9: 0.6, 10: 0.15, 11: 0.04, 12: 0.01, 1: 0, 2: 0.1, 3: 0.4}
    seasonal = {p[0]: cold if p[0][:2] in ("KN", "SC") else warm for p in products if p[0][:2] in ("KN", "SC", "LS")}
    return products, items, seasonal


_products, _items, _seasonal = _clothes()
CLOTHES = {
    "key": "clothes",
    "costs": [("Rent", 2400), ("Wages", 4600), ("Power, card fees", 480), ("Insurance", 120)],  # a month
    "settings": {"Shop": "Plain Thread", "Currency": "€", "Slow stock after (days)": 60,
                 "Price rise to mention (%)": 6},
    "receipts_a_day": 10,
    "weekdays": [0.7, 0.75, 0.85, 0.95, 1.2, 1.9, 0],
    "months": {1: 0.85, 2: 0.8, 3: 0.95, 4: 1, 5: 1.05, 6: 1.1, 7: 1, 8: 0.85, 9: 1.05, 10: 1.05, 11: 1.15, 12: 1.45},
    "growth": -0.04,
    "hours": {10: 5, 11: 8, 12: 10, 13: 9, 14: 7, 15: 8, 16: 11, 17: 13, 18: 10, 19: 5},
    "lines": [0.72, 0.23, 0.05],
    "products": _products,
    "seasonal": _seasonal,
    "items": _items,
    "price_rises": {f"JN-IND-{size}": (date(2026, 11, 3), 1.12) for size in ("28", "30", "32", "34")},
    "delivered_together": 2,  # letters of the item id: all sizes of a style come in one box
    "events": [(date(2025, 11, 28), "Black Friday", 2.2, 3), (date(2025, 12, 24), "Christmas", 1.4, 8),
               (date(2026, 11, 27), "Black Friday", 2.2, 3), (date(2026, 12, 24), "Christmas", 1.4, 8)],
    "waste": [],
    "returns": {"JN": 0.16, "LS": 0.08, "TS": 0.05, "KN": 0.07, "RC": 0.09},
    "late": {"KN-GRY-M": 60, "TS-BLK-M": 50},
}

SHOPS = [CAFE, FLOWERS, CLOTHES]
