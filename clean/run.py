"""Cleans the untidy workbooks: python clean/run.py [shop]"""
import sys
from importlib import import_module
from pathlib import Path

from openpyxl import load_workbook

from book import write_book
from tools import Log

SAMPLES = Path(__file__).parent.parent / "samples"


def clean_shop(key):
    log = Log()
    book = load_workbook(SAMPLES / f"{key}-before.xlsx", read_only=False)
    return import_module(key).clean(book, log), log


if __name__ == "__main__":
    for key in sys.argv[1:] or ["cafe", "flowers", "clothes"]:
        data, log = clean_shop(key)
        write_book(data, log, SAMPLES / f"{key}-after.xlsx")
        repaired = sum(entry["count"] for entry in log.changes.values())
        print(f"{key}: {len(data['sales'])} sales, {len(data['purchases'])} deliveries, "
              f"{repaired} repairs, {len(log.questions)} questions for the owner")
