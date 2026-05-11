'use client';

export default function FinanceSection() {
  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-slate-900">Finance & Fees</h2>
        <button className="bg-green-600 text-white px-5 py-3 rounded-lg font-semibold hover:bg-green-700">
          💳 Record Payment
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-green-50 rounded-2xl p-6 border border-green-200">
          <h3 className="font-bold text-lg text-slate-900">Collected Fees</h3>
          <p className="text-4xl font-bold mt-4 text-green-700">KES 12.4M</p>
          <p className="text-green-600 text-sm mt-2">↑ 12% from last term</p>
        </div>

        <div className="bg-red-50 rounded-2xl p-6 border border-red-200">
          <h3 className="font-bold text-lg text-slate-900">Outstanding Balances</h3>
          <p className="text-4xl font-bold mt-4 text-red-700">KES 3.1M</p>
          <p className="text-red-600 text-sm mt-2">From 240 students</p>
        </div>

        <div className="bg-blue-50 rounded-2xl p-6 border border-blue-200">
          <h3 className="font-bold text-lg text-slate-900">M-Pesa Transactions</h3>
          <p className="text-4xl font-bold mt-4 text-blue-700">1,482</p>
          <p className="text-blue-600 text-sm mt-2">This term</p>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[{ method: 'M-Pesa', amount: 'KES 8.2M' }, { method: 'Bank Transfer', amount: 'KES 2.8M' }, { method: 'Cash', amount: 'KES 1.2M' }, { method: 'Card', amount: 'KES 0.2M' }].map((payment, idx) => (
          <div key={idx} className="bg-slate-50 rounded-lg p-4 border border-slate-200">
            <p className="font-semibold text-slate-900">{payment.method}</p>
            <p className="text-xl font-bold text-indigo-700 mt-2">{payment.amount}</p>
          </div>
        ))}
      </div>
    </div>
  );
}