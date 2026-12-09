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
