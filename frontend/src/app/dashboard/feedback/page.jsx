'use client';
import useLoad from '@/hooks/useLoad';
import { myRegistrations } from '@/services/api';
import FeedbackForm from '@/components/FeedbackForm';

const isDone = (ev) => Boolean(ev && (ev.status === 'completed' || (ev.date && new Date(ev.date) < new Date())));

export default function Feedback() {
  const [regs] = useLoad(myRegistrations);
  const completedEvents = regs
    .filter(r => r.status === 'confirmed' && isDone(r.event))
    .map(r => r.event);

  if (!completedEvents.length) {
    return (
      <>
        <h2>Event feedback</h2>
        <p className="muted">Feedback will open once the event is completed.</p>
      </>
    );
  }

  return (
    <>
      <h2>Event feedback</h2>
      <p className="sub">Only completed events you&apos;re registered for are listed. One response per event.</p>
      <FeedbackForm events={completedEvents} />
    </>
  );
}
