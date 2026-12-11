/**
 * @fireecms/validation: shared rules for every FireeCMS surface.
 *
 * The API remains authoritative: these helpers exist so site, web and admin
 * forms behave identically before the request is sent.
 */

'use strict';

const PHONE_ALLOWED = /^[0-9+().\-\s]+$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SLUG = /^[a-z0-9][a-z0-9/_-]*$/;

const RULES = {
  // India only: a phone number is exactly 10 national digits after +91.
  phoneDigitsMin: 10,
  phoneDigitsMax: 10,
  indiaNationalDigits: 10,
  indiaDialCode: '+91',
  emailMax: 200,
  nameMax: 120,
  companyMax: 160,
  messageMin: 10,
  messageMax: 4000,
};

function result(valid, error, value) {
  return valid ? { valid: true, value } : { valid: false, error };
}

/**
 * FireeCMS operates in India only, so every phone number is an Indian one: a 10-digit
 * national number (mobile 6-9xxxxxxxxx, or a landline with its STD code), written plain or
 * with +91, 0091, 91 or a leading 0. Any other country code is refused.
 *
 * Returns the 10 national digits, or '' when the input is not a valid Indian number.
 */
function indianNationalNumber(input) {
  const raw = String(input == null ? '' : input).trim();
  if (!raw || !PHONE_ALLOWED.test(raw)) return '';
  if (raw.includes('+') && (!raw.startsWith('+') || (raw.match(/\+/g) || []).length > 1)) return '';
  let digits = raw.replace(/\D/g, '');
  if (raw.startsWith('+')) {
    if (!digits.startsWith('91')) return '';
    digits = digits.slice(2);
  } else if (digits.length === 14 && digits.startsWith('0091')) {
    digits = digits.slice(4);
  } else if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  if (digits.length !== RULES.indiaNationalDigits || digits.startsWith('0')) return '';
  return digits;
}

/**
 * For live input boxes that show a fixed +91: the digits typed or pasted so far, with any
 * +91 / 0091 / 91 / leading 0 removed, capped at 10. "+91 98765 43210" -> "9876543210",
 * "0987" -> "987".
 */
function indianPhoneDigits(input) {
  const raw = String(input == null ? '' : input).trim();
  let digits = raw.replace(/\D/g, '');
  if (raw.startsWith('+') && digits.startsWith('91')) digits = digits.slice(2);
  else if (digits.startsWith('0091')) digits = digits.slice(4);
  else if (digits.length > 10 && digits.startsWith('91')) digits = digits.slice(2);
  digits = digits.replace(/^0+/, '');
  return digits.slice(0, RULES.indiaNationalDigits);
}

/**
 * True when the input carries another country's code ("+1 415...", "0044 20..."), so a box
 * that shows a fixed +91 can refuse it instead of reading it as an Indian number.
 */
function isForeignPhone(input) {
  const raw = String(input == null ? '' : input).trim();
  const digits = raw.replace(/\D/g, '');
  if (raw.startsWith('+')) return digits.length > 0 && !digits.startsWith('91');
  return digits.startsWith('00') && !digits.startsWith('0091');
}

/** "9876543210" (or any accepted form) to "+91 98765 43210"; '' when invalid. */
function formatIndianPhone(input) {
  const national = indianNationalNumber(input);
  return national ? `${RULES.indiaDialCode} ${national.slice(0, 5)} ${national.slice(5)}` : '';
}

/**
 * Validate a human-entered phone number (India only, see indianNationalNumber).
 *
 * @param {string|null|undefined} input
 * @param {{ required?: boolean }} [options]
 */
function validatePhone(input, options = {}) {
  const raw = String(input == null ? '' : input).trim();
  if (!raw) {
    return options.required
      ? result(false, 'Phone number is required')
      : result(true, undefined, '');
  }
  if (!PHONE_ALLOWED.test(raw)) {
    return result(false, 'Use digits only, with an optional +91 and spaces or hyphens.');
  }
  if (raw.includes('+') && !raw.startsWith('+')) {
    return result(false, "'+' is only allowed at the start of the number.");
  }
  if ((raw.match(/\+/g) || []).length > 1) {
    return result(false, 'Only one + is allowed.');
  }
  if (raw.startsWith('+') && !raw.replace(/\D/g, '').startsWith('91')) {
    return result(false, 'Only Indian numbers (+91) are supported right now.');
  }
  if (!indianNationalNumber(raw)) {
    return result(false, 'Enter a 10-digit Indian phone number, like 98765 43210.');
  }
  return result(true, undefined, raw);
}

function validateEmail(input, required = false) {
  const value = String(input == null ? '' : input).trim();
  if (!value) return required ? result(false, 'Email is required') : result(true, undefined, '');
  if (value.length > RULES.emailMax) return result(false, 'Email is too long.');
  if (!EMAIL.test(value)) return result(false, 'Enter a valid email address.');
  return result(true, undefined, value);
}

