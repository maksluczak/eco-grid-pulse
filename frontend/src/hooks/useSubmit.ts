import { useState } from "react";

export function useSubmit() {
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const submit = async (action: () => Promise<void>) => {
        setError(null);
        setIsSubmitting(true);
        try {
            await action();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong");
        } finally {
            setIsSubmitting(false);
        }
    };

    return { submit, error, isSubmitting };
}
