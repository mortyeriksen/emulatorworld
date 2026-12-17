import { test } from "node:test";
import assert from "node:assert/strict";
import { latestReadyRelease } from "../scripts/c64ready.js";

const saved = { version: "2026.12.1", date: "2026-12-07", url: "https://c64ready.com/docs/whats-new" };

test("uses dated changelog headings and skips upcoming changes", () => {
  const page = `<h2>Next release</h2>
    <h2 id="current">2026.12.2 — December 15, 2026<a href="#">#</a></h2>
    <h2>2026.12.1 — December 7, 2026</h2>`;
  assert.deepEqual(latestReadyRelease(page, saved), { ...saved, version: "2026.12.2", date: "2026-12-15" });
});

test("offline version survives older or unrecognized pages", () => {
  for (const html of ["", "<h2>Next release</h2>", "<h2>2026.11.3 — November 14, 2026</h2>"]) {
    assert.equal(latestReadyRelease(html, saved), saved);
  }
});