function validateSlug(input, required = false) {
  const value = String(input == null ? '' : input).trim().toLowerCase();
  if (!value) return required ? result(false, 'Slug is required') : result(true, undefined, '');
  if (!SLUG.test(value)) {
    return result(false, 'Use lowercase letters, numbers, hyphens, underscores or slashes.');
  }
  return result(true, undefined, value);
}

function validateUrl(input, required = false) {
  const value = String(input == null ? '' : input).trim();
  if (!value) return required ? result(false, 'URL is required') : result(true, undefined, '');
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) {
      return result(false, 'URL must start with http:// or https://');
    }
    return result(true, undefined, value);
  } catch {
    return result(false, 'Enter a valid URL.');
  }
}

function validateRequiredText(input, label, options = {}) {
  const value = String(input == null ? '' : input).trim();
  const min = options.min == null ? 1 : options.min;
  const max = options.max == null ? 500 : options.max;
  if (value.length < min) return result(false, `${label} is required.`);
  if (value.length > max) return result(false, `${label} is too long.`);
  return result(true, undefined, value);
}

// --- GST identity (India) -------------------------------------------------
// GST state codes, current. A GSTIN starts with the registrant's state code, and the
// supplier's code against the place of supply decides CGST + SGST (same state) or IGST.
const GST_STATES = [
  { code: '01', name: 'Jammu and Kashmir' },
  { code: '02', name: 'Himachal Pradesh' },
  { code: '03', name: 'Punjab' },
  { code: '04', name: 'Chandigarh' },
  { code: '05', name: 'Uttarakhand' },
  { code: '06', name: 'Haryana' },
  { code: '07', name: 'Delhi' },
  { code: '08', name: 'Rajasthan' },
  { code: '09', name: 'Uttar Pradesh' },
  { code: '10', name: 'Bihar' },
  { code: '11', name: 'Sikkim' },
  { code: '12', name: 'Arunachal Pradesh' },
  { code: '13', name: 'Nagaland' },
  { code: '14', name: 'Manipur' },
  { code: '15', name: 'Mizoram' },
  { code: '16', name: 'Tripura' },
  { code: '17', name: 'Meghalaya' },
  { code: '18', name: 'Assam' },
  { code: '19', name: 'West Bengal' },
  { code: '20', name: 'Jharkhand' },
  { code: '21', name: 'Odisha' },
  { code: '22', name: 'Chhattisgarh' },
  { code: '23', name: 'Madhya Pradesh' },
  { code: '24', name: 'Gujarat' },
  { code: '26', name: 'Dadra and Nagar Haveli and Daman and Diu' },
  { code: '27', name: 'Maharashtra' },
  { code: '29', name: 'Karnataka' },
  { code: '30', name: 'Goa' },
  { code: '31', name: 'Lakshadweep' },
  { code: '32', name: 'Kerala' },
  { code: '33', name: 'Tamil Nadu' },
  { code: '34', name: 'Puducherry' },
  { code: '35', name: 'Andaman and Nicobar Islands' },
  { code: '36', name: 'Telangana' },
  { code: '37', name: 'Andhra Pradesh' },
  { code: '38', name: 'Ladakh' },
  { code: '97', name: 'Other Territory' },
];
// Codes that no longer belong to a live state but still appear in GSTINs issued earlier.
const GST_LEGACY_STATE_CODES = [
  { code: '25', name: 'Daman and Diu' },
  { code: '28', name: 'Andhra Pradesh (old)' },
  { code: '99', name: 'Centre Jurisdiction' },
];
const GSTIN_PATTERN = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const PAN_PATTERN = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const GSTIN_CHARSET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const IFSC_PATTERN = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const BANK_ACCOUNT_PATTERN = /^[0-9]{9,18}$/;
const PINCODE_PATTERN = /^[1-9][0-9]{5}$/;

function normaliseStateName(name) {
  return String(name == null ? '' : name)
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z]/g, '');
}

/** The GSTN check character for the first 14 characters of a GSTIN. */
function gstinCheckChar(first14) {
  let sum = 0;
  for (let i = 0; i < 14; i += 1) {
    const value = GSTIN_CHARSET.indexOf(first14[i]);
    if (value < 0) return '';
    const product = value * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(product / 36) + (product % 36);
  }
  return GSTIN_CHARSET[(36 - (sum % 36)) % 36];
}

function isKnownGstStateCode(code) {
  return GST_STATES.some((s) => s.code === code) || GST_LEGACY_STATE_CODES.some((s) => s.code === code);
}

/** "Maharashtra" (any case, spacing or "&") or "27" to "27"; '' when unknown. */
function gstStateCode(stateOrCode) {
  const raw = String(stateOrCode == null ? '' : stateOrCode).trim();
  if (!raw) return '';
  if (/^\d{1,2}$/.test(raw)) {
    const code = raw.padStart(2, '0');
    return isKnownGstStateCode(code) ? code : '';
  }
  const key = normaliseStateName(raw);
  const aliases = { orissa: '21', pondicherry: '34', newdelhi: '07', nctofdelhi: '07', jammuandkashmir: '01', damananddiu: '26', dadraandnagarhaveli: '26' };
  if (aliases[key]) return aliases[key];
  const hit = GST_STATES.find((s) => normaliseStateName(s.name) === key);
  return hit ? hit.code : '';
}

