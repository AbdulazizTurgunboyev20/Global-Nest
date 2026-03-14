// Display labels and enum values for Category (Prisma enum: HomeAppliances not "Home Appliances")
export const CATEGORIES = [
  "Furniture",
  "Electronics",
  "Kitchen",
  "Home Appliances",
  "Decorations",
  "Other",
] as const;

export type CategoryLabel = (typeof CATEGORIES)[number];

/** Map display label to Prisma Category enum value */
export const CATEGORY_TO_ENUM: Record<CategoryLabel, string> = {
  "Furniture": "Furniture",
  "Electronics": "Electronics",
  "Kitchen": "Kitchen",
  "Home Appliances": "HomeAppliances",
  "Decorations": "Decorations",
  "Other": "Other",
};

export const CATEGORY_VALUES = Object.values(CATEGORY_TO_ENUM);

/** Prisma enum value -> display label */
export const ENUM_TO_CATEGORY_LABEL: Record<string, string> = {
  Furniture: "Furniture",
  Electronics: "Electronics",
  Kitchen: "Kitchen",
  HomeAppliances: "Home Appliances",
  Decorations: "Decorations",
  Other: "Other",
};

export const COUNTRIES = [
  "Germany",
  "United Kingdom",
  "Netherlands",
  "Spain",
  "France",
  "United States",
  "Canada",
  "Australia",
  "Japan",
  "Singapore",
  "United Arab Emirates",
  "Ireland",
  "Portugal",
  "Italy",
  "Switzerland",
  "Other",
] as const;
