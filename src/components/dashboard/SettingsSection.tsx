'use client';

export default function SettingsSection() {
  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <h2 className="text-3xl font-bold text-slate-900 mb-6">⚙️ System Settings</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border border-slate-200 rounded-2xl p-6">
          <h3 className="font-bold text-lg text-slate-900 mb-4">🔒 Security</h3>
          <ul className="space-y-3 text-slate-600">
            <li className="flex items-center gap-2">✅ <span>Two-factor authentication</span></li>
            <li className="flex items-center gap-2">✅ <span>Role-based access control</span></li>
            <li className="flex items-center gap-2">✅ <span>Database backup automation</span></li>
            <li className="flex items-center gap-2">✅ <span>Audit logs & monitoring</span></li>
            <li className="flex items-center gap-2">✅ <span>SSL/TLS encryption</span></li>
          </ul>
        </div>

        <div className="border border-slate-200 rounded-2xl p-6">
          <h3 className="font-bold text-lg text-slate-900 mb-4">🔗 Integrations</h3>
          <ul className="space-y-3 text-slate-600">
            <li className="flex items-center gap-2">✅ <span>M-Pesa Daraja API</span></li>
            <li className="flex items-center gap-2">✅ <span>SMS Gateway (Africa's Talking)</span></li>
            <li className="flex items-center gap-2">✅ <span>NEMIS Integration</span></li>
            <li className="flex items-center gap-2">✅ <span>KCSE Analytics Engine</span></li>
            <li className="flex items-center gap-2">✅ <span>Cloud Storage (AWS S3)</span></li>
          </ul>
        </div>
      </div>

      {/* System Status */}
      <div className="mt-8 bg-gradient-to-r from-green-50 to-blue-50 rounded-2xl p-6 border border-green-200">
        <h3 className="font-bold text-lg text-slate-900 mb-4">📊 System Status</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[{ label: 'API Status', status: 'Operational ✅' }, { label: 'Database', status: 'Connected ✅' }, { label: 'Backup', status: 'Current ✅' }, { label: 'SSL Certificate', status: 'Valid ✅' }].map((item, idx) => (
            <div key={idx} className="bg-white rounded-lg p-4 border border-green-200">
              <p className="text-sm font-semibold text-slate-600">{item.label}</p>
              <p className="text-lg font-bold text-green-600 mt-2">{item.status}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}