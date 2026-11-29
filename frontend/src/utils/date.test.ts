import { afterEach, describe, expect, it, vi } from "vitest";
import { formatDateTime, formatTimeRange, getFirstWeekdayOfMonth, getNextDays, getUkToday } from "./date";

describe("date utils", () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    it("formats backend times in UK format without shifting the hour", () => {
        expect(formatDateTime("2026-11-28T06:00:00Z")).toBe("28/11/2026 06:00");
        expect(formatDateTime("2026-07-01T07:30:00+01:00")).toBe("01/07/2026 07:30");
    });

    it("marks time ranges that end on the next day", () => {
        expect(formatTimeRange("2026-11-30T06:00:00", "2026-11-30T09:00:00")).toBe("06:00–09:00");
        expect(formatTimeRange("2026-11-30T23:00:00", "2026-12-01T02:00:00")).toBe("23:00–02:00 (+1 day)");
    });

    it("lists the next days starting from today in the UK", () => {
        vi.useFakeTimers({ now: new Date("2026-06-29T23:30:00Z") });

        expect(getNextDays(getUkToday(), 3)).toEqual(["2026-06-30", "2026-07-01", "2026-07-02"]);
    });

    it("counts weekdays from Monday", () => {
        expect(getFirstWeekdayOfMonth(2026, 5)).toBe(0);
        expect(getFirstWeekdayOfMonth(2026, 10)).toBe(6);
    });
});
