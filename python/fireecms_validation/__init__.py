"""Shared FireeCMS validation rules (Python).

Mirrors the JavaScript package in this repository. The API uses these functions
as the authoritative server-side validation; frontends mirror them for UX.
"""
from __future__ import annotations

import re
from typing import Any, Optional

# India only: a phone number is exactly 10 national digits after +91.
PHONE_DIGITS_MIN = 10
PHONE_DIGITS_MAX = 10
INDIA_NATIONAL_DIGITS = 10
INDIA_DIAL_CODE = "+91"
EMAIL_MAX = 200
NAME_MAX = 120
COMPANY_MAX = 160
MESSAGE_MIN = 10
MESSAGE_MAX = 4000

PHONE_ALLOWED_CHARS = set("0123456789+ -().")
EMAIL_PATTERN = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")
SLUG_PATTERN = re.compile(r"^[a-z0-9][a-z0-9/_-]*$")


def india_national_number(value: Any) -> str:
    """The 10 national digits of an Indian phone number, or "" when it is not one.

    FireeCMS operates in India only. Accepted: a 10-digit national number (not starting
    with 0), written plain or with +91, 0091, 91 or a leading trunk 0, with spaces,
    hyphens, dots or parentheses between digits. Any other country code is refused.
    """
    val = ("" if value is None else str(value)).strip()
    if not val or any(c not in PHONE_ALLOWED_CHARS for c in val):
        return ""
    if "+" in val and (not val.startswith("+") or val.count("+") > 1):
        return ""
    digits = re.sub(r"\D", "", val)
    if val.startswith("+"):
        if not digits.startswith("91"):
            return ""
        digits = digits[2:]
    elif len(digits) == 14 and digits.startswith("0091"):
        digits = digits[4:]
    elif len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    elif len(digits) == 11 and digits.startswith("0"):
        digits = digits[1:]
    if len(digits) != INDIA_NATIONAL_DIGITS or digits.startswith("0"):
        return ""
    return digits


def format_indian_phone(value: Any) -> str:
    """ "+91 98765 43210", or "" when the value is not a valid Indian number."""
    national = india_national_number(value)
    return f"{INDIA_DIAL_CODE} {national[:5]} {national[5:]}" if national else ""


def validate_phone_number(value: Any) -> Optional[str]:
    """Validate an Indian phone number and return it as typed (trimmed), or raise ValueError."""
    if value is None:
        return None
    if isinstance(value, int):
        val = str(value)
    elif isinstance(value, str):
        val = value.strip()
    else:
        raise ValueError("Invalid phone number format: must be a string or digits")
    if not val:
        return None
    if any(c not in PHONE_ALLOWED_CHARS for c in val):
        raise ValueError("Invalid phone number: use digits only, with an optional +91 and spaces or hyphens.")
    if "+" in val and not val.startswith("+"):
        raise ValueError("Invalid phone number: '+' is only allowed at the beginning.")
    if val.count("+") > 1:
        raise ValueError("Invalid phone number: multiple '+' symbols are not allowed.")
    if val.startswith("+") and not re.sub(r"\D", "", val).startswith("91"):
        raise ValueError("Only Indian numbers (+91) are supported right now.")
    if not india_national_number(val):
        raise ValueError("Enter a 10-digit Indian phone number, like 98765 43210.")
    return val


def validate_email(value: Any, required: bool = False) -> Optional[str]:
    if value is None:
        if required:
            raise ValueError("Email is required")
        return None
    val = str(value).strip()
    if not val:
        if required:
            raise ValueError("Email is required")
        return None
    if len(val) > EMAIL_MAX:
        raise ValueError("Email is too long.")
    if not EMAIL_PATTERN.match(val):
        raise ValueError("Enter a valid email address.")
    return val


def validate_slug(value: Any, required: bool = False) -> Optional[str]:
    if value is None:
        if required:
            raise ValueError("Slug is required")
        return None
    val = str(value).strip().lower()
    if not val:
        if required:
            raise ValueError("Slug is required")
        return None
    if not SLUG_PATTERN.match(val):
        raise ValueError("Use lowercase letters, numbers, hyphens, underscores or slashes.")
    return val


def validate_url(value: Any, required: bool = False) -> Optional[str]:
    if value is None:
        if required:
            raise ValueError("URL is required")
        return None
    val = str(value).strip()
    if not val:
        if required:
            raise ValueError("URL is required")
        return None
    if not re.match(r"^https?://[^\s]+$", val):
        raise ValueError("URL must start with http:// or https://")
    return val


__all__ = [
    "PHONE_DIGITS_MIN",
    "PHONE_DIGITS_MAX",
    "INDIA_NATIONAL_DIGITS",
    "INDIA_DIAL_CODE",
    "EMAIL_MAX",
    "NAME_MAX",
    "COMPANY_MAX",
    "MESSAGE_MIN",
    "MESSAGE_MAX",
    "validate_phone_number",
    "india_national_number",
    "format_indian_phone",
    "validate_email",
    "validate_slug",
    "validate_url",
]
