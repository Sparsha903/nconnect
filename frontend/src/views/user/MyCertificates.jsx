'use client';
import useLoad from '../../hooks/useLoad';
import { myCertificates, downloadCertificate } from '../../services/certificateService';
import { fmtDate } from '../../utils/format';
export default function MyCertificates() {
  const [certs] = useLoad(myCertificates);
  return (<><h2>Certificates</h2>
    <p className="sub">Certificates are issued after you’ve attended an event.</p>
    {!certs.length && <p className="muted">No certificates yet.</p>}
    {certs.map(c => (<div className="item" key={c._id}><div><b>{c.event?.title}</b><br /><small>{c.certificateId} · {fmtDate(c.issuedAt)}</small></div>
      <button className="btn" onClick={() => downloadCertificate(c)}>Download PDF</button></div>))}</>);
}
