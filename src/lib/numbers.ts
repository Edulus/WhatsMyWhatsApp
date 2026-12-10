/**
 * Checks a WhatsApp number's format and what kind of line it is.
 * This cannot tell whether a number is actually on WhatsApp. Only the app can.
 */
export type NumberKind = "mobile" | "non-geographic" | "freephone" | "landline" | "other" | "invalid";

export type NumberCheck = {
  kind: NumberKind;
  /** False means the number should not go in the list. */
  ok: boolean;
  /** True means the number may not be on WhatsApp. Edward should check it by hand. */
  warning: boolean;
  message: string;
};

const COUNTRY_CODES = ["44", "254", "1"];

export function checkNumber(raw: string): NumberCheck {
  const digits = raw.replace(/\D/g, "");

  if (!/^\d{8,15}$/.test(digits)) {
    return { kind: "invalid", ok: false, warning: false, message: "Must be 8 to 15 digits, international format." };
  }

  if (digits.startsWith("44")) {
    const national = digits.slice(2);
    if (national.length !== 10) {
      return { kind: "invalid", ok: false, warning: false, message: "UK numbers need 10 digits after +44." };
    }
    if (national.startsWith("7")) return { kind: "mobile", ok: true, warning: false, message: "UK mobile." };
    if (national.startsWith("800") || national.startsWith("808"))
      return { kind: "freephone", ok: true, warning: true, message: "UK freephone. May not accept WhatsApp." };
    if (national.startsWith("3") || national.startsWith("8"))
      return { kind: "non-geographic", ok: true, warning: true, message: "UK non-geographic (03 or 08). May not accept WhatsApp." };
    if (national.startsWith("1") || national.startsWith("2"))
      return { kind: "landline", ok: false, warning: true, message: "UK landline (01 or 02). Not a WhatsApp number." };
    return { kind: "other", ok: true, warning: true, message: "Unusual UK number. Check by hand." };
  }

  if (!COUNTRY_CODES.some((c) => digits.startsWith(c))) {
    return { kind: "other", ok: true, warning: true, message: "Country code not in the known list. Check by hand." };
  }
  return { kind: "other", ok: true, warning: true, message: "Non-UK number. Check by hand." };
}
