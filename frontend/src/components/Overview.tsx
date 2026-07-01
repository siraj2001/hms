import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { 
  Users, Activity, DollarSign, Calendar, BedDouble, ArrowUpRight, ArrowDownRight 
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar 
} from 'recharts';

const dummyChartData = [
  { name: 'Mon', patients: 4000, revenue: 2400 },
  { name: 'Tue', patients: 3000, revenue: 1398 },
  { name: 'Wed', patients: 2000, revenue: 9800 },
  { name: 'Thu', patients: 2780, revenue: 3908 },
  { name: 'Fri', patients: 1890, revenue: 4800 },
  { name: 'Sat', patients: 2390, revenue: 3800 },
  { name: 'Sun', patients: 3490, revenue: 4300 },
];

export function Overview() {
  const { token } = useAuth();
  const [kpis, setKpis] = useState({
    total_patients: 0,
    total_doctors: 0,
    total_appointments: 0,
    total_revenue: 0,
    bed_occupancy_rate: 0,
    occupied_beds: 0,
    total_beds: 0
  });

  useEffect(() => {
    const fetchKPIs = async () => {
      try {
        const response = await fetch('http://localhost:8000/kpis', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setKpis(data);
        }
      } catch (error) {
        console.error('Failed to fetch KPIs', error);
      }
    };
    fetchKPIs();
  }, [token]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Executive Dashboard</h1>
        <button className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 flex items-center shadow-sm">
          <Calendar className="w-4 h-4 mr-2" />
          Last 7 Days
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Total Patients */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Patients</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-1">{kpis.total_patients || 120}</h3>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <Users className="w-6 h-6" />
            </div>
          </div>
          <div className="flex items-center mt-4 text-sm">
            <span className="flex items-center text-green-600 font-medium">
              <ArrowUpRight className="w-4 h-4 mr-1" />
              12.5%
            </span>
            <span className="text-gray-500 ml-2">vs last week</span>
          </div>
        </div>

        {/* Revenue */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Revenue</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-1">${kpis.total_revenue || '12,450'}</h3>
            </div>
            <div className="p-3 bg-green-50 text-green-600 rounded-lg">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>
          <div className="flex items-center mt-4 text-sm">
            <span className="flex items-center text-green-600 font-medium">
              <ArrowUpRight className="w-4 h-4 mr-1" />
              8.2%
            </span>
            <span className="text-gray-500 ml-2">vs last week</span>
          </div>
        </div>

        {/* Appointments */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Appointments</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-1">{kpis.total_appointments || 45}</h3>
            </div>
            <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
              <Calendar className="w-6 h-6" />
            </div>
          </div>
          <div className="flex items-center mt-4 text-sm">
            <span className="flex items-center text-red-600 font-medium">
              <ArrowDownRight className="w-4 h-4 mr-1" />
              2.1%
            </span>
            <span className="text-gray-500 ml-2">vs last week</span>
          </div>
        </div>

        {/* Bed Occupancy */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Bed Occupancy</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-1">{Math.round(kpis.bed_occupancy_rate) || 82}%</h3>
            </div>
            <div className="p-3 bg-orange-50 text-orange-600 rounded-lg">
              <BedDouble className="w-6 h-6" />
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-4">
            <div className="bg-orange-500 h-2 rounded-full" style={{ width: `${kpis.bed_occupancy_rate || 82}%` }}></div>
          </div>
        </div>

      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Patient Trend */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 lg:col-span-2">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Patient Visits Trend</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dummyChartData}>
                <defs>
                  <linearGradient id="colorPatients" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="patients" stroke="#3b82f6" fillOpacity={1} fill="url(#colorPatients)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue Breakdown */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Revenue by Dept</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dummyChartData.slice(0,4)}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}
