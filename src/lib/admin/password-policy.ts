export const newPasswordRules = [
  { label: "At least one lowercase letter", test: (value: string) => /\p{Ll}/u.test(value) },
  { label: "Between 16 and 128 characters", test: (value: string) => value.length >= 16 && value.length <= 128 },
  { label: "At least one uppercase letter", test: (value: string) => /\p{Lu}/u.test(value) },
  { label: "At least one number", test: (value: string) => /\p{Nd}/u.test(value) },
];

export function isValidNewPassword(value: unknown): value is string {
  return typeof value === "string" && newPasswordRules.every(({ test }) => test(value));
}
