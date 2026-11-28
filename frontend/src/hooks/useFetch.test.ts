import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useFetch } from "./useFetch";

describe("useFetch", () => {
    it("loads data and stops loading", async () => {
        const load = () => Promise.resolve(["slot"]);

        const { result } = renderHook(() => useFetch(load));

        expect(result.current.isLoading).toBe(true);
        await waitFor(() => expect(result.current.isLoading).toBe(false));
        expect(result.current.data).toEqual(["slot"]);
    });

    it("is loading again when the load function changes", async () => {
        const loadMonday = () => Promise.resolve("monday slots");
        let finishTuesday: (value: string) => void = () => {};
        const loadTuesday = () => new Promise<string>((resolve) => { finishTuesday = resolve; });

        const { result, rerender } = renderHook(({ load }) => useFetch(load), { initialProps: { load: loadMonday } });
        await waitFor(() => expect(result.current.data).toBe("monday slots"));

        rerender({ load: loadTuesday });

        expect(result.current.isLoading).toBe(true);
        await act(async () => finishTuesday("tuesday slots"));
        expect(result.current.isLoading).toBe(false);
        expect(result.current.data).toBe("tuesday slots");
    });
});
