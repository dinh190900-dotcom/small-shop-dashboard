"""Turns a clean invented shop into the kind of workbook a busy owner really keeps.
Each shop is untidy in its own way. The clean version is never written into the file."""
import random
from collections import defaultdict
from datetime import date, datetime, timedelta

from openpyxl import Workbook

COMMA = ", "


def names(shop):
    """Product and item by id, with the readable name."""
    products = {p["id"]: p for p in shop["products"]}
    items = {i["id"]: i for i in shop["items"]}
    return products, items


def fixed_costs(book, title, shop):
    """The insurance is paid once a year, and the amounts are typed as text."""
    sign = shop["settings"]["Currency"]
    rows = [[c["name"].upper(), f"{sign} {c['month'] * 12:,}", "a year"] if c["name"] == "Insurance" else
            [c["name"].lower(), f"{sign}{c['month']:,}", "a month"] for c in shop["costs"]]
    sheet(book, title, [["what", "how much", "when"]] + rows)


def sheet(book, title, rows):
    tab = book.create_sheet(title)
    for row in rows:
        tab.append(row)
    return tab


def new_book():
    book = Workbook()
    book.remove(book.active)
    return book


# ---------------------------------------------------------------- café: one tab a month, typed by hand

CAFE_NAMES = {
    "Latte": ["Latte", "Latte", "latte", "LATTE ", "Late", "Cafe latte"],
    "Iced black coffee": ["Iced black coffee", "Iced black", "iced black coffee", "Ice black coffe"],
    "Pour-over": ["Pour-over", "Pour over", "pourover"],
    "Vietnamese iced coffee": ["Vietnamese iced coffee", "Viet iced coffee", "Vietnamese ice coffee", "VN iced coffee"],
    "Iced matcha latte": ["Iced matcha latte", "Matcha latte", "Iced macha latte", "matcha"],
    "Hot chocolate": ["Hot chocolate", "Hot choc", "hot chocolate "],
    "Cinnamon latte": ["Cinnamon latte", "Cinamon latte", "Cinnamon late"],
    "Croissant": ["Croissant", "croissant", "Crossiant", "Croisant"],
    "Baked cheesecake": ["Baked cheesecake", "Cheesecake", "cheese cake"],
    "Cat biscuits": ["Cat biscuits", "Biscuits (cat)", "cat biscuit"],
}
CAFE_SUPPLIERS = {
    "Hill Road Roasters": ["Hill Road Roasters", "Hill Rd Roasters", "hill road"],
    "Maple Dairy": ["Maple Dairy", "MAPLE DAIRY", "Maple dairy ltd"],
    "City Wholesale": ["City Wholesale", "City wholesale", "Citywholesale"],
    "Green Leaf Tea": ["Green Leaf Tea", "GreenLeaf"],
    "Oven Lane Bakery": ["Oven Lane Bakery", "Oven Lane", "oven ln bakery"],
}


def cafe_amount(rng, amount, unit):
    if unit in ("kg", "l") and rng.random() < 0.35:
        return f"{round(amount * 1000)} {'g' if unit == 'kg' else 'ml'}"
    return f"{amount:g}{rng.choice([' ', ''])}{unit}" if unit in ("kg", "l") else f"{amount:g} {unit}"


