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


# --- GST identity (India) -----------------------------------------------------
# Current GST state codes. A GSTIN starts with the registrant's state code, and the
# supplier's code against the place of supply decides CGST + SGST (same state) or IGST.
GST_STATES: tuple[tuple[str, str], ...] = (
    ("01", "Jammu and Kashmir"),
    ("02", "Himachal Pradesh"),
    ("03", "Punjab"),
    ("04", "Chandigarh"),
    ("05", "Uttarakhand"),
    ("06", "Haryana"),
    ("07", "Delhi"),
    ("08", "Rajasthan"),
    ("09", "Uttar Pradesh"),
    ("10", "Bihar"),
    ("11", "Sikkim"),
    ("12", "Arunachal Pradesh"),
    ("13", "Nagaland"),
    ("14", "Manipur"),
    ("15", "Mizoram"),
    ("16", "Tripura"),
    ("17", "Meghalaya"),
    ("18", "Assam"),
    ("19", "West Bengal"),
    ("20", "Jharkhand"),
    ("21", "Odisha"),
    ("22", "Chhattisgarh"),
    ("23", "Madhya Pradesh"),
    ("24", "Gujarat"),
    ("26", "Dadra and Nagar Haveli and Daman and Diu"),
    ("27", "Maharashtra"),
    ("29", "Karnataka"),
    ("30", "Goa"),
    ("31", "Lakshadweep"),
    ("32", "Kerala"),
    ("33", "Tamil Nadu"),
    ("34", "Puducherry"),
    ("35", "Andaman and Nicobar Islands"),
    ("36", "Telangana"),
    ("37", "Andhra Pradesh"),
    ("38", "Ladakh"),
    ("97", "Other Territory"),
)
# Retired codes that still appear in GSTINs issued earlier.
GST_LEGACY_STATE_CODES: tuple[tuple[str, str], ...] = (
    ("25", "Daman and Diu"),
    ("28", "Andhra Pradesh (old)"),
    ("99", "Centre Jurisdiction"),
)
GSTIN_PATTERN = re.compile(r"^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$")
PAN_PATTERN = re.compile(r"^[A-Z]{5}[0-9]{4}[A-Z]$")
_GSTIN_CHARSET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"
IFSC_PATTERN = re.compile(r"^[A-Z]{4}0[A-Z0-9]{6}$")
BANK_ACCOUNT_PATTERN = re.compile(r"^[0-9]{9,18}$")
PINCODE_PATTERN = re.compile(r"^[1-9][0-9]{5}$")
_STATE_ALIASES = {
    "orissa": "21",
    "pondicherry": "34",
    "newdelhi": "07",
    "nctofdelhi": "07",
    "jammuandkashmir": "01",
    "damananddiu": "26",
    "dadraandnagarhaveli": "26",
}


def _normalise_state_name(name: Any) -> str:
    return re.sub(r"[^a-z]", "", ("" if name is None else str(name)).lower().replace("&", "and"))


def _known_state_code(code: str) -> bool:
    return any(c == code for c, _ in GST_STATES) or any(c == code for c, _ in GST_LEGACY_STATE_CODES)


def gstin_check_char(first14: str) -> str:
    """The GSTN check character for the first 14 characters of a GSTIN."""
    total = 0
    for i, ch in enumerate(first14[:14]):
        value = _GSTIN_CHARSET.find(ch)
        if value < 0:
            return ""
        product = value * (1 if i % 2 == 0 else 2)
        total += product // 36 + product % 36
    return _GSTIN_CHARSET[(36 - total % 36) % 36]


def gst_state_code(state_or_code: Any) -> str:
    """ "Maharashtra" (any case, spacing or "&") or "27" to "27"; "" when unknown."""
    raw = ("" if state_or_code is None else str(state_or_code)).strip()
    if not raw:
        return ""
    if re.fullmatch(r"\d{1,2}", raw):
        code = raw.zfill(2)
        return code if _known_state_code(code) else ""
    key = _normalise_state_name(raw)
    if key in _STATE_ALIASES:
        return _STATE_ALIASES[key]
    for code, name in GST_STATES:
        if _normalise_state_name(name) == key:
            return code
    return ""


