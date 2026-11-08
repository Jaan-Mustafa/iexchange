export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length <= 6) {
    return "•".repeat(Math.max(3, digits.length));
  }

  const hasCountryCode = phone.trim().startsWith("+");
  const prefix = hasCountryCode ? `+${digits.slice(0, 2)}` : "";
  const headStart = hasCountryCode ? 2 : 0;
  const head = digits.slice(headStart, headStart + 2);
  const tail = digits.slice(-2);
  const maskedLength = Math.max(2, digits.length - headStart - head.length - tail.length);

  return `${prefix} ${head}${"•".repeat(maskedLength)}${tail}`.trim();
}
