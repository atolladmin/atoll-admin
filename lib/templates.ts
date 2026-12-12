export type TemplatePackId =
  | "maldives_guesthouse"
  | "marine_vessel"
  | "general_sme"
  | "blank";

export type StarterObligation = {
  title: string;
  category: string;
  primary_due_type: "expiry" | "renewal" | "notice_deadline" | "inspection" | "payment" | "other";
  authority_name: string | null;
  recurrence_mode: "one_off" | "fixed" | "on_completion";
  recurrence_interval: number | null;
  recurrence_unit: "days" | "weeks" | "months" | "years" | null;
  companyWide?: boolean;
};

export type TemplatePack = {
  id: TemplatePackId;
  name: string;
  description: string;
  defaultAssetType: "guesthouse_property" | "vessel" | "dive_watersports" | "vehicle_equipment" | "company_wide" | "other";
  assetPlaceholder: string;
  obligations: StarterObligation[];
};

export const TEMPLATE_DISCLAIMER =
  "Starter packs create draft placeholders as an organisational starting point only. They are not legal, tax, or regulatory checklists. Always verify applicable requirements and enter your own dates.";

export const TIMEZONE_OPTIONS = [
  { value: "Indian/Maldives", label: "Maldives (UTC+5 - Indian/Maldives)" },
  { value: "Asia/Kuala_Lumpur", label: "Malaysia (UTC+8 - Asia/Kuala_Lumpur)" },
  { value: "Asia/Singapore", label: "Singapore (UTC+8 - Asia/Singapore)" },
  { value: "Europe/London", label: "United Kingdom (Europe/London)" },
  { value: "America/New_York", label: "US Eastern (America/New_York)" },
  { value: "UTC", label: "UTC" },
];

export const ASSET_TYPE_LABELS: Record<string, string> = {
  guesthouse_property: "Guesthouse / Property",
  vessel: "Vessel / Boat",
  dive_watersports: "Dive / Watersports Centre",
  vehicle_equipment: "Vehicle / Equipment",
  company_wide: "Company-Wide",
  other: "Other Asset",
};

export const TEMPLATE_PACKS: TemplatePack[] = [
  {
    id: "maldives_guesthouse",
    name: "Maldives Guesthouse",
    description: "6 draft placeholders covering operating licence, fire/liability insurance, disaster plan, MIRA reminders, and lease notice.",
    defaultAssetType: "guesthouse_property",
    assetPlaceholder: "e.g., Island Stay Maafushi",
    obligations: [
      { title: "Guesthouse Operating Licence Renewal", category: "Operating Licence", primary_due_type: "renewal", authority_name: "Ministry of Tourism", recurrence_mode: "on_completion", recurrence_interval: 5, recurrence_unit: "years" },
      { title: "Public Liability & Commercial Fire Insurance", category: "Insurance", primary_due_type: "expiry", authority_name: null, recurrence_mode: "on_completion", recurrence_interval: 1, recurrence_unit: "years" },
      { title: "Disaster Management Plan Review", category: "Safety & Inspections", primary_due_type: "inspection", authority_name: "Ministry of Tourism", recurrence_mode: "on_completion", recurrence_interval: 1, recurrence_unit: "years" },
      { title: "Property Lease / Sublease Notice Deadline", category: "Leases & Contracts", primary_due_type: "notice_deadline", authority_name: null, recurrence_mode: "on_completion", recurrence_interval: 1, recurrence_unit: "years" },
      { title: "Staff Work Permits & Quota Review", category: "Staff Permits", primary_due_type: "expiry", authority_name: null, recurrence_mode: "fixed", recurrence_interval: 1, recurrence_unit: "months" },
      { title: "MIRA Tax Clearance & Filing Reminder", category: "Tax & Admin", primary_due_type: "payment", authority_name: "MIRA", recurrence_mode: "fixed", recurrence_interval: 1, recurrence_unit: "months", companyWide: true },
    ],
  },
  {
    id: "marine_vessel",
    name: "Marine / Safari Vessel",
    description: "6 draft placeholders covering vessel licence, seaworthiness/passenger certs, hull insurance, and crew licences.",
    defaultAssetType: "vessel",
    assetPlaceholder: "e.g., MV Coral Star",
    obligations: [
      { title: "Tourist Vessel Operating Licence Renewal", category: "Operating Licence", primary_due_type: "renewal", authority_name: "Ministry of Tourism", recurrence_mode: "on_completion", recurrence_interval: 5, recurrence_unit: "years" },
      { title: "Vessel Safety & Seaworthiness Certificate", category: "Vessel Safety & Certs", primary_due_type: "expiry", authority_name: "Ministry of Transport", recurrence_mode: "on_completion", recurrence_interval: 1, recurrence_unit: "years" },
      { title: "Passenger Carrying Certificate", category: "Vessel Safety & Certs", primary_due_type: "expiry", authority_name: "Ministry of Transport", recurrence_mode: "on_completion", recurrence_interval: 1, recurrence_unit: "years" },
      { title: "Marine Hull & P&I Insurance", category: "Insurance", primary_due_type: "renewal", authority_name: null, recurrence_mode: "on_completion", recurrence_interval: 1, recurrence_unit: "years" },
      { title: "Crew Licences & Work Permits Review", category: "Staff Permits", primary_due_type: "expiry", authority_name: null, recurrence_mode: "fixed", recurrence_interval: 3, recurrence_unit: "months" },
      { title: "MIRA Tax Clearance & Filing Reminder", category: "Tax & Admin", primary_due_type: "payment", authority_name: "MIRA", recurrence_mode: "fixed", recurrence_interval: 3, recurrence_unit: "months", companyWide: true },
    ],
  },
  {
    id: "general_sme",
    name: "General SME / Operations",
    description: "5 draft placeholders for business permits, commercial insurance, leases, tax reminders, and vendor contracts.",
    defaultAssetType: "other",
    assetPlaceholder: "e.g., Main Office",
    obligations: [
      { title: "Business Registration & Trade Permit", category: "Operating Licence", primary_due_type: "renewal", authority_name: null, recurrence_mode: "on_completion", recurrence_interval: 1, recurrence_unit: "years", companyWide: true },
      { title: "Commercial Insurance Policy Renewal", category: "Insurance", primary_due_type: "expiry", authority_name: null, recurrence_mode: "on_completion", recurrence_interval: 1, recurrence_unit: "years" },
      { title: "Premises Lease Renewal / Notice Deadline", category: "Leases & Contracts", primary_due_type: "notice_deadline", authority_name: null, recurrence_mode: "on_completion", recurrence_interval: 1, recurrence_unit: "years" },
      { title: "Tax Filing & Admin Reminder", category: "Tax & Admin", primary_due_type: "payment", authority_name: null, recurrence_mode: "fixed", recurrence_interval: 3, recurrence_unit: "months", companyWide: true },
      { title: "Key Supplier & SaaS Contract Review", category: "Leases & Contracts", primary_due_type: "notice_deadline", authority_name: null, recurrence_mode: "fixed", recurrence_interval: 6, recurrence_unit: "months", companyWide: true },
    ],
  },
  {
    id: "blank",
    name: "Start Blank",
    description: "Empty workspace ready for you to add your own assets and obligations from scratch.",
    defaultAssetType: "other",
    assetPlaceholder: "e.g., Main Property or Vessel (Optional)",
    obligations: [],
  },
];