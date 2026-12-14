export type EnquiryInput = {
  name: string;
  mobile: string;
  email: string;
  message: string;
};

/** Indian mobile: 10 digits starting 6-9. Accepts spaces, dashes and +91 prefix. */
export function normaliseMobile(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  return digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
}

export function validateEnquiry(input: EnquiryInput): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = input.name.trim();
  if (name.length < 2) errors.name = "Please enter your name.";
  else if (name.length > 80) errors.name = "Name is too long.";

  if (!/^[6-9]\d{9}$/.test(normaliseMobile(input.mobile))) {
    errors.mobile = "Enter a valid 10-digit mobile number.";
  }

  const email = input.email.trim();
  if (email && (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    errors.email = "Enter a valid email, or leave it blank.";
  }

  const message = input.message.trim();
  if (message.length < 5) errors.message = "Please write a short message (at least 5 characters).";
  else if (message.length > 1000) errors.message = "Message must be under 1000 characters.";

  return errors;
}

/** Removes characters that could be used for markup injection in admin views and exports. */
export function cleanText(value: string, max: number): string {
  return value.replace(/[<>]/g, "").trim().slice(0, max);
}
