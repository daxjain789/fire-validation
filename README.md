# fire-validation

Single source of truth for FireeCMS form validation rules, shared by:

- **fire-site** — marketing forms (contact, pricing, CMS blocks)
- **fire-web** — tenant app forms
- **fire-admin** — platform console forms
- **fire-api** — authoritative server-side validation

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
"@fireecms/validation": "github:daxjain789/fire-validation#v1.0.0"
```

`validatePhone` accepts an optional country profile:

```ts
validatePhone(value, {
  dialCode: '+91',
  minDigits: 10,
  maxDigits: 10,
  countryName: 'India',
});
```

## Python

```python
from fireecms_validation import validate_phone_number, validate_email

phone = validate_phone_number("+91 98765 43210")
```

Install from the tagged archive:

```
fireecms-validation @ https://github.com/daxjain789/fire-validation/archive/refs/tags/v1.0.0.tar.gz
```

## Rules

- Phone: 7–15 digits, one optional leading `+`, separators only; India `+91` requires 10 national digits.
- Email: single `@`, valid domain suffix, max 200 chars.
- Slug: lowercase letters/numbers, `-`, `_`, `/`; must start alphanumeric.
- URL: absolute `http(s)` URL.
- Names/messages/company limits live in `rules.json`.

## Changing a rule

1. Update `index.js` + `python/fireecms_validation/__init__.py` + `rules.json`.
2. Bump the version in `package.json` and `pyproject.toml`.
3. Tag `vX.Y.Z` and push.
4. Update the pinned version in fire-api, fire-site, fire-web and fire-admin.
