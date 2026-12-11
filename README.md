# fire-validation

Single source of truth for FireeCMS form validation rules, shared by:

- **fire-site**: marketing forms (contact, pricing, CMS blocks)
- **fire-web**: tenant app forms
- **fire-admin**: platform console forms
- **fire-api**: authoritative server-side validation

The API always re-validates every request. Frontend helpers are for immediate,
consistent UX; never trust client-side validation alone.

## JavaScript / TypeScript

```ts
import { validatePhone, validateEmail, validateSlug, validateUrl } from '@fireecms/validation';

const phone = validatePhone(input, { required: true });
if (!phone.valid) setError(phone.error!);
```

Install from GitHub (public repo):

```json
"@fireecms/validation": "github:daxjain789/fire-validation#v1.3.0"
```

FireeCMS operates in India only, so `validatePhone` accepts Indian numbers only: a 10-digit
national number written plain or with `+91`, `0091`, `91` or a leading `0`. Other country
codes are refused. Helpers:

```ts
indianNationalNumber('+91 98765 43210') // '9876543210' ('' when invalid)
formatIndianPhone('09876543210')        // '+91 98765 43210'
```

Python mirrors them as `india_national_number` and `format_indian_phone`.

Bank and address helpers: `validateIfsc`, `validateBankAccount`, `validatePincode` (Python: `validate_ifsc`, `validate_bank_account`, `validate_pincode`).

GST helpers: `validateGstin`, `validatePan`, `panFromGstin`, `gstStateCode`, `gstStateName`, `gstSupplyType`, `GST_STATES` (Python: `validate_gstin`, `validate_pan`, `pan_from_gstin`, `gst_state_code`, `gst_state_name`, `gst_supply_type`, `GST_STATES`).

## Python

```python
from fireecms_validation import validate_phone_number, validate_email

phone = validate_phone_number("+91 98765 43210")
```

Install from the tagged archive:

```
fireecms-validation @ https://github.com/daxjain789/fire-validation/archive/refs/tags/v1.3.0.tar.gz
```

## Rules

- Phone (India only): exactly 10 national digits, not starting with 0, optionally prefixed by `+91`, `0091`, `91` or `0`; spaces, hyphens, dots and parentheses allowed between digits. Other country codes are refused.
- Email: single `@`, valid domain suffix, max 200 chars.
- Slug: lowercase letters/numbers, `-`, `_`, `/`; must start alphanumeric.
- URL: absolute `http(s)` URL.
- GSTIN: 15 characters, a known GST state code first, the holder's PAN in characters 3-12, `Z` in position 14 and the GSTN check character last. Input is upper-cased and spaces are removed.
- PAN: 10 characters, like `ABCDE1234F`.
- GST state codes: `GST_STATES` (current codes) and `GST_LEGACY_STATE_CODES` (25, 28, 99, still valid inside older GSTINs). `gstStateCode('Maharashtra') === '27'`.
- Place of supply: `gstSupplyType(supplier, buyer)` returns `intra` (CGST + SGST), `inter` (IGST) or `''` when a side is unknown. Each side may be a code, a state name or a GSTIN.
- IFSC: 11 characters, four letters (bank), a zero, six letters or digits (branch), like `HDFC0001234`. Upper-cased, spaces removed.
- Bank account number: 9 to 18 digits. Spaces and hyphens are removed.
- PIN code: 6 digits, not starting with 0.
- Names/messages/company limits live in `rules.json`.

## Changing a rule

1. Update `index.js` + `python/fireecms_validation/__init__.py` + `rules.json`.
2. Bump the version in `package.json` and `pyproject.toml`.
3. Tag `vX.Y.Z` and push.
4. Update the pinned version in fire-api, fire-site, fire-web and fire-admin.
