export const recognitionTag = "published-recognition";
export const recognitionCategories = [
  { label: "Certificate", value: "certificate" },
  { label: "Award", value: "award" },
  { label: "Trademark", value: "trademark" },
] as const;
export const recognitionIssueDate = /^(?:(0[1-9]|[12][0-9]|3[01])\.)?(0[1-9]|1[0-2])\.[0-9]{4}$/;
