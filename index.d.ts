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

export interface GstState { code: string; name: string }
/** Current GST state codes with their names. */
export declare const GST_STATES: GstState[];
/** Retired codes that still appear in older GSTINs (25, 28, 99). */
export declare const GST_LEGACY_STATE_CODES: GstState[];
/** GSTN check character for the first 14 characters of a GSTIN. */
export declare function gstinCheckChar(first14: string): string;
/** "Maharashtra" or "27" to "27"; '' when unknown. */
export declare function gstStateCode(stateOrCode: string | null | undefined): string;
/** "27" to "Maharashtra"; '' when unknown. */
export declare function gstStateName(code: string | null | undefined): string;
/** 15 characters, known state code, embedded PAN and the GSTN check character. */
export declare function validateGstin(input: string | null | undefined, options?: { required?: boolean }): ValidationResult;
/** 10 characters, like ABCDE1234F. */
export declare function validatePan(input: string | null | undefined, options?: { required?: boolean }): ValidationResult;
/** PAN inside a valid GSTIN (characters 3-12), or ''. */
export declare function panFromGstin(gstin: string | null | undefined): string;
/** 'intra' (CGST + SGST), 'inter' (IGST) or '' when a side is unknown. Accepts codes, names or GSTINs. */
export declare function gstSupplyType(supplierState: string | null | undefined, placeOfSupply: string | null | undefined): '' | 'intra' | 'inter';
/** IFSC: 11 characters, like HDFC0001234 (bank code, a zero, branch code). Value upper-cased. */
export declare function validateIfsc(input: string | null | undefined, options?: { required?: boolean }): ValidationResult;
/** Indian bank account number: 9 to 18 digits. Spaces and hyphens are removed. */
export declare function validateBankAccount(input: string | null | undefined, options?: { required?: boolean }): ValidationResult;
/** Indian PIN code: 6 digits, not starting with 0. */
export declare function validatePincode(input: string | null | undefined, options?: { required?: boolean }): ValidationResult;
