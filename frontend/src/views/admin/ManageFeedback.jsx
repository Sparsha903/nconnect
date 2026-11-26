'use client';
import { useState } from 'react';
import useLoad from '../../hooks/useLoad';
import { allFeedback, feedbackSummary } from '../../services/feedbackService';
import { getEvents } from '../../services/eventService';
import DataTable from '../../components/DataTable';
import { fmtDate } from '../../utils/format';
export default function ManageFeedback() {
  const [eventId, setEventId] = useState('');
  const [events] = useLoad(() => getEvents()); const [summary] = useLoad(feedbackSummary); const [fb, reload] = useLoad(() => allFeedback(eventId));
  return (<><h2>Feedback</h2>
    <div className="stats">{summary.map(s => <div key={s._id}><b>{s.average} ★</b>{s.title} ({s.count})</div>)}</div>
    <label className="inline">Event <select value={eventId} onChange={e => { setEventId(e.target.value); setTimeout(reload, 0); }}><option value="">All events</option>{events.map(e => <option key={e._id} value={e._id}>{e.title}</option>)}</select></label>
    <DataTable rows={fb} empty="No feedback yet." columns={[{ label: 'Event', render: f => f.event?.title }, { label: 'From', render: f => f.user?.name }, { label: 'Rating', render: f => '★'.repeat(f.rating) },
      { label: 'Experience', key: 'experience' }, { label: 'Suggestions', key: 'suggestions' }, { label: 'Comments', key: 'comments' }, { label: 'Date', render: f => fmtDate(f.createdAt) }]} /></>);
}
