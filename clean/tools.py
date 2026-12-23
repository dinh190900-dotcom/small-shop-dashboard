"""Shared tools for reading untidy cells. Nothing here guesses silently:
every repair is counted in the log, and what cannot be known becomes a question for the owner."""
import re
from datetime import date, datetime
from statistics import median

DATE_SHAPES = {  # a file says which order its days and months are in
    "day first": ["%d/%m/%Y", "%d.%m.%Y", "%d.%m.%y", "%d %b %y", "%d %b %Y", "%d %B %Y", "%d-%b-%Y", "%Y-%m-%d"],
    "month first": ["%m/%d/%Y"],
}


class Log:
    """What was repaired, how often, and with one example."""

    def __init__(self):
        self.changes = {}
        self.questions = []
        self.left_out = {}  # (sheet, row) of the old file: why it is not in the clean one

    def fixed(self, where, what, before, after):
        entry = self.changes.setdefault((where, what), {"count": 0, "before": before, "after": after})
        entry["count"] += 1

    def leave_out(self, at, where, what, before, after="left out"):
        self.left_out[at] = what
        self.fixed(where, what, before, after)

    def ask(self, where, row, problem, used):
        self.questions.append({"where": where, "row": row, "problem": problem, "used": used})


def tidy(value):
    return re.sub(r"\s+", " ", str(value)).strip() if value is not None else ""


def read_date(value, log, where, order="day first"):
    if isinstance(value, datetime):
        return value.date()
    if isinstance(value, date):
        return value
    text = tidy(value)
    for shape in DATE_SHAPES[order]:
        try:
            found = datetime.strptime(text, shape).date()
        except ValueError:
            continue
        log.fixed(where, "Dates typed as text turned into real dates", text, found.isoformat())
        return found
    return None


def read_number(value, log, where, what="Amounts typed as text turned into numbers"):
    """Understands $4.50, £ 42.00, 42.00 GBP, 1 240,00 € and x2."""
    if isinstance(value, (int, float)):
        return value
    text = re.sub(r"[^\d.,-]", "", tidy(value))
    if not re.search(r"\d", text):
        return None
    if re.search(r",\d{1,2}$", text):
        text = text.replace(".", "").replace(",", ".")
    number = float(text.replace(",", ""))
    log.fixed(where, what, tidy(value), f"{number:g}")
    return number


SMALL_UNITS = {"g": ("kg", 1000), "ml": ("l", 1000)}


def read_costs(tab, log):
    """Rent, wages and the like, all brought to one month."""
    rows = []
    for name, amount, when in tab.iter_rows(min_row=2, values_only=True):
        month = read_number(amount, log, "Costs")
        if when == "a year":
            log.fixed("Costs", "Yearly bills spread over twelve months", f"{amount} {when}", f"{month / 12:g} a month")
            month /= 12
        rows.append({"name": tidy(name).capitalize(), "month": month})
    return rows


def read_amount(text, unit, log, where):
    """'500 g' for something counted in kg gives 0.5."""
    number, written = re.fullmatch(r"([\d.]+)\s*(\w+)", tidy(text)).groups()
    if written == unit:
        return float(number)
    bigger, times = SMALL_UNITS[written]
    if bigger != unit:
        raise ValueError(f"{text!r} does not fit {unit!r}")
    amount = float(number) / times
    log.fixed(where, "Different units brought to one unit", tidy(text), f"{amount:g} {unit}")
    return amount


class Names:
    """One right name for every spelling. The list of spellings is short, so a person can check it."""

    def __init__(self, right_names, other_spellings, log, where):
        self.log, self.where = log, where
        self.known = {self.key(name): name for name in right_names}
        for name, spellings in other_spellings.items():
            if name not in right_names:
                raise ValueError(f"{name!r} is not in the list of names")
            self.known.update({self.key(spelling): name for spelling in spellings})

    @staticmethod
    def key(text):
        return re.sub(r"[^a-z0-9]", "", tidy(text).lower())

    def find(self, value):
        name = self.known.get(self.key(value))
        if name and name != value:
            self.log.fixed(self.where, "Different spellings brought to one name", str(value), name)
        return name


def drop_repeats(rows, key, log, where, what):
    seen, kept = set(), []
    for row in rows:
        if key(row) in seen:
            log.leave_out(row["at"], where, what, ", ".join(str(part) for part in key(row)), "counted once")
        else:
            seen.add(key(row))
            kept.append(row)
    return kept


def check_costs(purchases, log, where="Purchases"):
    """A bill that is missing, or many times the usual price, is a question. Until the owner answers,
    the usual price is used, so one slip does not bend every total."""
    each = {}
    for row in purchases:
        if row["cost"]:
            each.setdefault(row["item"], []).append(row["cost"] / row["amount"])
    for row in purchases:
        usual = median(each[row["item"]]) if row["item"] in each else None
        if usual is None:
            continue
        wanted = round(usual * row["amount"], 2)
        if not row["cost"]:
            problem = f"No price for {row['amount']:g} {row['item']} on {row['date']}"
        elif not 1 / 3 < row["cost"] / row["amount"] / usual < 3:
            problem = f"{row['amount']:g} {row['item']} on {row['date']} cost {row['cost']:.2f}, usually about {wanted:.2f}"
        else:
            continue
        row["cost"] = wanted
        log.ask(where, row.get("row"), problem, f"{wanted:.2f}, the usual price")


