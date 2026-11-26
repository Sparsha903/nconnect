'use client';
import { useState } from 'react';
import useLoad from '../../hooks/useLoad';
import { allRegistrations } from '../../services/registrationService';
import { getEvents } from '../../services/eventService';
import DataTable from '../../components/DataTable';
export default function ManageRegistrations() {
  const [eventId, setEventId] = useState('');
  const [events] = useLoad(() => getEvents());
  const [regs, reload] = useLoad(() => allRegistrations(eventId));
  return (<><h2>Registrations</h2>
    <label className="inline">Event <select value={eventId} onChange={e => { setEventId(e.target.value); setTimeout(reload, 0); }}><option value="">All events</option>{events.map(e => <option key={e._id} value={e._id}>{e.title}</option>)}</select></label>
    <DataTable rows={regs} columns={[{ label: 'ID', key: 'registrationId' }, { label: 'Name', render: r => r.user?.name }, { label: 'Email', render: r => r.user?.email }, { label: 'Event', render: r => r.event?.title },
      { label: 'Status', render: r => <span className={`pill ${r.status}`}>{r.status}</span> }, { label: 'Attended', render: r => (r.attended ? 'Yes' : 'No') }]} /></>);
}
