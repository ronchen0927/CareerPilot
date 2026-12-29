"""Flag numeric claims in generated text for the applicant to review."""

import re
import unicodedata

# Keep units attached: 30 people in the CV cannot substantiate a 30% improvement.
_NUMBER = re.compile(
    r"(?:(?<![\d%])[-−+])?"
    r"(?:(?:NT\$|US\$|[$€£¥]|新[臺台]幣)[ \t]*)?"
    r"(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?|\.\d+)\+?"
    r"(?:[ \t]*(?:%|年|人|位|名|[千萬億](?:美元|元)?|美元|元|(?:years?|people|[kmb])(?![a-z])))?",
    re.IGNORECASE,
)


def find_unverified_claims(original_cv: str, generated: str) -> list[str]:
    """List new figures once in reading order, ignoring width, spacing and grouping commas."""

    def figures(text: str):
        for match in _NUMBER.finditer(unicodedata.normalize("NFKC", text)):
            value = match.group()
            key = re.sub(r"[, \t]", "", value).casefold()
            key = re.sub(r"years?$", "年", key)
            key = re.sub(r"(?:people|[位名])$", "人", key)
            yield key.replace("−", "-"), value

    seen = {key for key, _ in figures(original_cv)}
    claims = []
    for key, value in figures(generated):
        if key not in seen:
            claims.append(value)
            seen.add(key)
    return claims