def cafe(shop):
    rng = random.Random("cafe mess")
    products, items = names(shop)
    book = new_book()
    months = defaultdict(list)
    for sale in shop["sales"]:
        months[sale["date"].replace(day=1)].append(sale)
    for i, (month, sales) in enumerate(months.items()):
        swapped = i % 4 == 2
        head = ["Date", "Time", "Receipt no", "Item", "Qty", "Price", "Amount"]
        if i % 3 == 1:
            head = ["date", "time", "rcpt", "product", "how many", "price each", "total"]
        if swapped:
            head[4], head[5] = head[5], head[4]
        rows = [[f"CATNAP  sales for {month:%B}"], [], head]
        day_total, last = 0, sales[0]["date"]

        def end_of_day():
            rows.append([None, None, None, rng.choice(["TOTAL", "Total for the day"]), None, None, round(day_total, 2)])
            if rng.random() < 0.3:
                rows.append([])

        for sale in sales:
            if sale["date"] != last:
                end_of_day()
                day_total, last = 0, sale["date"]
            amount = sale["quantity"] * sale["price"]
            day_total += amount
            when = [sale["date"], sale["date"].strftime("%d/%m/%Y"), f"{sale['date'].day} {sale['date']:%b %y}"][i % 3]
            quantity = f"x{sale['quantity']}" if rng.random() < 0.02 else sale["quantity"]
            price = f"${sale['price']:.2f}" if rng.random() < 0.2 else sale["price"]
            row = [when, sale["time"], sale["receipt"], rng.choice(CAFE_NAMES[products[sale["product"]]["name"]]),
                   quantity, price, amount]
            if rng.random() < 0.004:
                row[0] = None  # forgot the date
            if swapped:
                row[4], row[5] = row[5], row[4]
            rows.append(row)
            if rng.random() < 0.003:
                rows.append(list(row))  # typed twice
        end_of_day()
        sheet(book, f"{month:%b %Y}" if i % 2 else f"{month:%b %y}".lower(), rows)

    rows = [["What we bought"], ["date", "what", "how much", "paid", "from", "best before"]]
    wrong_cost, no_cost = 311, 498
    for i, buy in enumerate(shop["purchases"]):
        item = items[buy["item"]]
        paid = f"${buy['cost']:.2f}" if rng.random() < 0.3 else buy["cost"]
        paid = round(buy["cost"] * 10, 2) if i == wrong_cost else None if i == no_cost else paid
        best = buy["best_before"]
        rows.append([buy["date"] if rng.random() < 0.6 else buy["date"].strftime("%d/%m/%Y"),
                     item["name"].lower() if rng.random() < 0.2 else item["name"],
                     cafe_amount(rng, buy["amount"], item["unit"]), paid, rng.choice(CAFE_SUPPLIERS[buy["supplier"]]),
                     best and (best if rng.random() < 0.6 else best.strftime("%d.%m.%Y"))])
    sheet(book, "Buying", rows)
    reasons = {"Past its date": ["past its date", "out of date", "expired"], "Spilled": ["spilled"],
               "Dropped": ["dropped", "fell"], "Damaged box": ["damaged box"]}
    rows = [["Thrown away"]]
    for waste in shop["waste"]:
        item = items[waste["item"]]
        rows.append([f"{waste['date']:%d/%m/%Y}: {cafe_amount(rng, waste['amount'], item['unit'])} "
                     f"{item['name'].lower()}, {rng.choice(reasons[waste['reason']])}"])
    sheet(book, "bin", rows)
    rows = [["Menu"], ["", "price", "what goes in"]]
    group = None
    for product in shop["products"]:
        if product["group"] != group:
            group = product["group"]
            rows.append([group.upper()])
        parts = [r for r in shop["recipes"] if r["product"] == product["id"]]
        text = " + ".join(f"{r['amount'] * 1000:g} {'g' if items[r['item']]['unit'] == 'kg' else 'ml'} {items[r['item']]['name']}"
                          if items[r["item"]]["unit"] in ("kg", "l")
                          else f"{r['amount']:g} {items[r['item']]['unit']} {items[r['item']]['name']}" for r in parts)
        rows.append([product["name"], f"${product['price']:g}", text])
    sheet(book, "menu", rows)
    sheet(book, "suppliers", [["who", "what", "days to come"]] +
          [[i["supplier"], i["name"], f"{i['lead']} days" if i["lead"] > 1 else "next day"] for i in shop["items"]])
    fixed_costs(book, "to pay", shop)
    return book


# ---------------------------------------------------------------- flowers: a notebook copied into Excel

FLOWER_NAMES = {
    "Rose bouquet": ["Rose bouquet", "Roses bouquet", "rose bqt"], "Seasonal bouquet": ["Seasonal bouquet", "Seasonal", "seasonal bqt"],
    "Lily bouquet": ["Lily bouquet", "Lillies bouquet", "lily bqt"], "Single rose": ["Single rose", "1 rose", "single rose"],
    "Tulips, bunch of ten": ["Tulips x10", "Tulips (10)", "tulips bunch"],
    "Sunflowers, bunch of five": ["Sunflowers x5", "Sunflowers (5)"],
    "White orchid in a pot": ["Orchid", "White orchid", "orchid pot"], "Winter wreath": ["Wreath", "Winter wreath", "xmas wreath"],
    "Glass vase": ["Vase", "Glass vase"], "Handwritten card": ["Card", "card", "Handwritten card"],
    "Ceramic planter": ["Planter", "Ceramic planter"],
}


