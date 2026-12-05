export const OBLIGATION_CATEGORIES = [
  "Operating Licence",
  "Vessel Safety & Certs",
  "Insurance",
  "Leases & Contracts",
  "Safety & Inspections",
  "Staff Permits",
  "Equipment Servicing",
  "Tax & Admin",
  "Subscriptions",
  "General",
];

export const DUE_TYPE_LABELS: Record<string, string> = {
  expiry: "Expiry Date",
  renewal: "Renewal Date",
  notice_deadline: "Cancellation / Notice Deadline",
  inspection: "Inspection / Review Date",
  payment: "Payment Due Date",
  other: "Other Deadline",
};

export const REMINDER_DAY_OPTIONS = [
  { value: 90, label: "90 days before" },
  { value: 60, label: "60 days before" },
  { value: 30, label: "30 days before" },
  { value: 14, label: "14 days before" },
  { value: 7, label: "7 days before" },
  { value: 0, label: "On due date" },
];

export const CURRENCY_OPTIONS = ["USD", "MVR", "MYR", "GBP", "EUR", "SGD"];

export type AssetOption = {
  id: string;
  name: string;
  asset_type: string;
  status: string;
};

export type MemberOption = {
  userId: string;
  fullName: string;
  email: string;
  role: string;
};