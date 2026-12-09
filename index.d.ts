export type ValidationResult = { valid: boolean; error?: string; value?: string };

export declare const RULES: {
  phoneDigitsMin: number;
  phoneDigitsMax: number;
  indiaNationalDigits: number;
  indiaDialCode: string;
  emailMax: number;
  nameMax: number;
  companyMax: number;
  messageMin: number;
  messageMax: number;
};

export interface PhoneOptions {
  required?: boolean;
  /** @deprecated Ignored since 1.1.0: every number is Indian (+91, 10 digits). */
  dialCode?: string;
  /** @deprecated Ignored since 1.1.0. */
  minDigits?: number;
  /** @deprecated Ignored since 1.1.0. */
  maxDigits?: number;
  /** @deprecated Ignored since 1.1.0. */
  countryName?: string;
}

/** India only: 10 national digits, written plain or with +91, 0091, 91 or a leading 0. */
export declare function validatePhone(input: string | null | undefined, options?: PhoneOptions): ValidationResult;
/** The 10 national digits of an Indian number, or '' when invalid. */
export declare function indianNationalNumber(input: string | null | undefined): string;
/** Live input: digits typed so far without +91/0091/91/0 prefixes, at most 10. */
export declare function indianPhoneDigits(input: string | null | undefined): string;
/** True when the input carries another country's code, e.g. "+1 415..." or "0044 20...". */
export declare function isForeignPhone(input: string | null | undefined): boolean;
/** "+91 98765 43210", or '' when invalid. */
export declare function formatIndianPhone(input: string | null | undefined): string;
export declare function validateEmail(input: string | null | undefined, required?: boolean): ValidationResult;
export declare function validateSlug(input: string | null | undefined, required?: boolean): ValidationResult;
export declare function validateUrl(input: string | null | undefined, required?: boolean): ValidationResult;
export declare function validateRequiredText(
  input: string | null | undefined,
  label: string,
  options?: { min?: number; max?: number }
): ValidationResult;
