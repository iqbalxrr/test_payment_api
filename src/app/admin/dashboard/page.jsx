"use client"; // Next.js App Router-এর জন্য

import { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'; // গ্রাফের জন্য

// ড্যাশবোর্ড কার্ড কম্পোনেন্ট
const StatCard = ({ title, value, unit = '' }) => (
  <div className="p-6 bg-slate-800 rounded-xl border border-slate-700 shadow-lg transition duration-300 hover:border-blue-500">
    <h3 className="text-lg text-slate-300">{title}</h3>
    <p className="text-4xl font-extrabold mt-2 text-white">
      {unit} {value.toLocaleString('bn-BD')} {/* বাংলা ফরম্যাট ব্যবহার */}
    </p>
  </div>
);

// মেইন ড্যাশবোর্ড কম্পোনেন্ট
export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch('/api/admin/overview');
        if (!response.ok) {
          throw new Error('Failed to fetch dashboard data');
        }
        const result = await response.json();
        setData(result.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) return <div className="text-white text-center p-10">Loading Dashboard Data...</div>;
  if (error) return <div className="text-red-400 text-center p-10">Error: {error}</div>;
  if (!data) return <div className="text-slate-400 text-center p-10">No data found.</div>;

  // দৈনিক রেজিস্ট্রেশন ডেটা গ্রাফের জন্য প্রস্তুত করা
  const chartData = data.registrationData.map(item => ({
    date: item._id,
    users: item.count,
  }));
  
  // গত ৭ দিনের ডেটা ফিল্টার করার জন্য (ঐচ্ছিক)
  const last7DaysData = chartData.slice(-7);


  return (
    <div className="min-h-screen p-0 bg-slate-900 text-white">
      <h1 className="text-3xl font-extrabold mb-8 text-blue-400 border-b border-slate-700 pb-4">
        Admin Dashboard Overview
      </h1>

      {/* ওভারভিউ কার্ডস */}
      <div className="grid grid-cols-1 md:grid-cols-2  xl:grid-cols-4 gap-4 mb-12">
        <StatCard title="Total Users" value={data.totalUsers} />
        <StatCard title="Total Balance" value={data.totalBalance} unit="৳" />
        <StatCard title="Total Deposit" value={data.totalDeposit} unit="৳" />
        <StatCard title="Total Withdraw" value={data.totalWithdraw} unit="৳" />
      </div>

      {/* চার্ট সেকশন */}
      <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-2xl">
        <h2 className="text-xl font-semibold mb-6 text-slate-200">
          Daily User Registrations (Last 7 Days)
        </h2>
        
        <div style={{ width: '100%', height: 400 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={last7DaysData} // গত ৭ দিনের ডেটা
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" /> {/* গ্রিড লাইন */}
              <XAxis dataKey="date" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} 
                labelStyle={{ color: '#60a5fa' }} 
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="users" 
                stroke="#3b82f6" // নীল রঙ
                strokeWidth={2} 
                activeDot={{ r: 8 }} 
                name="New Users"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      
    </div>
  );
}