def flowers(shop):
    rng = random.Random("flower mess")
    products, items = names(shop)
    book = new_book()
    head = ["Day", "Time", "No.", "Sold", "How many", "Each", "Paid"]
    notes = {date(2026, 2, 13): "VALENTINES!!! queue out the door", date(2026, 3, 14): "mothers day tomorrow, order early next year",
             date(2025, 12, 23): "last day for wreaths"}
    rows, day, receipt, told = [head], None, None, set()
    for i, sale in enumerate(shop["sales"]):
        if i and i % 55 == 0:
            rows.append(head)  # the heading of every printed page
        if sale["date"] in notes and sale["date"] not in told:
            told.add(sale["date"])
            rows.append([None, None, None, notes[sale["date"]]])
        same_day, same_receipt = sale["date"] == day, sale["receipt"] == receipt
        day, receipt = sale["date"], sale["receipt"]
        price = sale["price"]
        each = rng.choice([price, price, f"£{price:g}", f"{price:.2f} GBP", f"£ {price:.2f}"])
        rows.append([None if same_day else f"{day:%a} {day.day} {day:%b}", None if same_receipt else sale["time"].replace(":", "."),
                     None if same_receipt else sale["receipt"], rng.choice(FLOWER_NAMES[products[sale["product"]]["name"]]),
                     {1: None, 2: "two"}.get(sale["quantity"]) if rng.random() < 0.15 else sale["quantity"],
                     each, sale["quantity"] * price])
    sheet(book, "Sales book", rows)

    packs = {i["id"]: pack for i, pack in zip(shop["items"], (20, 10, 25, 10, 10, 50, 10, 4, 4, 6, 25, 12, 50))}
    rows = [["Deliveries"], [], ["When", "Flower / item", "Packs", "Bill", "Keeps", "Grower"]]
    for i, buy in enumerate(shop["purchases"]):
        pack = packs[buy["item"]]
        best = buy["best_before"]
        row = [datetime.combine(buy["date"], datetime.min.time()) if i % 3 else f"{buy['date'].day}-{buy['date']:%b-%Y}",
               items[buy["item"]]["name"], f"{round(buy['amount'] / pack)} x {pack}",
               f"£{buy['cost']:.2f}" if i % 4 == 0 else buy["cost"],
               f"{(best - buy['date']).days} days" if best else "-", buy["supplier"]]
        rows.append(row)
        if rng.random() < 0.02:  # typed in once from the note and once from the bill
            rows.append([buy["date"].strftime("%d/%m/%Y"), row[1].upper(), row[2], buy["cost"], row[4], row[5] + " (bill)"])
    sheet(book, "deliveries", rows)
    rows = [["date", "item", "number", "why"]]
    for waste in shop["waste"]:
        rows.append([waste["date"], items[waste["item"]]["name"], -waste["amount"],
                     {"Past its date": rng.choice(["wilted", "old", "past date"]), "Broken stem": "snapped", "Broken": "broken"}[waste["reason"]]])
    sheet(book, "Compost", rows)
    used = list(items)
    rows = [["", "group", "price"] + [items[i]["name"] for i in used]]
    for product in shop["products"]:
        parts = {r["item"]: r["amount"] for r in shop["recipes"] if r["product"] == product["id"]}
        rows.append([product["name"], product["group"], product["price"]] + [parts.get(i) for i in used])
    sheet(book, "what goes in", rows)
    sheet(book, "Growers", [["Item", "Counted in", "From", "Days to arrive"]] +
          [[i["name"], i["unit"], i["supplier"], i["lead"]] for i in shop["items"]])
    sheet(book, "dates", [["Big days"]] + [[f"{e['name']} {e['date']:%d/%m/%Y}"] for e in shop["events"]])
    fixed_costs(book, "Bills", shop)
    return book


# ---------------------------------------------------------------- clothes: two tills that do not agree

