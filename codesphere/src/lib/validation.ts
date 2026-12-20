export type FieldErrors = Record<string, string>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME = /^[A-Za-z0-9_]{3,24}$/;

export function validateLogin(email: string, password: string): FieldErrors {
  const e: FieldErrors = {};
  if (!EMAIL.test(email.trim())) e.email = "Enter a valid email address.";
  if (!password) e.password = "Enter your password.";
  return e;
}

export function validateRegister(username: string, email: string, password: string, confirm: string): FieldErrors {
  const e: FieldErrors = {};
  if (!USERNAME.test(username)) e.username = "Use 3 to 24 letters, numbers or underscores.";
  if (!EMAIL.test(email.trim())) e.email = "Enter a valid email address.";
  if (password.length < 8) e.password = "Use at least 8 characters.";
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) e.password = "Include at least one letter and one number.";
  if (confirm !== password) e.confirm = "Passwords do not match.";
  return e;
}
