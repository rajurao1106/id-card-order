export type DesignGroup = "idcard";

// Har category ki apni default style list. Admin naya style naam daalega to wo us category ki list me judta jayega.
export const DEFAULT_STYLES: Record<DesignGroup, string[]> = {
  idcard: ["School", "College", "Office", "Minimal", "Custom"],
};

// Admin ki saved style lists (per category). Na ho to DEFAULT_STYLES chalti hai.
export type StyleLists = Partial<Record<DesignGroup, string[]>>;
export const DESIGN_GROUPS: DesignGroup[] = ["idcard"];
// Style delete hone par uske designs is style me chale jate hain (ye khud delete nahi hoti)
export const FALLBACK_STYLE = "Custom";

export const MAX_STYLE_LENGTH = 30;
export const MAX_TITLE_LENGTH = 60;
const STYLE_PATTERN = /^[\p{L}\p{N} &'’.\-]+$/u;

export interface CatalogDesign {
  id: string;
  title: string;
  category: string; // design style, jaise "Office" ya admin ka banaya hua naya style
  product?: string; // always "idcard"
  imageUrl: string;
  popular: boolean;
  createdAt: string;
}

export const designGroupOf = (_productId: string): DesignGroup => "idcard";

export const designInGroup = (design: CatalogDesign, group: DesignGroup) => design.product === group;

export const normalizeStyleName = (value: string) => value.trim().replace(/\s+/g, " ");

export const isValidStyleName = (value: string) =>
  value.length >= 1 && value.length <= MAX_STYLE_LENGTH && STYLE_PATTERN.test(value);

// Dropdown ki list: saved list (ya default) + us category ke designs me use hue baaki styles
export function stylesFor(group: DesignGroup, designs: CatalogDesign[], stored?: StyleLists): string[] {
  const list = [...(stored?.[group] ?? DEFAULT_STYLES[group])];
  for (const design of designs) {
    if (!designInGroup(design, group)) continue;
    if (!list.some((style) => style.toLowerCase() === design.category.toLowerCase())) list.push(design.category);
  }
  return list;
}

// "anime" likha ho aur "Anime" pehle se ho to wahi purana naam use hoga (duplicate style nahi banega)
export function canonicalStyle(group: DesignGroup, name: string, designs: CatalogDesign[], stored?: StyleLists): string {
  const clean = normalizeStyleName(name);
  return stylesFor(group, designs, stored).find((style) => style.toLowerCase() === clean.toLowerCase()) ?? clean;
}

// Naam khali ho to "<Product naam> <serial>", jaise "ID Card 1", "ID Card 2"
export function nextDesignTitle(productLabel: string, product: string, designs: CatalogDesign[], skipId?: string): string {
  const escaped = productLabel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`^${escaped} (\\d+)$`);
  let highest = 0;
  for (const design of designs) {
    if (design.id === skipId || design.product !== product) continue;
    const match = pattern.exec(design.title);
    if (match) highest = Math.max(highest, Number(match[1]));
  }
  return `${productLabel} ${highest + 1}`;
}