import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { runInThisContext } from "node:vm";

const require = createRequire(import.meta.url);
const { buildSync } = require("esbuild");
const bundle = buildSync({
  entryPoints: [fileURLToPath(new URL("../src/utils/holiday-cache.ts", import.meta.url))],
  bundle: true,
  write: false,
  format: "cjs",
  platform: "node",
  external: ["@raycast/api", "react"],
}).outputFiles[0].text;
const load = runInThisContext(`(function (module, require, fetch) {${bundle}\n})`);

function setup(fetch) {
  const values = new Map();
  const LocalStorage = {
    getItem: async (key) => values.get(key),
    setItem: async (key, value) => values.set(key, value),
  };
  const module = { exports: {} };
  load(module, (name) => (name === "@raycast/api" ? { LocalStorage } : require(name)), fetch);
  return { ...module.exports, values };
}

function nationalHoliday(date, name) {
  return { date, name, nationalHoliday: true, holidayTypes: ["Public"] };
}

test("v4 US holiday sync adds the preceding Friday and following Monday", async () => {
  const { syncHolidayYears } = setup(async (url) =>
    Response.json([nationalHoliday(url.endsWith("/2026") ? "2026-07-04" : "2027-07-04", "Independence Day")]),
  );
  const { holidays, failedYears } = await syncHolidayYears("US", [2026, 2027]);
  assert.deepEqual(failedYears, []);
  for (const date of ["2026-07-03", "2026-07-04", "2027-07-04", "2027-07-05"]) {
    assert.equal(holidays[date]?.length, 1, date);
    assert.equal(holidays[date][0].title, "Independence Day");
    assert.equal(holidays[date][0].isHoliday, true);
  }
});

test("December's cache contains an observed New Year's Day without loading the next year", async () => {
  const calls = [];
  const { syncHolidayYears } = setup(async (url) => {
    calls.push(url);
    const year = url.endsWith("/2027") ? 2027 : 2028;
    return Response.json([nationalHoliday(`${year}-01-01`, "New Year's Day")]);
  });
  const december = await syncHolidayYears("US", [2027]);
  assert.equal(december.holidays["2027-12-31"]?.[0].title, "New Year's Day");
  assert.equal(calls.length, 1);
  assert.match(calls[0], /\/2027$/);
  const january = await syncHolidayYears("US", [2028]);
  assert.ok(january.holidays["2028-01-01"]);
  assert.equal(january.holidays["2027-12-31"], undefined);
  const both = await syncHolidayYears("US", [2027, 2028]);
  assert.equal(both.holidays["2027-12-31"]?.length, 1);
  assert.equal(calls.length, 2);
});

test("keeps the existing v3 observed date and leaves other countries' v4 dates alone", async () => {
  const { syncHolidayYears } = setup(async (url) => {
    if (url.includes("/US/")) return new Response(null, { status: 204 });
    if (url.includes("/2026/US")) {
      return Response.json([{ date: "2026-07-03", name: "Independence Day", global: true, types: ["Public"] }]);
    }
    return Response.json([nationalHoliday("2026-12-26", "Boxing Day")]);
  });
  const us = await syncHolidayYears("US", [2026]);
  assert.deepEqual(Object.keys(us.holidays), ["2026-07-03"]);
  const gb = await syncHolidayYears("GB", [2026]);
  assert.deepEqual(Object.keys(gb.holidays), ["2026-12-26"]);
});

test("refreshes old US cache entries immediately and preserves them when the network fails", async () => {
  let offline = true;
  let calls = 0;
  const { syncHolidayYears, values } = setup(async () => {
    calls++;
    if (offline) throw new Error("Offline");
    return Response.json([nationalHoliday("2026-07-04", "Independence Day")]);
  });
  const usCache = "holiday-cache-v2-US-2026";
  const oldHolidays = {
    "2026-07-04": [{ title: "Independence Day", isHoliday: true, country: "US", calendar: "gregorian" }],
  };
  values.set(usCache, JSON.stringify({ updatedAt: Date.now(), holidays: oldHolidays }));
  const fallback = await syncHolidayYears("US", [2026]);
  assert.deepEqual(fallback.holidays, oldHolidays);
  assert.deepEqual(fallback.failedYears, [2026]);
  assert.equal(calls, 2);
  assert.equal(JSON.parse(values.get(usCache)).version, undefined);

  offline = false;
  const refreshed = await syncHolidayYears("US", [2026]);
  assert.deepEqual(refreshed.failedYears, []);
  assert.ok(refreshed.holidays["2026-07-03"]);
  assert.equal(JSON.parse(values.get(usCache)).version, 1);
  assert.equal(calls, 3);

  const cached = await syncHolidayYears("US", [2026]);
  assert.deepEqual(cached.holidays, refreshed.holidays);
  values.set("holiday-cache-v2-GB-2026", JSON.stringify({ updatedAt: Date.now(), holidays: {} }));
  assert.deepEqual((await syncHolidayYears("GB", [2026])).failedYears, []);
  assert.equal(calls, 3);
});

