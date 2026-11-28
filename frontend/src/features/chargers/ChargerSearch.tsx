import { Search } from "lucide-react";
import { useState, type FormEvent } from "react";

export default function ChargerSearch({ onSearch }: { onSearch: (city: string) => void }) {
    const [city, setCity] = useState("");

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSearch(city.trim());
    };

    return (
        <form className="charger-search" onSubmit={handleSubmit}>
            <label>
                City
                <input type="search" value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. London" />
            </label>
            <button type="submit" className="button">
                <Search size={16} /> Search
            </button>
        </form>
    );
}
