
export default function AdminDashboard() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard Overview</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

        <div className="p-6 bg-slate-800 rounded-xl border border-slate-700">
          <h3 className="text-lg text-slate-300">Total Users</h3>
          <p className="text-3xl font-bold mt-2">1245</p>
        </div>

        <div className="p-6 bg-slate-800 rounded-xl border border-slate-700">
          <h3 className="text-lg text-slate-300">Total Deposit</h3>
          <p className="text-3xl font-bold mt-2">৳ 4,52,000</p>
        </div>

        <div className="p-6 bg-slate-800 rounded-xl border border-slate-700">
          <h3 className="text-lg text-slate-300">Total Withdraw</h3>
          <p className="text-3xl font-bold mt-2">৳ 2,10,000</p>
        </div>

      </div>
    </div>
  );
}