SIZES = {"S": ["S", "Small", "small"], "M": ["M", "Medium", "med"], "L": ["L", "Large"], "XL": ["XL", "X-Large", "xl"]}
STYLE_CODES = {"Cotton T-shirt": "TS", "Linen shirt": "LS", "Wool jumper": "KN", "Straight jeans": "JN", "Rain jacket": "RC",
               "Wool scarf": "SC", "Tote bag": "TB"}


def euro(amount):
    return f"{amount:,.2f} €".replace(",", " ").replace(".", ",")


def clothes(shop):
    rng = random.Random("clothes mess")
    products, _ = names(shop)
    book = new_book()
    new_till, overlap_ends = date(2026, 4, 1), date(2026, 4, 8)
    old, new, refunds = [["DATE", "TIME", "REF", "DESCRIPTION", "QTY", "UNIT PRICE"]], \
        [["created_at", "receipt", "sku", "qty", "price"]], [["Refund date", "Ref", "Article", "Pieces", "Money back"]]
    for sale in shop["sales"]:
        product = products[sale["product"]]
        if sale["quantity"] < 0:
            refunds.append([f"{sale['date'].day} {sale['date']:%B %Y}", sale["receipt"], sale["product"], -sale["quantity"],
                            euro(-sale["quantity"] * sale["price"])])
            continue
        if sale["date"] < overlap_ends:
            colour, _, size = product["option"].partition(COMMA)
            size = rng.choice(SIZES.get(size, [size]))
            old.append([sale["date"].strftime("%m/%d/%Y"), sale["time"], sale["receipt"].replace("R", ""),
                        " ".join(filter(None, [product["name"], colour, size])), sale["quantity"], sale["price"]])
        if sale["date"] >= new_till:
            code = sale["product"].lower() if rng.random() < 0.1 else sale["product"]
            new.append([f"{sale['date']}T{sale['time']}:00", sale["receipt"], code, sale["quantity"], euro(sale["price"])])
            if rng.random() < 0.002:
                new.append([f"{sale['date']}T{sale['time']}:00", "TEST", "TEST", 1, euro(9999)])
    unknown = [f"{date(2026, 6, 12)}T16:41:00", "R9001", "XX-000", 1, euro(45)]
    new.insert(1500, unknown)
    sheet(book, "till_export_new", new)
    sheet(book, "old till", old)
    sheet(book, "Refunds", refunds)

    columns = ["S", "M", "L", "XL", "28", "30", "32", "34", "one size"]
    boxes = defaultdict(dict)
    for buy in shop["purchases"]:
        product = products[buy["item"]]
        colour, _, size = product["option"].partition(COMMA)
        each = buy["cost"] / buy["amount"]
        boxes[(buy["date"], product["name"], colour, buy["supplier"])][size or "one size"] = (buy["amount"], each)
    rows = [["Stock in"], ["Date", "Style", "Colour", *columns, "Cost per piece", "Supplier"]]
    for (day, style, colour, supplier), sizes in boxes.items():
        each = sum(e for _, e in sizes.values()) / len(sizes)
        rows.append([day.strftime("%d.%m.%y"), style, colour, *[sizes[c][0] if c in sizes else None for c in columns],
                     euro(round(each, 2)), supplier])
    sheet(book, "stock in", rows)
    styles = dict.fromkeys((p["name"], p["group"], p["price"], i["supplier"], i["lead"])
                           for p, i in zip(shop["products"], shop["items"]))
    sheet(book, "Styles", [["Code", "Style", "Group", "Price", "Supplier", "Delivery"]] +
          [[STYLE_CODES[name], name, group, euro(price), supplier, f"{lead} days"] for name, group, price, supplier, lead in styles])
    codes = dict.fromkeys((p["id"].split("-")[1], p["option"].partition(COMMA)[0]) for p in shop["products"])
    sheet(book, "Colours", [["Code", "Colour"]] + [list(c) for c in codes])
    sheet(book, "Sales days", [["when", "what"]] + [[e["date"], e["name"]] for e in shop["events"]])
    fixed_costs(book, "Overheads", shop)
    return book


MESS = {"cafe": cafe, "flowers": flowers, "clothes": clothes}
