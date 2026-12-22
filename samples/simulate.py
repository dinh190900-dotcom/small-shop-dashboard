"""Runs an invented shop day by day: deliveries come, people buy, things go past their date.
Nothing here is real. The same seed always gives the same shop."""
import math
import random
from collections import defaultdict, deque
from datetime import timedelta

from shops import START, TODAY


def poisson(rng, mean):
    limit, count, product = math.exp(-mean), 0, rng.random()
    while product > limit:
        count, product = count + 1, product * rng.random()
    return count


def event_factor(shop, day):
    """People buy more in the last days before an event."""
    for when, _, factor, days in shop["events"]:
        left = (when - day).days
        if 0 <= left < days:
            return 1 + (factor - 1) * (1 - left / (days + 1))
    return 1


class Shop:
    def __init__(self, shop):
        self.shop = shop
        self.rng = random.Random(shop["key"])
        self.stock = {item: deque() for item in shop["items"]}  # deliveries, oldest first: [amount, best before]
        self.used = defaultdict(lambda: deque(maxlen=21))
        self.today_used = defaultdict(float)
        self.sales, self.purchases, self.waste, self.to_return = [], [], [], []
        self.receipt = 1000

    def on_hand(self, item):
        return sum(lot[0] for lot in self.stock[item])

    def expected(self, day):
        shop = self.shop
        growth = 1 + shop["growth"] * (day - START).days / 365
        return (shop["receipts_a_day"] * shop["weekdays"][day.weekday()] * shop["months"][day.month]
                * event_factor(shop, day) * growth)

    def weight(self, product, day):
        return product[5] * self.shop["seasonal"].get(product[0], {}).get(day.month, 1)

    def planned_use(self, item, day, days):
        """What a careful owner would expect to use in the next days."""
        lines_each = 1 + self.shop["lines"][1] + 2 * self.shop["lines"][2]
        need = 0
        for ahead in range(days):
            then = day + timedelta(ahead)
            total = sum(self.weight(p, then) for p in self.shop["products"])
            each = sum(self.weight(p, then) / total * p[6].get(item, 0) for p in self.shop["products"])
            need += self.expected(then) * lines_each * each
        return need

    def deliveries(self, day):
        for item, (when, amount) in self.shop.get("bought_too_much", {}).items():
            if day == when:
                self.receive(day, item, amount)
        together = self.shop.get("delivered_together")
        boxes = list(dict.fromkeys(item[:together] for item in self.shop["items"]))
        for item, spec in self.shop["items"].items():
            i = boxes.index(item[:together])
            _, _, _, _, lead, every, pack, keeps = spec
            if (day - START).days % every != (0 if day == START else i % every) and day != START:
                continue
            late = self.shop["late"].get(item)
            if late and (TODAY - day).days < late:
                continue  # the owner forgot to order it
            days = every + (2 if keeps and keeps < 15 else min(lead, 10))
            wanted = self.planned_use(item, day, min(days, keeps or days)) * self.rng.uniform(0.98, 1.22)
            missing = wanted - self.on_hand(item)
            packs = math.ceil(missing / pack) if missing > 0 else 0
            if not packs:
                continue
            self.receive(day, item, round(packs * pack, 3))

    def receive(self, day, item, amount):
        _, _, supplier, cost, _, _, _, keeps = self.shop["items"][item]
        when, factor = self.shop["price_rises"].get(item, (None, 1))
        price = cost * (1 + 0.03 * (day - START).days / 365) * (factor if when and day >= when else 1)
        price = round(price, 2 if price >= 5 else 4)
        best_before = day + timedelta(keeps) if keeps else None
        self.stock[item].append([amount, best_before])
        self.purchases.append({"date": day, "item": item, "amount": amount, "cost": round(price * amount, 2),
                               "supplier": supplier, "best_before": best_before})

    def take(self, item, amount):
        lots = self.stock[item]
        while amount > 1e-9 and lots:
            part = min(amount, lots[0][0])
            lots[0][0] -= part
            amount -= part
            if lots[0][0] < 1e-9:
                lots.popleft()

    def sell(self, day):
        rng, shop = self.rng, self.shop
        hours, hour_weights = zip(*shop["hours"].items())
        moments = sorted((rng.choices(hours, hour_weights)[0], rng.randrange(60))
                         for _ in range(poisson(rng, self.expected(day)))) if self.expected(day) else []
        for hour, minute in moments:
            self.receipt += 1
            chosen = set()
            for _ in range(rng.choices([1, 2, 3], shop["lines"])[0]):
                product = rng.choices(shop["products"], [self.weight(p, day) for p in shop["products"]])[0]
                if product[0] in chosen:
                    continue
                chosen.add(product[0])
                quantity = 2 if rng.random() < 0.09 else 1
                if any(self.on_hand(item) < each * quantity for item, each in product[6].items()):
                    continue  # sold out
                for item, each in product[6].items():
                    self.take(item, each * quantity)
                self.add_sale(day, hour, minute, self.receipt, product, quantity)
                if rng.random() < shop.get("returns", {}).get(product[0][:2], 0):
                    self.to_return.append((day + timedelta(rng.randint(2, 14)), product))

    def add_sale(self, day, hour, minute, receipt, product, quantity):
        self.sales.append({"date": day, "time": f"{hour:02}:{minute:02}", "receipt": f"R{receipt}",
                           "product": product[0], "quantity": quantity, "price": product[4]})

    def take_back(self, day):
        if not self.shop["weekdays"][day.weekday()]:
            return
        for due, product in [entry for entry in self.to_return if entry[0] <= day]:
            self.to_return.remove((due, product))
            self.receipt += 1
            self.add_sale(day, 11, self.rng.randrange(60), self.receipt, product, -1)
            for item, each in product[6].items():
                self.stock[item].appendleft([each, None])

    def throw_away(self, day):
        for item, reason, chance, amount in self.shop["waste"]:
            if self.rng.random() < chance and self.on_hand(item) > amount:
                self.take(item, amount)
                self.waste.append({"date": day, "item": item, "amount": amount, "reason": reason})
        if (TODAY - day).days < 2:
            return  # nobody has cleared the shelf yet
        for item, lots in self.stock.items():
            old = sum(lot[0] for lot in lots if lot[1] and lot[1] < day)
            if old > 1e-6:
                self.stock[item] = deque(lot for lot in lots if not (lot[1] and lot[1] < day))
                self.waste.append({"date": day, "item": item, "amount": round(old, 3), "reason": "Past its date"})

    def run(self):
        day = START
        while day <= TODAY:
            self.deliveries(day)
            self.take_back(day)
            self.sell(day)
            self.throw_away(day)
            day += timedelta(1)
        shop = self.shop
        return {
            "key": shop["key"],
            "settings": {"Shop": shop["settings"]["Shop"], "Currency": shop["settings"]["Currency"], "Today": TODAY,
                         **{k: v for k, v in shop["settings"].items() if k not in ("Shop", "Currency")}},
            "products": [dict(zip(("id", "name", "option", "group", "price"), p)) for p in shop["products"]],
            "items": [{"id": item, "name": s[0], "unit": s[1], "supplier": s[2], "lead": s[4]}
                      for item, s in shop["items"].items()],
            "recipes": [{"product": p[0], "item": item, "amount": amount}
                        for p in shop["products"] for item, amount in p[6].items()],
            "purchases": self.purchases, "sales": self.sales, "waste": self.waste,
            "costs": [{"name": name, "month": amount} for name, amount in shop["costs"]],
            "events": [{"date": e[0], "name": e[1]} for e in shop["events"]],
        }
