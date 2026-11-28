import { describe, expect, it } from "vitest";
import { formatDateForBackend, formatDateTime, getDaysInMonth, getFirstWeekdayOfMonth } from "./date";

describe("date utils", () => {
    it("formats backend times in UK format without shifting the hour", () => {
        expect(formatDateTime("2026-11-28T06:00:00Z")).toBe("28/11/2026 06:00");
        expect(formatDateTime("2026-07-01T07:30:00+01:00")).toBe("01/07/2026 07:30");
        expect(formatDateTime("2026-12-24T23:30:00")).toBe("24/12/2026 23:30");
    });

    it("formats dates for the backend with leading zeros", () => {
        expect(formatDateForBackend(new Date(2026, 0, 5))).toBe("2026-01-05");
    });

    it("counts weekdays from Monday", () => {
        expect(getFirstWeekdayOfMonth(2026, 5)).toBe(0);
        expect(getFirstWeekdayOfMonth(2026, 10)).toBe(6);
    });

    it("knows the length of February in leap years", () => {
        expect(getDaysInMonth(2028, 1)).toBe(29);
        expect(getDaysInMonth(2026, 1)).toBe(28);
    });
});
