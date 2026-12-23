"""The invented shops are known exactly, so the cleaned rows can be compared with the truth, row by row."""
import json
import sys
import unittest
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).parent.parent
sys.path[:0] = [str(ROOT / "samples"), str(ROOT / "clean")]

from compare import SHOWN, compare  # noqa: E402
from run import clean_shop  # noqa: E402
from shops import SHOPS  # noqa: E402
from simulate import Shop  # noqa: E402

ASKED = {"cafe": 2, "flowers": 0, "clothes": 1}


class CleanedRows(unittest.TestCase):
    maxDiff = 2000

    def test_every_row_matches_the_truth(self):
        for shop in SHOPS:
            truth, (data, log) = Shop(shop).run(), clean_shop(shop["key"])
            products = {p["id"]: p for p in truth["products"]}
            items = {i["id"]: i["name"] for i in truth["items"]}
            asked = {q["row"] for q in log.questions if q["where"] == "Purchases"}

            def same(what, wanted, found):
                with self.subTest(shop=shop["key"], what=what):
                    wanted, found = Counter(wanted), Counter(found)
                    self.assertEqual((list((wanted - found).items())[:4], list((found - wanted).items())[:4]), ([], []))

            same("sales", [(s["date"], s["receipt"], products[s["product"]]["name"], products[s["product"]]["option"], s["quantity"], s["price"])
                           for s in truth["sales"]],
                 [(s["date"], s["receipt"], s["product"], s["option"], s["quantity"], s["price"]) for s in data["sales"]])
            same("times", [(s["receipt"], s["time"]) for s in truth["sales"] if s["quantity"] > 0],
                 [(s["receipt"], s["time"]) for s in data["sales"] if s["quantity"] > 0])
            costs = {(p["date"], p["item"]) for p in data["purchases"] if p.get("row") in asked}
            same("purchases", [(p["date"], items[p["item"]], p["amount"], p["supplier"], p["best_before"],
                                None if (p["date"], items[p["item"]]) in costs else p["cost"]) for p in truth["purchases"]],
                 [(p["date"], p["item"], p["amount"], p["supplier"], p["best_before"],
                   None if (p["date"], p["item"]) in costs else p["cost"]) for p in data["purchases"]])
            same("waste", [(w["date"], items[w["item"]], w["amount"], w["reason"]) for w in truth["waste"]],
                 [(w["date"], w["item"], w["amount"], w["reason"]) for w in data["waste"]])
            same("recipes", [(products[r["product"]]["name"], items[r["item"]], r["amount"]) for r in truth["recipes"]] if data["recipes"] else [],
                 [(r["product"], r["item"], r["amount"]) for r in data["recipes"]])
            same("products", [(p["name"], p["option"], p["group"], p["price"]) for p in truth["products"]],
                 [(p["name"], p["option"], p["group"], p["price"]) for p in data["products"]])
            same("items", [(i["name"], i["unit"], i["supplier"], i["lead"]) for i in truth["items"]],
                 [(i["name"], i["unit"], i["supplier"], i["lead"]) for i in data["items"]])
            same("costs", [(c["name"], c["month"]) for c in truth["costs"]], [(c["name"], c["month"]) for c in data["costs"]])
            same("events", [(e["date"].isoformat(), e["name"]) for e in truth["events"]], data["events"])
            same("settings", [(k, str(v)) for k, v in truth["settings"].items()], [(k, str(v)) for k, v in data["settings"].items()])

            with self.subTest(shop=shop["key"], what="questions"):
                self.assertEqual(len(log.questions), ASKED[shop["key"]])


class BeforeAndAfter(unittest.TestCase):
    def test_the_steps_lead_to_the_clean_total_and_the_page_is_up_to_date(self):
        saved = json.loads((ROOT / "samples" / "compare.json").read_text(encoding="utf-8"))
        for key in SHOWN:
            with self.subTest(shop=key):
                shop = compare(key)  # stops by itself when a line is lost or counted twice
                money = shop["money"]
                self.assertEqual(round(money["before"] + sum(value for _, value in money["steps"]), 2), money["after"])
                self.assertEqual(json.loads(json.dumps(shop)), saved[key], "run npm run compare")


if __name__ == "__main__":
    unittest.main()
