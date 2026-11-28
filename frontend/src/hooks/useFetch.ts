import { useCallback, useEffect, useState } from "react";

interface FetchResult<T> {
    load: () => Promise<T>;
    reloadCount: number;
    data: T | null;
    error: string | null;
}

export function useFetch<T>(load: () => Promise<T>) {
    const [result, setResult] = useState<FetchResult<T> | null>(null);
    const [reloadCount, setReloadCount] = useState(0);

    useEffect(() => {
        let ignore = false;

        load()
            .then((data) => {
                if (!ignore) setResult({ load, reloadCount, data, error: null });
            })
            .catch((err) => {
                const error = err instanceof Error ? err.message : "Something went wrong";
                if (!ignore) setResult({ load, reloadCount, data: null, error });
            });

        return () => {
            ignore = true;
        };
    }, [load, reloadCount]);

    const reload = useCallback(() => setReloadCount((count) => count + 1), []);

    const isLoading = result === null || result.load !== load || result.reloadCount !== reloadCount;

    return { data: result?.data ?? null, error: result?.error ?? null, isLoading, reload };
}
