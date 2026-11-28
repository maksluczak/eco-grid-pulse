import { useState, type FormEvent } from "react";
import DurationSelect from "../../components/DurationSelect";
import { useSubmit } from "../../hooks/useSubmit";

interface ChargingWindowFormProps {
    onSubmit: (durationHours: number) => Promise<void>;
}

export default function ChargingWindowForm({ onSubmit }: ChargingWindowFormProps) {
    const [durationHours, setDurationHours] = useState(3);
    const { submit, error, isSubmitting } = useSubmit();

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        submit(() => onSubmit(durationHours));
    };

    return (
        <form onSubmit={handleSubmit}>
            <DurationSelect value={durationHours} onChange={setDurationHours} />
            <button type="submit" className="button" disabled={isSubmitting}>
                {isSubmitting && <span className="spinner-inline" aria-hidden="true" />}
                {isSubmitting ? "Searching..." : "Find"}
            </button>
            {error && <p role="alert">{error}</p>}
        </form>
    );
}
