"""Flag numeric claims in generated text for the applicant to review."""

import re
import unicodedata

# Keep units attached: 30 people in the CV cannot substantiate a 30% improvement.
_NUMBER = re.compile(
    r"(?:(?<![\d%])[-−+])?"
    r"(?:(?:NT\$|US\$|[$€£¥]|新[臺台]幣)[ \t]*)?"
    r"(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?|\.\d+)\+?"
    r"(?:[ \t]*(?:"
    r"%|年|個?人|位|名|美元|元"
    r"|(?:[十百千]?[萬億]|[十百千])(?:美元|元|人|位|名)?"
    r"|(?:years?|people|hundred|thousand|million|billion|trillion|[kmb])(?![a-z])"
    r"))?",
    re.IGNORECASE,
)


def find_unverified_claims(original_cv: str, generated: str) -> list[str]:
    """List new figures once in reading order, ignoring width, spacing and grouping commas."""

    def figures(text: str):
        for match in _NUMBER.finditer(unicodedata.normalize("NFKC", text)):
            value = match.group()
            key = re.sub(r"[, \t]", "", value).casefold()
            key = re.sub(r"years?$", "年", key)
            key = re.sub(r"(?:people|個人|[位名])$", "人", key)
            yield key.replace("−", "-"), value

    seen = {key for key, _ in figures(original_cv)}
    claims = []
    for key, value in figures(generated):
        if key not in seen:
            claims.append(value)
            seen.add(key)
    return claims
