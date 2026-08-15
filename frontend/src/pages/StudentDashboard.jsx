import { useEffect, useState } from 'react';
import api from '../api/axios';

const statusColors = {
  applied: 'bg-yellow-100 text-yellow-800',
  shortlisted: 'bg-blue-100 text-blue-800',
  interviewing: 'bg-indigo-100 text-indigo-800',
  offered: 'bg-green-100 text-green-800',
  rejected: 'bg-gray-100 text-gray-600'
};

const StudentDashboard = () => {
  const [drives, setDrives] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [message, setMessage] = useState('');

  const load = async () => {
    const [drivesRes, appsRes] = await Promise.all([
      api.get('/drives'),
      api.get('/applications/my')
    ]);
    setDrives(drivesRes.data);
    setMyApplications(appsRes.data);
  };

  useEffect(() => {
    load();
  }, []);

  const appliedDriveIds = new Set(myApplications.map((a) => a.drive_id));

  const handleApply = async (driveId) => {
    setMessage('');
    try {
      await api.post('/applications', { driveId });
      setMessage('Applied successfully!');
      load();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not apply');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Open Drives</h1>

      {message && <p className="mb-4 rounded-md bg-navy-50 px-3 py-2 text-sm text-navy-700">{message}</p>}

      <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {drives.map((d) => (
          <div key={d.id} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="mb-1 flex items-start justify-between">
              <h3 className="font-semibold text-gray-900">{d.title}</h3>
              <span className="text-xs font-medium uppercase text-navy-600">{d.status}</span>
            </div>
            <p className="text-sm text-gray-500">{d.company_name}</p>
            <p className="mt-2 text-sm text-gray-600">Package: <span className="font-medium">₹{d.package_lpa} LPA</span></p>
            <p className="text-sm text-gray-600">Min CGPA: {d.min_cgpa} · Max backlogs: {d.max_backlogs}</p>
            <p className="mt-1 text-xs text-gray-400">Drive date: {new Date(d.drive_date).toLocaleDateString()}</p>

            <button
              onClick={() => handleApply(d.id)}
              disabled={appliedDriveIds.has(d.id)}
              className="mt-3 w-full rounded-md bg-navy-700 py-1.5 text-sm font-medium text-white hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {appliedDriveIds.has(d.id) ? 'Already applied' : 'Apply'}
            </button>
          </div>
        ))}
        {drives.length === 0 && <p className="text-gray-400">No drives available yet.</p>}
      </div>

      <h2 className="mb-4 text-lg font-semibold text-gray-900">My Applications</h2>
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Drive</th>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Package</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {myApplications.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-3">{a.title}</td>
                <td className="px-4 py-3">{a.company_name}</td>
                <td className="px-4 py-3">₹{a.package_lpa} LPA</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-1 text-xs font-medium ${statusColors[a.status]}`}>{a.status}</span>
                </td>
              </tr>
            ))}
            {myApplications.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-6 text-center text-gray-400">No applications yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentDashboard;
