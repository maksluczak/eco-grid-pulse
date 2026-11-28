import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "./apiClient";
import { getToken, setToken } from "./tokenStorage";

const jsonResponse = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

describe("apiClient", () => {
    const fetchMock = vi.fn();

    beforeEach(() => {
        localStorage.clear();
        fetchMock.mockReset();
        vi.stubGlobal("fetch", fetchMock);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("sends the saved token in the Authorization header", async () => {
        setToken("token-1");
        fetchMock.mockResolvedValueOnce(jsonResponse(200, []));

        await apiClient.get("/reservations/me");

        expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe("Bearer token-1");
    });

    it("refreshes an expired token and repeats the request once", async () => {
        setToken("old-token");
        fetchMock
            .mockResolvedValueOnce(new Response(null, { status: 401 }))
            .mockResolvedValueOnce(jsonResponse(200, { token: "new-token" }))
            .mockResolvedValueOnce(jsonResponse(200, [{ id: 1 }]));

        const result = await apiClient.get("/reservations/me");

        expect(result).toEqual([{ id: 1 }]);
        expect(getToken()).toBe("new-token");
        expect(fetchMock.mock.calls[1][0]).toContain("/auth/refresh");
        expect(fetchMock.mock.calls[2][1].headers.Authorization).toBe("Bearer new-token");
    });

    it("logs the user out when the token can not be refreshed", async () => {
        setToken("too-old-token");
        const assign = vi.fn();
        vi.stubGlobal("location", { ...window.location, assign });
        fetchMock
            .mockResolvedValueOnce(new Response(null, { status: 401 }))
            .mockResolvedValueOnce(new Response(null, { status: 401 }));

        await expect(apiClient.get("/reservations/me")).rejects.toThrow("HTTP Error: 401");

        expect(getToken()).toBeNull();
        expect(assign).toHaveBeenCalledWith("/login");
    });

    it("throws the error message returned by the backend", async () => {
        fetchMock.mockResolvedValueOnce(jsonResponse(409, { message: "Charger is not available" }));

        await expect(apiClient.post("/reservations", {})).rejects.toThrow("Charger is not available");
    });
});
