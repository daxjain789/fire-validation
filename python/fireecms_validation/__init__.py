"""Shared FireeCMS validation rules (Python).

Mirrors the JavaScript package in this repository. The API uses these functions
as the authoritative server-side validation; frontends mirror them for UX.
"""
from __future__ import annotations

import re
from typing import Any, Optional

PHONE_DIGITS_MIN = 7
PHONE_DIGITS_MAX = 15
INDIA_NATIONAL_DIGITS = 10
EMAIL_MAX = 200
NAME_MAX = 120
COMPANY_MAX = 160
MESSAGE_MIN = 10
MESSAGE_MAX = 4000

PHONE_ALLOWED_CHARS = set("0123456789+ -().")
EMAIL_PATTERN = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")
SLUG_PATTERN = re.compile(r"^[a-z0-9][a-z0-9/_-]*$")


def validate_phone_number(value: Any) -> Optional[str]:
    """Validate and return a phone number, or raise ValueError.

    Rules: digits only plus one optional leading '+', separators (spaces,
    hyphens, dots, parentheses), 7–15 digits, and exactly 10 national digits
    for India (+91).
    """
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
        raise ValueError(
            "Invalid phone number: must only contain digits, optional leading '+', and standard separators (spaces, hyphens, dots, parentheses)."
        )
    if "+" in val and not val.startswith("+"):
        raise ValueError("Invalid phone number: '+' is only allowed at the beginning.")
    if val.count("+") > 1:
        raise ValueError("Invalid phone number: multiple '+' symbols are not allowed.")

    digits = re.sub(r"\D", "", val)
    if len(digits) < PHONE_DIGITS_MIN:
        raise ValueError("Invalid phone number: must contain at least 7 digits.")
    if len(digits) > PHONE_DIGITS_MAX:
        raise ValueError("Invalid phone number: cannot exceed 15 digits (ITU-T E.164 standard).")
    if val.startswith("+91") and len(digits) - 2 != INDIA_NATIONAL_DIGITS:
        raise ValueError("For India (+91), phone number must be exactly 10 digits.")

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
    "EMAIL_MAX",
    "NAME_MAX",
    "COMPANY_MAX",
    "MESSAGE_MIN",
    "MESSAGE_MAX",
    "validate_phone_number",
    "validate_email",
    "validate_slug",
    "validate_url",
]
