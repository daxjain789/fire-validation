import json
from pathlib import Path

from fireecms_validation import validate_phone_number

vectors = json.loads((Path(__file__).parent / 'phone-vectors.json').read_text())
for vector in vectors:
    try:
        validate_phone_number(vector['input'])
        actual = True
    except ValueError:
        actual = False
    assert actual is vector['valid'], f"{vector['input']!r} expected valid={vector['valid']}, got {actual}"
from fireecms_validation import format_indian_phone, india_national_number

assert india_national_number("+91 98765 43210") == "9876543210"
assert india_national_number("+1 415 555 2671") == ""
assert format_indian_phone("09876543210") == "+91 98765 43210"
print(f"ok: {len(vectors)} phone vectors and helpers passed")

from fireecms_validation import (
    GST_STATES,
    gst_state_code,
    gst_state_name,
    gst_supply_type,
    pan_from_gstin,
    validate_gstin,
    validate_pan,
)

for vector in json.loads((Path(__file__).parent / "gstin-vectors.json").read_text()):
    try:
        validate_gstin(vector["input"])
        actual = True
    except ValueError:
        actual = False
    assert actual is vector["valid"], f"GSTIN {vector['input']!r} expected valid={vector['valid']}, got {actual}"
assert validate_gstin(" 27aapfu0939f1zv ") == "27AAPFU0939F1ZV"
assert validate_pan("abcde1234f") == "ABCDE1234F"
assert pan_from_gstin("27AAPFU0939F1ZV") == "AAPFU0939F"
assert gst_state_code("Maharashtra") == "27"
assert gst_state_code("Jammu & Kashmir") == "01"
assert gst_state_code("7") == "07"
assert gst_state_code("Atlantis") == ""
assert gst_state_name("29") == "Karnataka"
assert gst_supply_type("27AAPFU0939F1ZV", "Maharashtra") == "intra"
assert gst_supply_type("27", "29AAGCB7383J1Z4") == "inter"
assert gst_supply_type("27", None) == ""
rules = json.loads((Path(__file__).parent.parent / "rules.json").read_text())
assert [(s["code"], s["name"]) for s in rules["gstStates"]] == list(GST_STATES)
print("ok: GSTIN vectors and GST helpers passed")

# Bank and address rules (v1.3.0)
from fireecms_validation import validate_bank_account, validate_ifsc, validate_pincode  # noqa: E402

assert validate_ifsc(" hdfc0001234 ") == "HDFC0001234"
assert validate_ifsc("SBIN0ABC123") == "SBIN0ABC123"
assert validate_ifsc("") is None
for bad in ("HDFC1001234", "HDF0001234", "HDFC00012345"):
    try:
        validate_ifsc(bad)
        raise AssertionError(bad)
    except ValueError:
        pass
assert validate_bank_account("5010 0123-4567 89") == "50100123456789"
for bad in ("12345678", "1234567890123456789", "12345678A9"):
    try:
        validate_bank_account(bad)
        raise AssertionError(bad)
    except ValueError:
        pass
assert validate_pincode("395 007") == "395007"
for bad in ("095007", "39500"):
    try:
        validate_pincode(bad)
        raise AssertionError(bad)
    except ValueError:
        pass
print("ok: IFSC, bank account and PIN code rules passed")