def gst_state_name(code: Any) -> str:
    """ "27" to "Maharashtra"; "" when unknown."""
    c = ("" if code is None else str(code)).strip().zfill(2)
    for known, name in GST_STATES + GST_LEGACY_STATE_CODES:
        if known == c:
            return name
    return ""


def validate_gstin(value: Any, required: bool = False) -> Optional[str]:
    """Validate a GSTIN and return it upper-cased without spaces, or raise ValueError.

    Checks: 15 characters, a known state code, the holder's PAN in characters 3-12 and the
    GSTN check character.
    """
    val = re.sub(r"\s+", "", "" if value is None else str(value)).upper()
    if not val:
        if required:
            raise ValueError("GSTIN is required")
        return None
    if len(val) != 15:
        raise ValueError("A GSTIN has 15 characters, like 27AAPFU0939F1ZV.")
    if not GSTIN_PATTERN.match(val):
        raise ValueError("Enter a valid GSTIN, like 27AAPFU0939F1ZV.")
    if not _known_state_code(val[:2]):
        raise ValueError("The GSTIN starts with an unknown state code.")
    if gstin_check_char(val[:14]) != val[14]:
        raise ValueError("This GSTIN fails its check digit. Check it for a typo.")
    return val


def validate_pan(value: Any, required: bool = False) -> Optional[str]:
    """Validate a PAN (like ABCDE1234F) and return it upper-cased, or raise ValueError."""
    val = re.sub(r"\s+", "", "" if value is None else str(value)).upper()
    if not val:
        if required:
            raise ValueError("PAN is required")
        return None
    if not PAN_PATTERN.match(val):
        raise ValueError("Enter a valid PAN, like ABCDE1234F.")
    return val


def validate_ifsc(value: Any, required: bool = False) -> Optional[str]:
    """Validate an IFSC (like HDFC0001234) and return it upper-cased, or raise ValueError."""
    val = re.sub(r"\s+", "", "" if value is None else str(value)).upper()
    if not val:
        if required:
            raise ValueError("IFSC is required")
        return None
    if not IFSC_PATTERN.match(val):
        raise ValueError("Enter a valid IFSC, like HDFC0001234.")
    return val


def validate_bank_account(value: Any, required: bool = False) -> Optional[str]:
    """Validate an Indian bank account number (9 to 18 digits); spaces and hyphens are removed."""
    val = re.sub(r"[\s-]+", "", "" if value is None else str(value))
    if not val:
        if required:
            raise ValueError("Account number is required")
        return None
    if not val.isdigit():
        raise ValueError("An account number has digits only.")
    if not BANK_ACCOUNT_PATTERN.match(val):
        raise ValueError("An account number has 9 to 18 digits.")
    return val


def validate_pincode(value: Any, required: bool = False) -> Optional[str]:
    """Validate an Indian PIN code (6 digits, not starting with 0)."""
    val = re.sub(r"\s+", "", "" if value is None else str(value))
    if not val:
        if required:
            raise ValueError("PIN code is required")
        return None
    if not PINCODE_PATTERN.match(val):
        raise ValueError("Enter a 6-digit PIN code, like 395007.")
    return val


def pan_from_gstin(gstin: Any) -> str:
    """The PAN inside a valid GSTIN (characters 3-12), or "" when it is not valid."""
    try:
        val = validate_gstin(gstin)
    except ValueError:
        return ""
    return val[2:12] if val else ""


def gst_supply_type(supplier_state: Any, place_of_supply: Any) -> str:
    """ "intra" (CGST + SGST), "inter" (IGST) or "" when either side is unknown.

    Each side may be a state code, a state name or a GSTIN.
    """

    def code(v: Any) -> str:
        raw = ("" if v is None else str(v)).strip().upper()
        if len(raw) == 15:
            try:
                return (validate_gstin(raw) or "")[:2]
            except ValueError:
                return ""
        return gst_state_code(raw)

    a, b = code(supplier_state), code(place_of_supply)
    if not a or not b:
        return ""
    return "intra" if a == b else "inter"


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
    "GST_STATES",
    "GST_LEGACY_STATE_CODES",
    "gstin_check_char",
    "gst_state_code",
    "gst_state_name",
    "validate_gstin",
    "validate_pan",
    "pan_from_gstin",
    "gst_supply_type",
    "validate_ifsc",
    "validate_bank_account",
    "validate_pincode",
]
