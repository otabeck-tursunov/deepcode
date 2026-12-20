import test from "node:test";
import assert from "node:assert/strict";
import { newYear } from "../../client/src/lib/season.js";

test("Yangi yil bezagi: 15-dekabr – 15-yanvar (Toshkent), keyin yo'qoladi", () => {
  const at = (s) => newYear(new Date(s + "+05:00"));
  assert.equal(at("2026-12-14T23:59:59"), null);
  assert.equal(at("2026-12-15T00:00:00"), 2027);
  assert.equal(at("2026-12-31T23:59:59"), 2027);
  assert.equal(at("2027-01-01T00:00:00"), 2027);
  assert.equal(at("2027-01-15T23:59:59"), 2027);
  assert.equal(at("2027-01-16T00:00:00"), null);
  assert.equal(at("2027-07-01T12:00:00"), null);
});
