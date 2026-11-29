import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "./apiClient";
import { clearToken, getToken, setToken } from "./tokenStorage";

const jsonResponse = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

describe("apiClient", () => {
    const fetchMock = vi.fn();

    beforeEach(() => {
        clearToken();
        fetchMock.mockReset();
        vi.stubGlobal("fetch", fetchMock);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("keeps the token in memory and sends it in the Authorization header", async () => {
        setToken("token-1");
        fetchMock.mockResolvedValueOnce(jsonResponse(200, []));

        await apiClient.get("/reservations/me");

        expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe("Bearer token-1");
        expect(localStorage).toHaveLength(0);
    });

    it("refreshes the session once for parallel requests and repeats them", async () => {
        setToken("old-token");
        fetchMock.mockImplementation(async (url: string, options: { headers: Record<string, string> }) => {
            if (url.endsWith("/auth/refresh")) return jsonResponse(200, { token: "new-token" });
            return options.headers.Authorization === "Bearer new-token"
                ? jsonResponse(200, [{ id: 1 }])
                : new Response(null, { status: 401 });
        });

        const results = await Promise.all([apiClient.get("/reservations/me"), apiClient.get("/reservations/me")]);

        const refreshCalls = fetchMock.mock.calls.filter(([url]) => url.endsWith("/auth/refresh"));
        expect(results).toEqual([[{ id: 1 }], [{ id: 1 }]]);
        expect(refreshCalls).toHaveLength(1);
        expect(getToken()).toBe("new-token");
    });

    it("ends the session when the refresh token is rejected", async () => {
        const onSessionExpired = vi.fn();
        apiClient.onSessionExpired(onSessionExpired);
        setToken("old-token");
        fetchMock.mockImplementation(async () => new Response(null, { status: 401 }));

        await expect(apiClient.get("/reservations/me")).rejects.toThrow("HTTP Error: 401");

        expect(getToken()).toBeNull();
        expect(onSessionExpired).toHaveBeenCalledOnce();
    });

    it("throws the error message returned by the backend", async () => {
        fetchMock.mockResolvedValueOnce(jsonResponse(409, { message: "Charger is not available" }));

        await expect(apiClient.post("/reservations", {})).rejects.toThrow("Charger is not available");
    });
});
