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
};
