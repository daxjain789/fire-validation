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
print(f"ok — {len(vectors)} phone vectors passed")
