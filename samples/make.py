"""Writes the untidy workbook of every invented shop: python samples/make.py"""
from pathlib import Path

from mess import MESS
from shops import SHOPS
from simulate import Shop

HERE = Path(__file__).parent

if __name__ == "__main__":
    for shop in SHOPS:
        path = HERE / f"{shop['key']}-before.xlsx"
        MESS[shop["key"]](Shop(shop).run()).save(path)
        print(path.name, f"{path.stat().st_size // 1024} KB")
