import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const StudentsPage = () => {
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [departmentId, setDepartmentId] = useState('');

  useEffect(() => {
    api.get('/departments').then((res) => setDepartments(res.data));
  }, []);

  const load = async () => {
    const params = {};
    if (search) params.search = search;
    if (departmentId) params.departmentId = departmentId;
    const res = await api.get('/students', { params });
    setStudents(res.data);
  };

  useEffect(() => {
    const timeout = setTimeout(load, 250);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, departmentId]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link to="/admin" className="text-sm text-navy-700 hover:underline">← Back to analytics</Link>
      <h1 className="mb-6 mt-2 text-2xl font-bold text-gray-900">Students</h1>

      <div className="mb-4 flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, roll number, or email..."
          className="flex-1 min-w-[220px] rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
        <select
          value={departmentId}
          onChange={(e) => setDepartmentId(e.target.value)}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">All departments</option>
          {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Roll No.</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">CGPA</th>
              <th className="px-4 py-3">Backlogs</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {students.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3">{s.name}<div className="text-xs text-gray-400">{s.email}</div></td>
                <td className="px-4 py-3">{s.roll_number}</td>
                <td className="px-4 py-3">{s.department_name}</td>
                <td className="px-4 py-3">{s.cgpa}</td>
                <td className="px-4 py-3">{s.backlog_count}</td>
              </tr>
            ))}
            {students.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">No students match.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentsPage;
