export const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
};

export const getFirstWeekdayOfMonth = (year: number, month: number) => {
    return (new Date(year, month, 1).getDay() + 6) % 7;
};

export const isSameDay = (first: Date, second: Date) => {
    return (
        first.getDate() === second.getDate() &&
        first.getMonth() === second.getMonth() &&
        first.getFullYear() === second.getFullYear()
    );
};

export const formatDateForBackend = (date: Date) => {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = String(date.getFullYear());

    return year + "-" + month + "-" + day;
};

export const formatDate = (value: string) => {
    const [year, month, day] = value.slice(0, 10).split("-");
    return `${day}/${month}/${year}`;
}

export const formatDateTime = (value: string) => {
    return `${formatDate(value)} ${formatTime(value)}`;
}

export const formatTime = (value: string) => {
    return value.split("T")[1].slice(0, 5);
}

export const formatTimeRange = (startTime: string, endTime: string) => {
    const endsNextDay = startTime.slice(0, 10) !== endTime.slice(0, 10);
    return `${formatTime(startTime)}–${formatTime(endTime)}${endsNextDay ? " (+1 day)" : ""}`;
};

export const formatWeekday = (date: string) => {
    return new Date(`${date.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" });
};

export const getUkToday = () => {
    return new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/London" });
};

export const getNextDays = (firstDay: string, count: number) => {
    return Array.from({ length: count }, (_, index) => {
        const date = new Date(`${firstDay}T00:00:00Z`);
        date.setUTCDate(date.getUTCDate() + index);
        return date.toISOString().slice(0, 10);
    });
};
