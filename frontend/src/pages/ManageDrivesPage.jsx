import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const emptyDrive = { companyId: '', title: '', description: '', packageLpa: '', driveDate: '', minCgpa: '', maxBacklogs: 0, departmentIds: [] };
const emptyCompany = { name: '', industry: '', website: '' };

const ManageDrivesPage = () => {
  const [companies, setCompanies] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [drives, setDrives] = useState([]);
  const [driveForm, setDriveForm] = useState(emptyDrive);
  const [companyForm, setCompanyForm] = useState(emptyCompany);
  const [message, setMessage] = useState('');

  const load = async () => {
    const [c, d, dr] = await Promise.all([api.get('/companies'), api.get('/departments'), api.get('/drives')]);
    setCompanies(c.data);
    setDepartments(d.data);
    setDrives(dr.data);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    await api.post('/companies', companyForm);
    setCompanyForm(emptyCompany);
    setMessage('Company added.');
    load();
  };

  const toggleDepartment = (id) => {
    setDriveForm((f) => ({
      ...f,
      departmentIds: f.departmentIds.includes(id) ? f.departmentIds.filter((d) => d !== id) : [...f.departmentIds, id]
    }));
  };

  const handleCreateDrive = async (e) => {
    e.preventDefault();
    await api.post('/drives', {
      ...driveForm,
      packageLpa: Number(driveForm.packageLpa),
      minCgpa: Number(driveForm.minCgpa || 0),
      maxBacklogs: Number(driveForm.maxBacklogs || 0)
    });
    setDriveForm(emptyDrive);
    setMessage('Drive created.');
    load();
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link to="/admin" className="text-sm text-navy-700 hover:underline">← Back to analytics</Link>
      <h1 className="mb-6 mt-2 text-2xl font-bold text-gray-900">Manage Drives</h1>

      {message && <p className="mb-4 rounded-md bg-navy-50 px-3 py-2 text-sm text-navy-700">{message}</p>}

      <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form onSubmit={handleCreateCompany} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-gray-700">Add Company</h2>
          <input required placeholder="Name" value={companyForm.name} onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })} className="mb-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
          <input placeholder="Industry" value={companyForm.industry} onChange={(e) => setCompanyForm({ ...companyForm, industry: e.target.value })} className="mb-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
          <input placeholder="Website" value={companyForm.website} onChange={(e) => setCompanyForm({ ...companyForm, website: e.target.value })} className="mb-3 w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
          <button type="submit" className="w-full rounded-md bg-navy-700 py-2 text-sm font-semibold text-white hover:bg-navy-800">Add company</button>
        </form>

        <form onSubmit={handleCreateDrive} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-gray-700">Create Drive</h2>
          <select required value={driveForm.companyId} onChange={(e) => setDriveForm({ ...driveForm, companyId: e.target.value })} className="mb-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm">
            <option value="">Select company...</option>
            {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input required placeholder="Role title" value={driveForm.title} onChange={(e) => setDriveForm({ ...driveForm, title: e.target.value })} className="mb-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
          <div className="mb-2 grid grid-cols-2 gap-2">
            <input required type="number" step="0.1" placeholder="Package (LPA)" value={driveForm.packageLpa} onChange={(e) => setDriveForm({ ...driveForm, packageLpa: e.target.value })} className="rounded-md border border-gray-300 px-3 py-2 text-sm" />
            <input required type="date" value={driveForm.driveDate} onChange={(e) => setDriveForm({ ...driveForm, driveDate: e.target.value })} className="rounded-md border border-gray-300 px-3 py-2 text-sm" />
          </div>
          <div className="mb-2 grid grid-cols-2 gap-2">
            <input type="number" step="0.01" placeholder="Min CGPA" value={driveForm.minCgpa} onChange={(e) => setDriveForm({ ...driveForm, minCgpa: e.target.value })} className="rounded-md border border-gray-300 px-3 py-2 text-sm" />
            <input type="number" placeholder="Max backlogs" value={driveForm.maxBacklogs} onChange={(e) => setDriveForm({ ...driveForm, maxBacklogs: e.target.value })} className="rounded-md border border-gray-300 px-3 py-2 text-sm" />
          </div>
          <p className="mb-1 text-xs font-medium text-gray-600">Eligible departments</p>
          <div className="mb-3 flex flex-wrap gap-2">
            {departments.map((d) => (
              <label key={d.id} className="flex items-center gap-1 rounded-md border border-gray-200 px-2 py-1 text-xs">
                <input type="checkbox" checked={driveForm.departmentIds.includes(d.id)} onChange={() => toggleDepartment(d.id)} />
                {d.code}
              </label>
            ))}
          </div>
          <button type="submit" className="w-full rounded-md bg-navy-700 py-2 text-sm font-semibold text-white hover:bg-navy-800">Create drive</button>
        </form>
      </div>

      <h2 className="mb-3 text-lg font-semibold text-gray-900">All Drives</h2>
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Package</th>
              <th className="px-4 py-3">Applicants</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {drives.map((d) => (
              <tr key={d.id}>
                <td className="px-4 py-3">{d.title}</td>
                <td className="px-4 py-3">{d.company_name}</td>
                <td className="px-4 py-3">₹{d.package_lpa} LPA</td>
                <td className="px-4 py-3">{d.applicant_count}</td>
                <td className="px-4 py-3 capitalize">{d.status}</td>
              </tr>
            ))}
            {drives.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">No drives yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageDrivesPage;
