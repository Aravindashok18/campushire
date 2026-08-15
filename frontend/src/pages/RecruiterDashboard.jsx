import { useEffect, useState } from 'react';
import api from '../api/axios';

const statusOptions = ['applied', 'shortlisted', 'interviewing', 'offered', 'rejected'];

const RecruiterDashboard = () => {
  const [drives, setDrives] = useState([]);
  const [selectedDriveId, setSelectedDriveId] = useState('');
  const [applications, setApplications] = useState([]);
  const [eligibleStudents, setEligibleStudents] = useState([]);
  const [view, setView] = useState('applicants');

  useEffect(() => {
    api.get('/drives').then((res) => {
      setDrives(res.data);
      if (res.data.length) setSelectedDriveId(res.data[0].id);
    });
  }, []);

  useEffect(() => {
    if (!selectedDriveId) return;
    api.get(`/drives/${selectedDriveId}/applications`).then((res) => setApplications(res.data));
    api.get(`/drives/${selectedDriveId}/eligible-students`).then((res) => setEligibleStudents(res.data));
  }, [selectedDriveId]);

  const updateStatus = async (applicationId, status) => {
    await api.put(`/applications/${applicationId}/status`, { status });
    const res = await api.get(`/drives/${selectedDriveId}/applications`);
    setApplications(res.data);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Recruiter Dashboard</h1>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <select
          value={selectedDriveId}
          onChange={(e) => setSelectedDriveId(e.target.value)}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm"
        >
          {drives.map((d) => (
            <option key={d.id} value={d.id}>{d.title} — {d.company_name}</option>
          ))}
        </select>

        <div className="flex rounded-md border border-gray-200 bg-white text-sm">
          <button
            onClick={() => setView('applicants')}
            className={`px-3 py-1.5 ${view === 'applicants' ? 'bg-navy-700 text-white' : 'text-gray-600'} rounded-l-md`}
          >
            Applicants ({applications.length})
          </button>
          <button
            onClick={() => setView('eligible')}
            className={`px-3 py-1.5 ${view === 'eligible' ? 'bg-navy-700 text-white' : 'text-gray-600'} rounded-r-md`}
          >
            Eligible not yet applied ({eligibleStudents.length})
          </button>
        </div>
      </div>

      {view === 'applicants' ? (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">CGPA</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {applications.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3">{a.name}<div className="text-xs text-gray-400">{a.roll_number}</div></td>
                  <td className="px-4 py-3">{a.department_name}</td>
                  <td className="px-4 py-3">{a.cgpa}</td>
                  <td className="px-4 py-3">
                    <select
                      value={a.status}
                      onChange={(e) => updateStatus(a.id, e.target.value)}
                      className="rounded-md border border-gray-300 px-2 py-1 text-xs"
                    >
                      {statusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
              {applications.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-6 text-center text-gray-400">No applicants yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">CGPA</th>
                <th className="px-4 py-3">Backlogs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {eligibleStudents.map((s) => (
                <tr key={s.student_id}>
                  <td className="px-4 py-3">{s.name}<div className="text-xs text-gray-400">{s.roll_number}</div></td>
                  <td className="px-4 py-3">{s.department_name}</td>
                  <td className="px-4 py-3">{s.cgpa}</td>
                  <td className="px-4 py-3">{s.backlog_count}</td>
                </tr>
              ))}
              {eligibleStudents.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-6 text-center text-gray-400">No eligible students remaining.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default RecruiterDashboard;
