import type { EvidenceEvent } from "@/lib/types";
export default function EvidenceTimeline({ events }: { events: EvidenceEvent[] }) { return <div className="timeline">{events.map((event) => <div className="timelineItem" key={event.id}><span>{String(event.sequence).padStart(2,"0")}</span><i/><div><b>{event.eventType.replace("_"," ")}</b><small>{event.createdAt.replace("T"," ").slice(0,19)} UTC</small><code>{event.hash}</code></div></div>)}</div>; }

