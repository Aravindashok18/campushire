import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';
import api from '../api/axios';
import StatCard from '../components/StatCard';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const COLORS = ['#1d4ed8', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe'];

const AdminDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [byDepartment, setByDepartment] = useState([]);
  const [packageDist, setPackageDist] = useState([]);
  const [funnel, setFunnel] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/analytics/summary'),
      api.get('/analytics/placement-by-department'),
      api.get('/analytics/package-distribution'),
      api.get('/analytics/drive-funnel')
    ]).then(([s, dept, pkg, fun]) => {
      setSummary(s.data);
      setByDepartment(dept.data);
      setPackageDist(pkg.data);
      setFunnel(fun.data);
    });
  }, []);

  const deptChartData = {
    labels: byDepartment.map((d) => d.department),
    datasets: [
      {
        label: 'Placement rate (%)',
        data: byDepartment.map((d) => d.placementRate),
        backgroundColor: '#1d4ed8',
        borderRadius: 4
      }
    ]
  };

  const pkgChartData = {
    labels: packageDist.map((p) => p.bucket),
    datasets: [
      {
        data: packageDist.map((p) => p.count),
        backgroundColor: COLORS
      }
    ]
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Placement Analytics</h1>
        <div className="flex gap-3 text-sm font-medium">
          <Link to="/admin/students" className="text-navy-700 hover:underline">Students</Link>
          <Link to="/admin/drives" className="text-navy-700 hover:underline">Manage Drives</Link>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Students" value={summary?.studentCount ?? '—'} />
        <StatCard label="Drives" value={summary?.driveCount ?? '—'} />
        <StatCard label="Applications" value={summary?.applicationCount ?? '—'} />
        <StatCard label="Placement Rate" value={summary ? `${summary.placementRate}%` : '—'} accent="text-navy-800" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-gray-700">Placement Rate by Department</h2>
          {byDepartment.length > 0 && <Bar data={deptChartData} options={{ scales: { y: { max: 100 } } }} height={220} />}
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-gray-700">Offered Package Distribution</h2>
          {packageDist.length > 0 && <Pie data={pkgChartData} height={220} />}
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm lg:col-span-2">
          <h2 className="mb-3 text-sm font-semibold text-gray-700">Drive Funnel</h2>
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs uppercase text-gray-500">
              <tr>
                <th className="py-2">Drive</th>
                <th className="py-2">Company</th>
                <th className="py-2">Applied</th>
                <th className="py-2">Shortlisted</th>
                <th className="py-2">Offered</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {funnel.map((f, i) => (
                <tr key={i}>
                  <td className="py-2">{f.title}</td>
                  <td className="py-2">{f.company_name}</td>
                  <td className="py-2">{f.applied}</td>
                  <td className="py-2">{f.shortlisted}</td>
                  <td className="py-2">{f.offered}</td>
                </tr>
              ))}
              {funnel.length === 0 && (
                <tr><td colSpan={5} className="py-6 text-center text-gray-400">No drive activity yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