/** "27" to "Maharashtra"; '' when unknown. */
function gstStateName(code) {
  const c = String(code == null ? '' : code).trim().padStart(2, '0');
  const hit = GST_STATES.find((s) => s.code === c) || GST_LEGACY_STATE_CODES.find((s) => s.code === c);
  return hit ? hit.name : '';
}

/**
 * Validate a GSTIN: 15 characters, a known state code, the holder's PAN in characters 3-12,
 * and the GSTN check character. Value is returned upper-cased with spaces removed.
 */
function validateGstin(input, options = {}) {
  const value = String(input == null ? '' : input).replace(/\s+/g, '').toUpperCase();
  if (!value) return options.required ? result(false, 'GSTIN is required') : result(true, undefined, '');
  if (value.length !== 15) return result(false, 'A GSTIN has 15 characters, like 27AAPFU0939F1ZV.');
  if (!GSTIN_PATTERN.test(value)) return result(false, 'Enter a valid GSTIN, like 27AAPFU0939F1ZV.');
  if (!isKnownGstStateCode(value.slice(0, 2))) return result(false, 'The GSTIN starts with an unknown state code.');
  if (gstinCheckChar(value.slice(0, 14)) !== value[14]) {
    return result(false, 'This GSTIN fails its check digit. Check it for a typo.');
  }
  return result(true, undefined, value);
}

/** Validate a PAN (10 characters, like ABCDE1234F). Value is returned upper-cased. */
function validatePan(input, options = {}) {
  const value = String(input == null ? '' : input).replace(/\s+/g, '').toUpperCase();
  if (!value) return options.required ? result(false, 'PAN is required') : result(true, undefined, '');
  if (!PAN_PATTERN.test(value)) return result(false, 'Enter a valid PAN, like ABCDE1234F.');
  return result(true, undefined, value);
}

/** Validate an IFSC (11 characters, like HDFC0001234: bank code, a zero, branch code). Upper-cased. */
function validateIfsc(input, options = {}) {
  const value = String(input == null ? '' : input).replace(/\s+/g, '').toUpperCase();
  if (!value) return options.required ? result(false, 'IFSC is required') : result(true, undefined, '');
  if (!IFSC_PATTERN.test(value)) return result(false, 'Enter a valid IFSC, like HDFC0001234.');
  return result(true, undefined, value);
}

/** Validate an Indian bank account number: 9 to 18 digits. Spaces and hyphens are removed. */
function validateBankAccount(input, options = {}) {
  const value = String(input == null ? '' : input).replace(/[\s-]+/g, '');
  if (!value) return options.required ? result(false, 'Account number is required') : result(true, undefined, '');
  if (!/^[0-9]+$/.test(value)) return result(false, 'An account number has digits only.');
  if (!BANK_ACCOUNT_PATTERN.test(value)) return result(false, 'An account number has 9 to 18 digits.');
  return result(true, undefined, value);
}

/** Validate an Indian PIN code: 6 digits, not starting with 0. */
function validatePincode(input, options = {}) {
  const value = String(input == null ? '' : input).replace(/\s+/g, '');
  if (!value) return options.required ? result(false, 'PIN code is required') : result(true, undefined, '');
  if (!PINCODE_PATTERN.test(value)) return result(false, 'Enter a 6-digit PIN code, like 395007.');
  return result(true, undefined, value);
}

/** The PAN embedded in a GSTIN (characters 3-12), or '' when the GSTIN is invalid. */
function panFromGstin(gstin) {
  const checked = validateGstin(gstin);
  return checked.valid && checked.value ? checked.value.slice(2, 12) : '';
}

/**
 * 'intra' (CGST + SGST) when supplier and place of supply share a state, 'inter' (IGST)
 * when they differ, '' when either side is unknown. Accepts state codes, names or GSTINs.
 */
function gstSupplyType(supplierState, placeOfSupply) {
  const code = (v) => {
    const raw = String(v == null ? '' : v).trim().toUpperCase();
    if (raw.length === 15 && validateGstin(raw).valid) return raw.slice(0, 2);
    return gstStateCode(raw);
  };
  const a = code(supplierState);
  const b = code(placeOfSupply);
  if (!a || !b) return '';
  return a === b ? 'intra' : 'inter';
}

module.exports = {
  RULES,
  validatePhone,
  indianNationalNumber,
  indianPhoneDigits,
  isForeignPhone,
  formatIndianPhone,
  validateEmail,
  validateSlug,
  validateUrl,
  validateRequiredText,
  GST_STATES,
  GST_LEGACY_STATE_CODES,
  gstinCheckChar,
  gstStateCode,
  gstStateName,
  validateGstin,
  validatePan,
  panFromGstin,
  gstSupplyType,
  validateIfsc,
  validateBankAccount,
  validatePincode,
};
