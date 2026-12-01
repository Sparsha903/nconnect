'use client';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import RegistrationForm from '@/components/RegistrationForm';
import SmokeyBackground from '@/components/SmokeyBackground';
import { getEvents } from '@/services/api';

export default function UserRegister() {
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState('');

  useEffect(() => {
    getEvents('upcoming')
      .then(e => { setEvents(e); if (e[0]) setEventId(e[0]._id); })
      .catch(() => {});
  }, []);

  return (
    <>
      <Navbar />
      <main className="register-stage">
        <SmokeyBackground />
        <div className="register-card">
          <RegistrationForm events={events} eventId={eventId} onEventChange={setEventId} />
        </div>
      </main>
    </>
  );
}
