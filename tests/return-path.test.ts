import { expect, test } from "vitest";
import { safeReturnPath } from "@/lib/return-path";

test.each(["/", "/my-list", "/my-list?status=reading&q=a%20b"])("keeps %s", (path) => {
  expect(safeReturnPath(path)).toBe(path);
});

test.each([
  "https://evil.example",
  "//evil.example",
  "/\\evil.example",
  "/\t/evil.example",
  "javascript:alert(1)",
  "",
  null,
  ["/my-list"],
])("replaces %j with the home page", (path) => {
  expect(safeReturnPath(path)).toBe("/");
});
