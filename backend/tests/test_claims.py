"""Numeric checks only use the submitted CV and the generated text."""

import pytest

from app.claims import find_unverified_claims


@pytest.mark.parametrize(
    ("cv", "text", "expected"),
    [
        ("帶領 30 人", "帶領30人，效率提高30%，營收成長 30 %", ["30%"]),
        ("2022 年起維護", "2022年起維護，2023年接手 5 人團隊", ["2023年", "5 人"]),
        ("預算 NT$ 10000", "預算 NT$10,000，另節省 2.5萬元", ["2.5萬元"]),
        ("成長１２．５％", "成長 12.5%", []),
        ("Managed 18 people", "Managed 8 people for 2 years", ["8 people", "2 years"]),
        ("", "節省 8,000 元，帶領 3 人，節省 8000元", ["8,000 元", "3 人"]),
        ("預算 $20K，管理 8 個專案", "負責 $20M，帶領 8 名工程師", ["$20M", "8 名"]),
        ("-20%，5%", "20%，.5%", ["20%", ".5%"]),
        ("2020-2023，3 年", "2023，3+ 年", ["3+ 年"]),
        ("Led 5 people for 2 years", "帶領 5 位成員 2 年", []),
        ("曾擔任工程師", "曾擔任產品經理", []),
    ],
)
def test_find_unverified_claims(cv, text, expected):
    assert find_unverified_claims(cv, text) == expected
