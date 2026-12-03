export const roleIds = ["uiux", "frontend", "graphic"] as const;
export type RoleId = (typeof roleIds)[number];
export type RoleOrder = [RoleId, RoleId, RoleId];

export function isRoleOrder(value: unknown): value is RoleOrder {
  return Array.isArray(value) && value.length === roleIds.length &&
    new Set(value).size === roleIds.length &&
    value.every((id) => roleIds.includes(id));
}

export function getRoleOrder(value: unknown): RoleOrder {
  return isRoleOrder(value) ? [...value] : [...roleIds];
}

export type AboutRole = {
  _key: string;
  _type: "aboutRole";
  en: string;
  id: string;
};

export const roleLabelMaxLength = 120;
