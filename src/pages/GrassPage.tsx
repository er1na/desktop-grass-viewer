import { useEffect, useState } from "react";
import { type Contributions, fetchContributions } from "../api/github";

const USERNAME = import.meta.env.VITE_GITHUB_USERNAME;

function countToColor(count: number): string {
    if (count === 0) return 'bg-stone-200'
    if (count < 5) return 'bg-pink-200'
    if (count < 10) return 'bg-pink-400'
    if (count < 20) return 'bg-purple-400'
    return 'bg-purple-600'
}

export default function GrassPage() {
    const [data, setData] = useState<Contributions | null>(null)
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchContributions(USERNAME).then(setData).catch(e => setError(e.message));
    }, []);

    if(error) return <div>Error: {error}</div>;
    if(!data) return <div>Loading...</div>;

    const weeks = data.user.contributionsCollection.contributionCalendar.weeks;

    const today = new Date();
    const startDate = new Date(today.getFullYear(), today.getMonth() - 2, 1);

    const allDays = weeks.flatMap(w => w.contributionDays)
        .filter(day => new Date(day.date) >= startDate);

    const byMonth: Record<string, typeof allDays> = {};
    for (const day of allDays) {
        const month = day.date.slice(0, 7);
        if (!byMonth[month]) byMonth[month] = [];
        byMonth[month].push(day);
    }

    return (
        <div data-tauri-drag-region className="flex gap-4 p-4 items-center justify-center bg-rose-50 w-full h-full">
            {Object.entries(byMonth).map(([month, days]) => {
                const firstDow = new Date(days[0].date).getDay();
                const padded: (typeof days[0] | null)[] = [
                    ...Array(firstDow).fill(null),
                    ...days
                ];
                const cols: (typeof days[0] | null)[][] = [];
                for (let i = 0; i < padded.length; i += 7) {
                    cols.push(padded.slice(i, i + 7));
                }
                return (
                    <div key={month} className="bg-white rounded-2xl shadow-sm p-4 flex flex-col gap-2">
                        <div className="text-xs font-medium text-stone-400 tracking-widest text-center">{month}</div>
                        <div className="flex flex-col gap-1 h-[76px]">
                            {cols.map((col, ci) => (
                                <div key={ci} className="flex flex-row gap-1">
                                    {col.map((day, di) =>
                                        day
                                            ? <div key={di} className={`w-3 h-3 rounded-sm ${countToColor(day.contributionCount)}`} />
                                            : <div key={di} className="w-3 h-3" />
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
