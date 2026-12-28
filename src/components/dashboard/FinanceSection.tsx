'use client';

import { useState } from 'react';
import {
  useSchoolStore,
  PaymentMethod,
  FeePayment,
  GradeLevel,
} from '@/store/schoolStore';
import { useAuthStore } from '@/store/authStore';
import { FinanceMethodChart } from '@/components/dashboard/AnalyticsCharts';
import { downloadCSV } from '@/lib/csv';

const PAYMENT_METHODS: PaymentMethod[] = ['M-Pesa', 'Bank Transfer', 'Cash', 'Card'];
const TERMS = ['Term 1 2026', 'Term 2 2026', 'Term 3 2026'];

export default function FinanceSection() {
  const { user } = useAuthStore();
  const {
    students,
    payments,
    feeStructure,
    schoolProfile,
    recordPayment,
    updateFeeStructure,
    billGradeForTerm,
  } = useSchoolStore();

  const [subView, setSubView] = useState<'payments' | 'structure' | 'balances'>('payments');
  const [showPayModal, setShowPayModal] = useState(false);
  const [receipt, setReceipt] = useState<FeePayment | null>(null);
  const [editingGrade, setEditingGrade] = useState<GradeLevel | null>(null);
  const [feeDraft, setFeeDraft] = useState({ tuition: 0, boarding: 0, activityAndCSL: 0 });
  const [search, setSearch] = useState('');
  const [filterMethod, setFilterMethod] = useState('All');
  const [toast, setToast] = useState('');

  const [payForm, setPayForm] = useState({
    studentId: students[0]?.id || '',
    amount: 5000,
    method: 'M-Pesa' as PaymentMethod,
    reference: '',
    term: 'Term 2 2026',
    date: new Date().toISOString().split('T')[0],
  });

  const canEdit = user?.role === 'admin' || user?.role === 'principal' || user?.role === 'accountant';

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalOutstanding = students.reduce((sum, s) => sum + s.feeBalance, 0);
  const mpesaCount = payments.filter((p) => p.method === 'M-Pesa').length;
  const studentsOwing = students.filter((s) => s.feeBalance > 0).length;
  const collectionRate =
    totalCollected + totalOutstanding > 0
      ? Math.round((totalCollected / (totalCollected + totalOutstanding)) * 100)
      : 100;

  const filteredPayments = payments.filter((p) => {
    const matchSearch =
      p.studentName.toLowerCase().includes(search.toLowerCase()) ||
      p.reference.toLowerCase().includes(search.toLowerCase());
    const matchMethod = filterMethod === 'All' || p.method === filterMethod;
    return matchSearch && matchMethod;
  });

  const methodTotals = PAYMENT_METHODS.map((m) => ({
    method: m,
    amount: payments.filter((p) => p.method === m).reduce((s, p) => s + p.amount, 0),
    count: payments.filter((p) => p.method === m).length,
  }));

  const handleExportCSV = () => {
    downloadCSV(
      'fee-payments.csv',
      ['Date', 'Learner', 'Grade', 'Method', 'Reference', 'Term', 'Amount (KES)', 'Recorded By'],
      filteredPayments.map((p) => [p.date, p.studentName, p.grade, p.method, p.reference, p.term, p.amount, p.recordedBy])
    );
    showToast(`⬇️ Exported ${filteredPayments.length} payment(s) to CSV`);
  };

  const openPayForStudent = (studentId: string, balance: number) => {
    setPayForm({
      ...payForm,
      studentId,
      amount: balance > 0 ? balance : 5000,
      reference: '',
    });
    setShowPayModal(true);
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const student = students.find((s) => s.id === payForm.studentId);
    if (!student || payForm.amount <= 0) return;

    const autoRef =
      payForm.method === 'M-Pesa'
        ? `UB${Math.random().toString(36).substring(2, 10).toUpperCase()}`
        : `${payForm.method.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-5)}`;

    const reference = payForm.reference.trim() || autoRef;
    const payload = {
      studentId: student.id,
      studentName: student.name,
      grade: student.grade,
      amount: Number(payForm.amount),
      method: payForm.method,
      reference,
      date: payForm.date,
      term: payForm.term,
      recordedBy: user?.name || 'Bursar',
    };

    recordPayment(payload);
    setReceipt({ ...payload, id: `p${Date.now()}` });
    setShowPayModal(false);
    showToast(`✅ Payment of KES ${Number(payForm.amount).toLocaleString()} recorded for ${student.name}`);
  };

  const startEditFee = (grade: GradeLevel) => {
    const item = feeStructure.find((f) => f.grade === grade);
    if (!item) return;
    setEditingGrade(grade);
    setFeeDraft({
      tuition: item.tuition,
      boarding: item.boarding,
      activityAndCSL: item.activityAndCSL,
    });
  };

  const saveEditFee = () => {
    if (!editingGrade) return;
    updateFeeStructure(editingGrade, feeDraft);
    showToast(`✅ Updated ${editingGrade} termly fee structure`);
    setEditingGrade(null);
  };

  const handleBillGrade = (grade: GradeLevel) => {
    const count = billGradeForTerm(grade);
    showToast(`🧾 Billed ${count} ${grade} learner(s) for the term`);
  };

  const selectedPayStudent = students.find((s) => s.id === payForm.studentId);

  return (
    <div className="space-y-6">
      {toast && (
        <div className="no-print fixed top-6 right-6 z-50 bg-indigo-700 text-white px-6 py-3 rounded-xl shadow-xl">
          {toast}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-green-50 rounded-2xl p-5 border border-green-200">
          <p className="text-sm font-semibold text-green-800">Collected Fees</p>
          <p className="text-3xl font-bold mt-2 text-green-700">KES {totalCollected.toLocaleString()}</p>
          <p className="text-xs text-green-600 mt-1">{collectionRate}% collection rate</p>
        </div>
        <div className="bg-red-50 rounded-2xl p-5 border border-red-200">
          <p className="text-sm font-semibold text-red-800">Outstanding Balances</p>
          <p className="text-3xl font-bold mt-2 text-red-700">KES {totalOutstanding.toLocaleString()}</p>
          <p className="text-xs text-red-600 mt-1">Across {studentsOwing} learner(s)</p>
        </div>
        <div className="bg-blue-50 rounded-2xl p-5 border border-blue-200">
          <p className="text-sm font-semibold text-blue-800">M-Pesa Transactions</p>
          <p className="text-3xl font-bold mt-2 text-blue-700">{mpesaCount}</p>
          <p className="text-xs text-blue-600 mt-1">Paybill: {schoolProfile.paybill}</p>
        </div>
        <div className="bg-indigo-50 rounded-2xl p-5 border border-indigo-200">
          <p className="text-sm font-semibold text-indigo-800">Total Receipts</p>
          <p className="text-3xl font-bold mt-2 text-indigo-700">{payments.length}</p>
          <p className="text-xs text-indigo-600 mt-1">Recorded term payments</p>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Finance, M-Pesa & Fee Structure</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Record payments with live learner balance updates and manage Junior/Senior fee structures.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {([
              { id: 'payments', label: '💳 Payments Log' },
              { id: 'structure', label: '📋 Fee Structure' },
              { id: 'balances', label: '👥 Learner Balances' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSubView(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
                  subView === tab.id ? 'bg-indigo-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
            {canEdit && (
              <button
                onClick={() => setShowPayModal(true)}
                className="bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-green-700 transition"
              >
                + Record Payment
              </button>
            )}
          </div>
        </div>

        {/* Sub-view: Payments */}
        {subView === 'payments' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-center">
              <div className="lg:col-span-2 grid grid-cols-2 gap-3">
                {methodTotals.map((m) => (
                  <div key={m.method} className="bg-slate-50 rounded-xl p-3.5 border border-slate-200">
                    <p className="text-xs font-semibold text-slate-500">{m.method}</p>
                    <p className="text-lg font-bold text-indigo-700 mt-1">KES {m.amount.toLocaleString()}</p>
                    <p className="text-[11px] text-slate-400">{m.count} txn(s)</p>
                  </div>
                ))}
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                <p className="text-xs font-bold text-slate-700 text-center mb-1">Collections by Method</p>
                <FinanceMethodChart data={methodTotals.map(({ method, amount }) => ({ method, amount }))} />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder="Search learner name or M-Pesa ref..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <select
                value={filterMethod}
                onChange={(e) => setFilterMethod(e.target.value)}
                className="px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="All">All Methods</option>
                {PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}
              </select>
              <button
                onClick={handleExportCSV}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-semibold transition"
              >
                ⬇️ Export CSV
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left p-3 font-semibold text-slate-700">Date</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Learner</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Method</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Reference</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Amount</th>
                    <th className="text-left p-3 font-semibold text-slate-700">Receipt</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPayments.length === 0 ? (
                    <tr><td colSpan={6} className="p-6 text-center text-slate-500">No payments found.</td></tr>
                  ) : (
                    filteredPayments.map((p) => (
                      <tr key={p.id} className="border-t border-slate-100 hover:bg-slate-50">
                        <td className="p-3 text-slate-600 text-xs">{p.date}</td>
                        <td className="p-3">
                          <p className="font-medium text-slate-900">{p.studentName}</p>
                          <p className="text-xs text-slate-500">{p.grade}</p>
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            p.method === 'M-Pesa' ? 'bg-green-100 text-green-700' :
                            p.method === 'Bank Transfer' ? 'bg-blue-100 text-blue-700' :
                            'bg-slate-100 text-slate-700'
                          }`}>
                            {p.method}
                          </span>
                        </td>
                        <td className="p-3 font-mono text-xs text-slate-600">{p.reference}</td>
                        <td className="p-3 font-bold text-green-700">KES {p.amount.toLocaleString()}</td>
                        <td className="p-3">
                          <button
                            onClick={() => setReceipt(p)}
                            className="text-xs bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-3 py-1 rounded-lg font-semibold"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Sub-view: Fee Structure by Grade */}
        {subView === 'structure' && (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="text-left p-3 font-semibold text-slate-700">Grade</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Level</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Tuition</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Boarding</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Activity & CSL</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Total / Term</th>
                  {canEdit && <th className="text-left p-3 font-semibold text-slate-700">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {feeStructure.map((item) => {
                  const isEditing = editingGrade === item.grade;
                  const total = item.tuition + item.boarding + item.activityAndCSL;
                  return (
                    <tr key={item.grade} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="p-3 font-bold text-slate-900">{item.grade}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          item.level === 'Junior School' ? 'bg-teal-100 text-teal-700' : 'bg-indigo-100 text-indigo-700'
                        }`}>
                          {item.level === 'Junior School' ? 'JSS' : 'SSS'}
                        </span>
                      </td>
                      <td className="p-3">
                        {isEditing ? (
                          <input type="number" value={feeDraft.tuition} onChange={(e) => setFeeDraft({ ...feeDraft, tuition: Number(e.target.value) })} className="w-24 px-2 py-1 border rounded text-xs" />
                        ) : (
                          `KES ${item.tuition.toLocaleString()}`
                        )}
                      </td>
                      <td className="p-3">
                        {isEditing ? (
                          <input type="number" value={feeDraft.boarding} onChange={(e) => setFeeDraft({ ...feeDraft, boarding: Number(e.target.value) })} className="w-24 px-2 py-1 border rounded text-xs" />
                        ) : (
                          `KES ${item.boarding.toLocaleString()}`
                        )}
                      </td>
                      <td className="p-3">
                        {isEditing ? (
                          <input type="number" value={feeDraft.activityAndCSL} onChange={(e) => setFeeDraft({ ...feeDraft, activityAndCSL: Number(e.target.value) })} className="w-24 px-2 py-1 border rounded text-xs" />
                        ) : (
                          `KES ${item.activityAndCSL.toLocaleString()}`
                        )}
                      </td>
                      <td className="p-3 font-bold text-indigo-700">KES {total.toLocaleString()}</td>
                      {canEdit && (
                        <td className="p-3">
                          {isEditing ? (
                            <div className="flex gap-2">
                              <button onClick={saveEditFee} className="text-xs bg-green-600 text-white px-2.5 py-1 rounded font-semibold">Save</button>
                              <button onClick={() => setEditingGrade(null)} className="text-xs bg-slate-200 text-slate-700 px-2.5 py-1 rounded font-semibold">Cancel</button>
                            </div>
                          ) : (
                            <div className="flex gap-2">
                              <button onClick={() => startEditFee(item.grade)} className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded font-semibold">Edit</button>
                              <button onClick={() => handleBillGrade(item.grade)} className="text-xs bg-amber-100 hover:bg-amber-200 text-amber-800 px-2.5 py-1 rounded font-semibold">Bill Grade</button>
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Sub-view: Learner Balances */}
        {subView === 'balances' && (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="text-left p-3 font-semibold text-slate-700">Learner</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Grade</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Total Paid</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Balance</th>
                  <th className="text-left p-3 font-semibold text-slate-700">Status</th>
                  {canEdit && <th className="text-left p-3 font-semibold text-slate-700">Action</th>}
                </tr>
              </thead>
              <tbody>
                {students.map((s) => {
                  const paid = payments
                    .filter((p) => p.studentId === s.id)
                    .reduce((sum, p) => sum + p.amount, 0);
                  return (
                    <tr key={s.id} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="p-3 font-medium text-slate-900">{s.name}</td>
                      <td className="p-3 text-slate-600">{s.grade}</td>
                      <td className="p-3 text-green-700 font-semibold">KES {paid.toLocaleString()}</td>
                      <td className="p-3 font-bold text-slate-900">
                        {s.feeBalance === 0 ? <span className="text-green-600">Cleared ✓</span> : `KES ${s.feeBalance.toLocaleString()}`}
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          s.feeBalance === 0 ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {s.feeBalance === 0 ? 'Paid' : 'Balance Due'}
                        </span>
                      </td>
                      {canEdit && (
                        <td className="p-3">
                          <button
                            onClick={() => openPayForStudent(s.id, s.feeBalance)}
                            className="text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg font-semibold"
                          >
                            Record Pay
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Record Payment Modal */}
      {showPayModal && (
        <div className="no-print fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-slate-900 mb-4">💳 Record Fee Payment</h3>
            <form onSubmit={handleRecordPayment} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Learner *</label>
                <select
                  required
                  value={payForm.studentId}
                  onChange={(e) => {
                    const st = students.find((s) => s.id === e.target.value);
                    setPayForm({
                      ...payForm,
                      studentId: e.target.value,
                      amount: st && st.feeBalance > 0 ? st.feeBalance : 5000,
                    });
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.grade}) — Bal: KES {s.feeBalance.toLocaleString()}
                    </option>
                  ))}
                </select>
                {selectedPayStudent && (
                  <p className="text-xs text-slate-500 mt-1">
                    Current balance: <span className="font-bold text-indigo-700">KES {selectedPayStudent.feeBalance.toLocaleString()}</span>
                  </p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Amount (KES) *</label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={payForm.amount}
                    onChange={(e) => setPayForm({ ...payForm, amount: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Method</label>
                  <select
                    value={payForm.method}
                    onChange={(e) => setPayForm({ ...payForm, method: e.target.value as PaymentMethod })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    {PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  {payForm.method === 'M-Pesa' ? 'M-Pesa Code (optional auto-fill)' : 'Receipt / Reference'}
                </label>
                <input
                  value={payForm.reference}
                  onChange={(e) => setPayForm({ ...payForm, reference: e.target.value })}
                  placeholder={payForm.method === 'M-Pesa' ? 'e.g. UB7K9L2M1P' : 'Reference number'}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Term</label>
                  <select
                    value={payForm.term}
                    onChange={(e) => setPayForm({ ...payForm, term: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    {TERMS.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={payForm.date}
                    onChange={(e) => setPayForm({ ...payForm, date: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-green-600 text-white py-2.5 rounded-xl font-bold hover:bg-green-700 transition">
                  Confirm Payment
                </button>
                <button type="button" onClick={() => setShowPayModal(false)} className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl font-bold hover:bg-slate-200 transition">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Receipt Modal */}
      {receipt && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="print-area bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md border border-slate-200">
            <div className="text-center border-b border-slate-200 pb-4 mb-4">
              <p className="text-2xl font-bold text-indigo-700">{schoolProfile.name}</p>
              <p className="text-xs text-slate-500">Official Fee Payment Receipt • Paybill {schoolProfile.paybill}</p>
            </div>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Receipt Ref</span><span className="font-mono font-bold text-slate-900">{receipt.reference}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Learner</span><span className="font-semibold text-slate-900">{receipt.studentName}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Grade</span><span className="text-slate-900">{receipt.grade}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Term</span><span className="text-slate-900">{receipt.term}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Method</span><span className="text-slate-900">{receipt.method}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Date</span><span className="text-slate-900">{receipt.date}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Recorded By</span><span className="text-slate-900">{receipt.recordedBy}</span></div>
              <div className="flex justify-between pt-3 border-t border-slate-200 text-base">
                <span className="font-bold text-slate-900">Amount Paid</span>
                <span className="font-bold text-green-700">KES {receipt.amount.toLocaleString()}</span>
              </div>
            </div>
            <div className="no-print flex gap-3 mt-6">
              <button onClick={() => window.print()} className="flex-1 bg-indigo-700 text-white py-2.5 rounded-xl font-bold hover:bg-indigo-800 transition">
                🖨️ Print Receipt
              </button>
              <button onClick={() => setReceipt(null)} className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl font-bold hover:bg-slate-200 transition">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}