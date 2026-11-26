'use client';
import { useState } from 'react';
import useLoad from '../../hooks/useLoad';
import { getUsers, deleteUser, deleteUsers } from '../../services/adminService';
import DataTable from '../../components/DataTable';
import { errMsg } from '../../utils/format';

export default function ManageUsers() {
  const [users, reload] = useLoad(getUsers);
  const [selected, setSelected] = useState([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const allSelected = users.length > 0 && selected.length === users.length;
  const toggleAll = () => setSelected(allSelected ? [] : users.map(u => u._id));
  const toggleOne = (id) => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);

  const removeOne = async (u) => {
    if (!confirm(`Delete user "${u.name}" (${u.email}) and all their registrations/payments?`)) return;
    setBusy(true); setErr('');
    try {
      await deleteUser(u._id);
      setSelected(s => s.filter(x => x !== u._id));
      await reload();
    } catch (e) { setErr(errMsg(e)); } finally { setBusy(false); }
  };

  const removeSelected = async () => {
    if (!selected.length) return;
    if (!confirm(`Delete ${selected.length} selected user(s) and all their registrations/payments?`)) return;
    setBusy(true); setErr('');
    try {
      await deleteUsers({ ids: selected });
      setSelected([]);
      await reload();
    } catch (e) { setErr(errMsg(e)); } finally { setBusy(false); }
  };

  const removeAll = async () => {
    if (!users.length) return;
    if (!confirm(`Delete ALL ${users.length} registered users and all their registrations/payments? This cannot be undone.`)) return;
    setBusy(true); setErr('');
    try {
      await deleteUsers({ all: true });
      setSelected([]);
      await reload();
    } catch (e) { setErr(errMsg(e)); } finally { setBusy(false); }
  };

  return (<>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
      <h2 style={{ margin: 0 }}>Users</h2>
      {users.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {selected.length > 0 && (
            <button className="btn alt sm" onClick={removeSelected} disabled={busy}>
              Delete selected ({selected.length})
            </button>
          )}
          <button className="btn sm" onClick={removeAll} disabled={busy} style={{ background: 'var(--red)', borderColor: 'var(--red)' }}>
            Delete all users
          </button>
        </div>
      )}
    </div>
    {err && <div className="err" role="alert" style={{ marginBottom: 12 }}>{err}</div>}
    <DataTable rows={users} columns={[
      { id: 'select', label: <input type="checkbox" aria-label="Select all users" checked={allSelected} onChange={toggleAll} />, render: u => <input type="checkbox" aria-label={`Select ${u.name}`} checked={selected.includes(u._id)} onChange={() => toggleOne(u._id)} /> },
      { label: 'Name', key: 'name' }, { label: 'Email', key: 'email' }, { label: 'Phone', key: 'phone' }, { label: 'Type', key: 'userType' },
      { label: 'Details', render: u => u.userType === 'professional' ? `${u.jobRole || ''} at ${u.companyName || ''} · ${u.yearsOfExperience ?? '?'} yrs` : `${u.course || ''} · ${u.graduationYear || ''}` },
      { id: 'actions', label: 'Action', render: u => <button className="btn alt sm" onClick={() => removeOne(u)} disabled={busy}>Delete</button> },
    ]} />
  </>);
}
