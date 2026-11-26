'use client';
import useLoad from '../../hooks/useLoad';
import { myRegistrations } from '../../services/registrationService';
import FeedbackForm from '../../components/FeedbackForm';
export default function Feedback() {
  const [regs] = useLoad(myRegistrations);
  return (<><h2>Event feedback</h2><p className="sub">Only events you’re registered for are listed. One response per event.</p>
    <FeedbackForm events={regs.filter(r => r.status === 'confirmed' && r.event).map(r => r.event)} /></>);
}
