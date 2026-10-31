export type ValidationResult = { valid: boolean; error?: string; value?: string };

export declare const RULES: {
  phoneDigitsMin: number;
  phoneDigitsMax: number;
  indiaNationalDigits: number;
  emailMax: number;
  nameMax: number;
  companyMax: number;
  messageMin: number;
  messageMax: number;
};

export interface PhoneOptions {
  required?: boolean;
  dialCode?: string;
  minDigits?: number;
  maxDigits?: number;
  countryName?: string;
}

export declare function validatePhone(input: string | null | undefined, options?: PhoneOptions): ValidationResult;
export declare function validateEmail(input: string | null | undefined, required?: boolean): ValidationResult;
export declare function validateSlug(input: string | null | undefined, required?: boolean): ValidationResult;
export declare function validateUrl(input: string | null | undefined, required?: boolean): ValidationResult;
export declare function validateRequiredText(
  input: string | null | undefined,
  label: string,
  options?: { min?: number; max?: number }
): ValidationResult;
