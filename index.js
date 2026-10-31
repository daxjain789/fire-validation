/**
 * @fireecms/validation — shared rules for every FireeCMS surface.
 *
 * The API remains authoritative: these helpers exist so site, web and admin
 * forms behave identically before the request is sent.
 */

'use strict';

const PHONE_ALLOWED = /^[0-9+().\-\s]+$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SLUG = /^[a-z0-9][a-z0-9/_-]*$/;

const RULES = {
  phoneDigitsMin: 7,
  phoneDigitsMax: 15,
  indiaNationalDigits: 10,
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
 * Validate a human-entered phone number.
 *
 * @param {string|null|undefined} input
 * @param {{
 *   required?: boolean,
 *   dialCode?: string,
 *   minDigits?: number,
 *   maxDigits?: number,
 *   countryName?: string,
 * }} [options]
 */
function validatePhone(input, options = {}) {
  const raw = String(input == null ? '' : input).trim();
  if (!raw) {
    return options.required
      ? result(false, 'Phone number is required')
      : result(true, undefined, '');
  }
  if (!PHONE_ALLOWED.test(raw)) {
    return result(
      false,
      'Use digits only, with an optional leading + and spaces, hyphens, dots or parentheses.'
    );
  }
  if (raw.includes('+') && !raw.startsWith('+')) {
    return result(false, "'+' is only allowed at the start of the number.");
  }
  if ((raw.match(/\+/g) || []).length > 1) {
    return result(false, 'Only one + is allowed.');
  }

  const digits = raw.replace(/\D/g, '');
  const dialCode = (options.dialCode || '').replace(/\D/g, '');
  const hasCustomRange = options.minDigits != null || options.maxDigits != null;

  if (hasCustomRange) {
    const national = dialCode && digits.startsWith(dialCode) ? digits.slice(dialCode.length) : digits;
    const min = options.minDigits == null ? 1 : options.minDigits;
    const max = options.maxDigits == null ? 15 : options.maxDigits;
    if (national.length < min || national.length > max) {
      const scope = options.countryName
        ? `For ${options.countryName}${options.dialCode ? ` (${options.dialCode})` : ''}, `
        : '';
      const requirement = min === max ? `exactly ${max} digits` : `${min} to ${max} digits`;
      return result(false, `${scope}phone number must be ${requirement}`);
    }
    return result(true, undefined, raw);
  }

  if (digits.length < RULES.phoneDigitsMin) {
    return result(false, 'Phone number must contain at least 7 digits.');
  }
  if (digits.length > RULES.phoneDigitsMax) {
    return result(false, 'Phone number cannot exceed 15 digits.');
  }
  if (raw.startsWith('+91') && digits.length - 2 !== RULES.indiaNationalDigits) {
    return result(false, 'For India (+91), enter exactly 10 digits after +91.');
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
  validateEmail,
  validateSlug,
  validateUrl,
  validateRequiredText,
};
