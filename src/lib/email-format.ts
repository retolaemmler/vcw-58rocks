/** Linear-time email shape check; the length is bounded before anything else looks at the text. */
export function isValidEmail(email: string): boolean {
  if (email.length < 3 || email.length > 320) return false;
  const at = email.indexOf("@");
  if (at <= 0 || at !== email.lastIndexOf("@")) return false;
  for (let i = 0; i < email.length; i++) {
    const code = email.charCodeAt(i);
    if (code <= 32 || code === 127 || code === 160) return false;
  }
  const dot = email.lastIndexOf(".");
  return dot > at + 1 && dot < email.length - 1;
}
