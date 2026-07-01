import React, { useState } from 'react';
import { AuthProvider, useAuth } from './AuthContext';
import { Patients } from './components/Patients';
import { Doctors } from './components/Doctors';
import { Appointments } from './components/Appointments';
import { Beds } from './components/Beds';
import { Billing } from './components/Billing';
import { Pharmacy } from './components/Pharmacy';
import { Laboratory } from './components/Laboratory';
import { Overview } from './components/Overview';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new URLSearchParams();
    formData.append('username', email);
    formData.append('password', password);

    try {
      const response = await fetch('http://localhost:8000/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Invalid credentials');
      }

      const data = await response.json();
      login(data.access_token);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-gray-100">
      <div className="w-full max-w-md bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-bold text-center text-blue-600 mb-6">HMS Login</h2>
        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Email</label>
            <input 
              type="email" 
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">Password</label>
            <input 
              type="password" 
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700">
            Sign In
          </button>
        </form>
        <button 
          onClick={() => login('dummy-token')}
          className="w-full bg-gray-500 text-white font-bold py-2 px-4 rounded-lg mt-4 hover:bg-gray-600"
        >
          Preview Dashboard (Bypass Login)
        </button>
      </div>
    </div>
  );
}

function Dashboard() {
  const { logout } = useAuth();
  const [activeTab, setActiveTab] = useState('Overview');
  
  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-blue-900 text-white flex flex-col">
        <div className="p-4 text-2xl font-bold border-b border-blue-800">
          HMS Admin
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {['Overview', 'Patients', 'Doctors', 'Appointments', 'Beds', 'Billing', 'Pharmacy', 'Laboratory'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`w-full text-left px-4 py-2 rounded ${activeTab === tab ? 'bg-blue-800' : 'hover:bg-blue-800'}`}
            >
              {tab}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-blue-800">
          <button onClick={logout} className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded">
            Logout
          </button>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="flex-1 p-8 overflow-y-auto">
        {activeTab === 'Overview' && <Overview />}
        {activeTab === 'Patients' && <Patients />}
        {activeTab === 'Doctors' && <Doctors />}
        {activeTab === 'Appointments' && <Appointments />}
        {activeTab === 'Beds' && <Beds />}
        {activeTab === 'Billing' && <Billing />}
        {activeTab === 'Pharmacy' && <Pharmacy />}
        {activeTab === 'Laboratory' && <Laboratory />}
      </div>
    </div>
  );
}

function AppContent() {
  const { token } = useAuth();
  return token ? <Dashboard /> : <Login />;
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
