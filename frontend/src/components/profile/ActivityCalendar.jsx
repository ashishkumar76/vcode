import { useEffect, useMemo, useRef } from "react";
import "./ActivityCalendar.css";

const DAY_MS = 86400000;
const WEEKS = 53;

const toKey = (d) => d.toISOString().slice(0, 10);

// Submission activity for the last year, by UTC day (matches the API's grouping).
export default function ActivityCalendar({ activity = [] }) {
    const scrollRef = useRef(null);

    const { weeks, months, max } = useMemo(() => {
        const counts = new Map(activity.map((a) => [a.date, a.count]));
        const now = new Date();
        const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
        const start = new Date(today.getTime() - ((WEEKS - 1) * 7 + today.getUTCDay()) * DAY_MS);

        const weekList = [];
        const monthLabels = [];
        let maxCount = 0;

        for (let w = 0; w < WEEKS; w++) {
            const days = [];
            for (let d = 0; d < 7; d++) {
                const date = new Date(start.getTime() + (w * 7 + d) * DAY_MS);
                if (date > today) { days.push(null); continue; }
                const key = toKey(date);
                const count = counts.get(key) || 0;
                maxCount = Math.max(maxCount, count);
                days.push({ key, count, date });
                if (date.getUTCDate() === 1 || (w === 0 && d === 0)) {
                    monthLabels.push({ week: w, label: date.toLocaleDateString(undefined, { month: "short", timeZone: "UTC" }) });
                }
            }
            weekList.push(days);
        }
        return { weeks: weekList, months: monthLabels, max: maxCount };
    }, [activity]);

    useEffect(() => {
        const el = scrollRef.current;
        if (el) el.scrollLeft = el.scrollWidth;
    }, [weeks]);

    const level = (count) => {
        if (!count) return 0;
        if (max <= 4) return Math.min(4, count);
        return Math.min(4, Math.ceil((count / max) * 4));
    };

    const total = activity.reduce((s, a) => s + a.count, 0);

    return (
        <figure className="activity">
            <div className="activity-scroll" ref={scrollRef} tabIndex={0} aria-label="Submission activity calendar, scrollable">
                <div className="activity-grid" style={{ "--weeks": WEEKS }}>
                    <div className="activity-months" aria-hidden="true">
                        {months.map((m) => <span key={`${m.week}-${m.label}`} style={{ gridColumn: m.week + 1 }}>{m.label}</span>)}
                    </div>
                    <div className="activity-cells" role="img" aria-label={`${total} submissions in the last year`}>
                        {weeks.map((days, w) => (
                            <div className="activity-week" key={w}>
                                {days.map((day, d) =>
                                    day ? (
                                        <span
                                            key={day.key}
                                            className={`activity-cell l${level(day.count)}`}
                                            title={`${day.count} submission${day.count === 1 ? "" : "s"} on ${day.date.toLocaleDateString(undefined, { dateStyle: "medium", timeZone: "UTC" })}`}
                                        />
                                    ) : (
                                        <span key={`empty-${d}`} className="activity-cell is-future" />
                                    )
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <figcaption className="activity-legend">
                <span>{total} submissions in the last year (UTC days)</span>
                <span className="activity-scale" aria-hidden="true">
                    Less
                    {[0, 1, 2, 3, 4].map((l) => <span key={l} className={`activity-cell l${l}`} />)}
                    More
                </span>
            </figcaption>
        </figure>
    );
}
