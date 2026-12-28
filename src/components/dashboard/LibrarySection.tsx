'use client';

import { useState } from 'react';
import { useSchoolStore } from '@/store/schoolStore';
import { useAuthStore } from '@/store/authStore';

export default function LibrarySection() {
  const { user } = useAuthStore();
  const { books, students, borrowBook, returnBook, addBook } = useSchoolStore();
  const [showAddBook, setShowAddBook] = useState(false);
  const [showBorrow, setShowBorrow] = useState<string | null>(null);
  const [borrowStudent, setBorrowStudent] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [search, setSearch] = useState('');
  const [filterAvail, setFilterAvail] = useState('All');
  const [filterLevel, setFilterLevel] = useState('All');
  const [toast, setToast] = useState('');
  const [newBook, setNewBook] = useState({
    title: '',
    author: '',
    isbn: '',
    subject: '',
    schoolLevel: 'Both' as 'Junior School' | 'Senior School' | 'Both',
    available: true,
  });

  const canEdit = user?.role === 'admin' || user?.role === 'librarian' || user?.role === 'teacher';

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const today = new Date().toISOString().split('T')[0];
  const filtered = books.filter((b) => {
    const matchSearch = b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase()) ||
      b.subject.toLowerCase().includes(search.toLowerCase());
    const matchAvail = filterAvail === 'All' || (filterAvail === 'Available' ? b.available : !b.available);
    const matchLevel = filterLevel === 'All' || b.schoolLevel === 'Both' || b.schoolLevel === filterLevel;
    return matchSearch && matchAvail && matchLevel;
  });

  const available = books.filter((b) => b.available).length;
  const borrowed = books.filter((b) => !b.available).length;
  const overdue = books.filter((b) => !b.available && b.dueDate && b.dueDate < today).length;

  const handleBorrow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showBorrow || !borrowStudent || !dueDate) return;
    borrowBook(showBorrow, borrowStudent, dueDate);
    showToast(`📚 Book issued to ${borrowStudent}`);
    setShowBorrow(null);
    setBorrowStudent('');
    setDueDate('');
  };

  const handleReturn = (bookId: string, title: string) => {
    returnBook(bookId);
    showToast(`✅ "${title}" returned to library`);
  };

  const handleAddBook = (e: React.FormEvent) => {
    e.preventDefault();
    addBook({ ...newBook, available: true });
    showToast(`✅ "${newBook.title}" added to library`);
    setNewBook({ title: '', author: '', isbn: '', subject: '', schoolLevel: 'Both', available: true });
    setShowAddBook(false);
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-indigo-700 text-white px-6 py-3 rounded-xl shadow-xl">{toast}</div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Books Available', value: available.toLocaleString(), sub: 'In inventory', color: 'text-indigo-700', bg: 'border-indigo-200 bg-indigo-50' },
          { label: 'Borrowed Books', value: borrowed.toLocaleString(), sub: 'Currently out', color: 'text-orange-600', bg: 'border-orange-200 bg-orange-50' },
          { label: 'Overdue Returns', value: overdue.toString(), sub: 'Past due date', color: 'text-red-600', bg: 'border-red-200 bg-red-50' },
        ].map((item) => (
          <div key={item.label} className={`rounded-2xl p-6 border ${item.bg}`}>
            <h3 className="font-bold text-slate-900">{item.label}</h3>
            <p className={`text-5xl font-bold mt-3 ${item.color}`}>{item.value}</p>
            <p className="text-slate-500 mt-2 text-sm">{item.sub}</p>
          </div>
        ))}
      </div>

      {/* Book catalog */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <div className="flex flex-col md:flex-row md:items-center gap-4 mb-5">
          <h2 className="text-2xl font-bold text-slate-900">📚 Book Catalog</h2>
          <div className="md:ml-auto flex flex-wrap gap-3">
            <input
              type="text"
              placeholder="Search title, author, subject..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <select value={filterLevel} onChange={(e) => setFilterLevel(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="All">All Levels</option>
              <option value="Junior School">Junior School (G7–9)</option>
              <option value="Senior School">Senior School (G10–12)</option>
            </select>
            <select value={filterAvail} onChange={(e) => setFilterAvail(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="All">All Books</option>
              <option value="Available">Available</option>
              <option value="Borrowed">Borrowed</option>
            </select>
            {canEdit && (
              <button onClick={() => setShowAddBook(true)} className="bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-800 transition">
                + Add Book
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left p-3 font-semibold text-slate-700">Title</th>
                <th className="text-left p-3 font-semibold text-slate-700">Author</th>
                <th className="text-left p-3 font-semibold text-slate-700">Learning Area</th>
                <th className="text-left p-3 font-semibold text-slate-700">Level</th>
                <th className="text-left p-3 font-semibold text-slate-700">Status</th>
                <th className="text-left p-3 font-semibold text-slate-700">Due Date</th>
                {canEdit && <th className="text-left p-3 font-semibold text-slate-700">Action</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="p-6 text-center text-slate-500">No books found.</td></tr>
              ) : filtered.map((b) => (
                <tr key={b.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="p-3 font-medium text-slate-900">{b.title}</td>
                  <td className="p-3 text-slate-600">{b.author}</td>
                  <td className="p-3 text-slate-600">{b.subject}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                      b.schoolLevel === 'Junior School' ? 'bg-teal-100 text-teal-700' :
                      b.schoolLevel === 'Senior School' ? 'bg-indigo-100 text-indigo-700' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {b.schoolLevel === 'Junior School' ? 'JSS' : b.schoolLevel === 'Senior School' ? 'SSS' : 'JSS & SSS'}
                    </span>
                  </td>
                  <td className="p-3">
                    {b.available ? (
                      <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">Available</span>
                    ) : (
                      <span className="px-2 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-700">
                        {b.borrowedBy}
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-slate-600">
                    {b.dueDate ? (
                      <span className={b.dueDate < today ? 'text-red-600 font-semibold' : ''}>{b.dueDate}</span>
                    ) : '—'}
                  </td>
                  {canEdit && (
                    <td className="p-3">
                      {b.available ? (
                        <button onClick={() => setShowBorrow(b.id)} className="text-xs bg-indigo-100 hover:bg-indigo-200 text-indigo-700 px-3 py-1 rounded-lg font-semibold transition">Issue</button>
                      ) : (
                        <button onClick={() => handleReturn(b.id, b.title)} className="text-xs bg-green-100 hover:bg-green-200 text-green-700 px-3 py-1 rounded-lg font-semibold transition">Return</button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Borrow modal */}
      {showBorrow && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-4">📖 Issue Book</h3>
            <form onSubmit={handleBorrow} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Borrower</label>
                <select required value={borrowStudent} onChange={(e) => setBorrowStudent(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="">Select student...</option>
                  {students.map((s) => <option key={s.id} value={s.name}>{s.name} ({s.grade})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Due Date</label>
                <input required type="date" value={dueDate} min={today} onChange={(e) => setDueDate(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div className="flex gap-3">
                <button type="submit" className="flex-1 bg-indigo-700 text-white py-2 rounded-xl font-bold hover:bg-indigo-800 transition">Issue Book</button>
                <button type="button" onClick={() => setShowBorrow(null)} className="flex-1 bg-slate-100 text-slate-700 py-2 rounded-xl font-bold hover:bg-slate-200 transition">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add book modal */}
      {showAddBook && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold text-slate-900 mb-4">+ Add New Book</h3>
            <form onSubmit={handleAddBook} className="space-y-3">
              <input required placeholder="Book Title *" value={newBook.title} onChange={(e) => setNewBook({ ...newBook, title: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              <input required placeholder="Author *" value={newBook.author} onChange={(e) => setNewBook({ ...newBook, author: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              <input placeholder="ISBN" value={newBook.isbn} onChange={(e) => setNewBook({ ...newBook, isbn: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              <input required placeholder="Learning Area / Subject *" value={newBook.subject} onChange={(e) => setNewBook({ ...newBook, subject: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              <select value={newBook.schoolLevel} onChange={(e) => setNewBook({ ...newBook, schoolLevel: e.target.value as 'Junior School' | 'Senior School' | 'Both' })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="Both">Both JSS & SSS</option>
                <option value="Junior School">Junior School (G7–9)</option>
                <option value="Senior School">Senior School (G10–12)</option>
              </select>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-indigo-700 text-white py-2 rounded-xl font-bold hover:bg-indigo-800 transition">Add Book</button>
                <button type="button" onClick={() => setShowAddBook(false)} className="flex-1 bg-slate-100 text-slate-700 py-2 rounded-xl font-bold hover:bg-slate-200 transition">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