test("every country resolves cleanly with zero dead ends and Offline disables all network sync", async () => {
  const { resolveHolidayProvider, syncHolidayYears } = setup(() => assert.fail("Unexpected request"));
  const preferences = require("../package.json").preferences;
  const countryOptions = preferences.find(({ name }) => name === "holidayCountry").data;
  const allCountries = countryOptions.filter(({ value }) => value !== "NONE");
  assert.equal(allCountries.length, 50);

  const openworkdaysOnly = new Set(["IR", "SA", "JO", "AE", "QA", "KW", "IL", "IN", "PK", "TH", "TW"]);
  for (const { value } of allCountries) {
    const expectedAuto = openworkdaysOnly.has(value) ? "openworkdays" : "nager";
    assert.equal(resolveHolidayProvider(value, "auto"), expectedAuto, `${value} auto`);
    assert.equal(resolveHolidayProvider(value, "openworkdays"), "openworkdays", `${value} openworkdays`);
    assert.equal(resolveHolidayProvider(value, "nager"), expectedAuto, `${value} nager fallback`);
    assert.equal(resolveHolidayProvider(value, "offline"), undefined, `${value} offline`);
    assert.deepEqual(await syncHolidayYears(value, [2026], true, "offline"), { holidays: {}, failedYears: [] });
  }

  for (const pref of ["auto", "offline", "openworkdays", "nager"]) {
    assert.equal(resolveHolidayProvider("NONE", pref), undefined, `NONE ${pref}`);
  }
  assert.equal(resolveHolidayProvider("DE", "auto"), "nager");
  assert.equal(resolveHolidayProvider("IN", "auto"), "openworkdays");
  assert.equal(resolveHolidayProvider("IN", "nager"), "openworkdays");
  assert.equal(resolveHolidayProvider("IR", "auto"), "openworkdays");
  assert.equal(resolveHolidayProvider("IR", "nager"), "openworkdays");
});

test("source choice uses only the chosen service and keeps caches separate when switching", async () => {
  const calls = [];
  const { syncHolidayYears, values } = setup(async (url) => {
    calls.push(url);
    if (url.includes("openworkdays")) {
      return Response.json({
        code: "US",
        year: 2026,
        scope: "national",
        holidays: [{ date: "2026-07-03", name: "Independence Day", observed: true }],
      });
    }
    return Response.json([nationalHoliday("2026-07-04", "Independence Day")]);
  });
  const nager = await syncHolidayYears("US", [2026], false, "auto");
  assert.ok(nager.holidays["2026-07-04"]);
  const open = await syncHolidayYears("US", [2026], false, "openworkdays");
  assert.deepEqual(Object.keys(open.holidays), ["2026-07-03"]);
  assert.deepEqual(calls, [
    "https://nagerholidays.com/api/v4/Holidays/US/2026",
    "https://openworkdays.com/api/v1/us/2026.json",
  ]);
  assert.equal(values.size, 2);
  assert.deepEqual((await syncHolidayYears("US", [2026], false, "nager")).holidays, nager.holidays);
  assert.equal(calls.length, 2);
});

test("automatic downloads OpenWorkdays-only countries and labels estimated holidays", async () => {
  const { syncHolidayYears } = setup(async (url) => {
    assert.equal(url, "https://openworkdays.com/api/v1/in/2026.json");
    return Response.json({
      code: "IN",
      year: 2026,
      scope: "national",
      holidays: [
        { date: "2026-03-20", name: "Eid", estimated: true },
        { date: "2026-02-31", name: "Invalid" },
        { date: "2025-03-20", name: "Wrong year" },
      ],
    });
  });
  const result = await syncHolidayYears("IN", [2026]);
  assert.deepEqual(result.failedYears, []);
  assert.deepEqual(Object.keys(result.holidays), ["2026-03-20"]);
  assert.equal(result.holidays["2026-03-20"][0].title, "Eid (Estimated)");
});

test("IR and SA sync from OpenWorkdays when online and stay silent when offline", async () => {
  const calls = [];
  const { syncHolidayYears } = setup(async (url) => {
    calls.push(url);
    const code = url.includes("/ir/") ? "IR" : "SA";
    return Response.json({
      code,
      year: 2026,
      scope: "national",
      holidays: [{ date: code === "IR" ? "2026-02-11" : "2026-09-23", name: "National Day" }],
    });
  });
  const ir = await syncHolidayYears("IR", [2026], false, "auto");
  assert.equal(ir.holidays["2026-02-11"]?.[0].title, "National Day");
  const sa = await syncHolidayYears("SA", [2026], false, "openworkdays");
  assert.equal(sa.holidays["2026-09-23"]?.[0].title, "National Day");
  assert.deepEqual(await syncHolidayYears("IR", [2026], true, "offline"), { holidays: {}, failedYears: [] });
  assert.deepEqual(await syncHolidayYears("SA", [2026], true, "offline"), { holidays: {}, failedYears: [] });
  assert.deepEqual(calls, [
    "https://openworkdays.com/api/v1/ir/2026.json",
    "https://openworkdays.com/api/v1/sa/2026.json",
  ]);
});

test("an unavailable source falls back to its own cache and never requests NONE", async () => {
  const calls = [];
  const { syncHolidayYears, values } = setup(async (url) => {
    calls.push(url);
    return new Response(null, { status: 404 });
  });
  const cached = { "2026-12-28": [{ title: "Boxing Day", isHoliday: true, country: "GB", calendar: "gregorian" }] };
  values.set("holiday-cache-openworkdays-GB-2026", JSON.stringify({ updatedAt: 0, holidays: cached }));
  assert.deepEqual(await syncHolidayYears("GB", [2026], false, "openworkdays"), {
    holidays: cached,
    failedYears: [2026],
  });
  assert.deepEqual(await syncHolidayYears("NONE", [2026], true, "openworkdays"), { holidays: {}, failedYears: [] });
  assert.deepEqual(await syncHolidayYears("IR", [2026], true, "offline"), { holidays: {}, failedYears: [] });
  assert.deepEqual(calls, ["https://openworkdays.com/api/v1/gb/2026.json"]);
});
