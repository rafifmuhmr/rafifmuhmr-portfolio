export const designApproachId = "design-approach";
export const designApproachTag = "published-design-approach";
export const approachLocales = ["en", "id"] as const;

export type ApproachCopy = Partial<Record<(typeof approachLocales)[number], string>>;

export type ApproachStep = {
  _key: string;
  title?: ApproachCopy;
  description?: ApproachCopy;
  descriptionRich?: ApproachCopy;
};

export type DesignApproach = {
  _rev: string;
  heading?: ApproachCopy;
  description?: ApproachCopy;
  steps?: ApproachStep[];
};
