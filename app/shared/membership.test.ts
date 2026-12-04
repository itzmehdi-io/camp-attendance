import { describe, expect, it } from "vitest";
import { inclusiveDays } from "./date";
import {
  defaultMembershipRange,
  membershipRangeText,
  membershipState,
  membershipStatusText,
} from "./membership";

describe("inclusiveDays", () => {
  it("counts both ends of the range", () => {
    expect(inclusiveDays("2026-11-23", "2026-11-23")).toBe(1);
    expect(inclusiveDays("2026-11-23", "2026-11-24")).toBe(2);
    expect(inclusiveDays("2026-11-01", "2026-11-30")).toBe(30);
  });

  it("returns 0 for invalid input", () => {
    expect(inclusiveDays("not-a-date", "2026-11-24")).toBe(0);
  });
});

describe("defaultMembershipRange", () => {
  it("returns 30 inclusive days starting today", () => {
    const range = defaultMembershipRange("2026-11-23");
    expect(range).toEqual({ start: "2026-11-23", end: "2026-12-22" });
    expect(inclusiveDays(range.start, range.end)).toBe(30);
  });

  it("crosses month boundaries", () => {
    const range = defaultMembershipRange("2026-11-30");
    expect(range).toEqual({ start: "2026-11-30", end: "2026-12-29" });
  });
});

describe("membershipState", () => {
  it("is none when no end date is set", () => {
    expect(membershipState(null, null, "2026-11-24")).toEqual({
      state: "none",
      daysLeft: null,
    });
  });

  it("is active through the last day", () => {
    expect(membershipState("2026-11-24", "2026-11-24", "2026-11-24")).toEqual({
      state: "active",
      daysLeft: 1,
    });
    expect(membershipState("2026-11-01", "2026-11-30", "2026-11-24")).toEqual({
      state: "active",
      daysLeft: 7,
    });
  });

  it("is expired after the end date", () => {
    expect(membershipState("2026-11-01", "2026-11-23", "2026-11-24")).toEqual({
      state: "expired",
      daysLeft: 0,
    });
  });
});

describe("membership text helpers", () => {
  it("describes remaining, expired and unset validity", () => {
    expect(membershipStatusText("2026-11-01", "2026-11-30", "2026-11-24")).toBe(
      "۷ روز اعتبار باقی مانده",
    );
    expect(membershipStatusText("2026-11-01", "2026-11-23", "2026-11-24")).toBe(
      "اعتبار عضویت به پایان رسیده است",
    );
    expect(membershipStatusText(null, null, "2026-11-24")).toBe(
      "اعتبار عضویت تعیین نشده است",
    );
  });

  it("formats the range in Jalali digits", () => {
    expect(membershipRangeText("2026-11-23", "2026-12-22")).toBe(
      "از ۱۴۰۵/۰۹/۰۲ تا ۱۴۰۵/۱۰/۰۱",
    );
    expect(membershipRangeText(null, null)).toBe("بدون بازه اعتبار");
  });
});
