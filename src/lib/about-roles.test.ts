import { strict as assert } from "node:assert";
import { test } from "node:test";
import { getRoleOrder, isRoleOrder, roleIds } from "./about-roles";

test("all six role orders survive a form-data round trip", () => {
  for (const first of roleIds) {
    for (const second of roleIds.filter((id) => id !== first)) {
      const third = roleIds.find((id) => id !== first && id !== second)!;
      const order = [first, second, third];
      const data = new FormData();
      for (const id of order) data.append("roleOrder", id);
      assert.ok(isRoleOrder(data.getAll("roleOrder")));
      assert.deepEqual(getRoleOrder(data.getAll("roleOrder")), order);
    }
  }
});

test("missing or invalid orders use the legacy order and fail save validation", () => {
  for (const value of [undefined, null, [], ["uiux", "frontend"], ["uiux", "uiux", "graphic"],
    ["uiux", "frontend", "unknown"], [...roleIds, "graphic"], "uiux,frontend,graphic"]) {
    assert.equal(isRoleOrder(value), false);
    assert.deepEqual(getRoleOrder(value), [...roleIds]);
  }
});
