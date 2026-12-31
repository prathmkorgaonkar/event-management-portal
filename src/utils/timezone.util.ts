
export const isValidTimezone = (timezone: string): boolean => {
    try {
        Intl.DateTimeFormat("en-US", { timeZone: timezone });

        return true;
    } catch {
        return false;
    }
};


export const formatDateInTimezone = (date: Date, timezone: string): string => {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: timezone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23"
    }).formatToParts(date);

    const values = Object.fromEntries(
        parts.map((part) => [part.type, part.value])
    );

    const offset = new Intl.DateTimeFormat("en-US", {
        timeZone: timezone,
        timeZoneName: "longOffset"
    })
        .formatToParts(date)
        .find((part) => part.type === "timeZoneName")?.value
        .replace("GMT", "") || "+00:00";

    return `${values.year}-${values.month}-${values.day}` +
        `T${values.hour}:${values.minute}:${values.second}${offset}`;
};

