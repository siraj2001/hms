import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';

interface Doctor {
  id: number;
  first_name: string;
  last_name: string;
  specialization: string;
  consultation_fee: number;
}

export function Doctors() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState<Doctor[]>([]);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await fetch('http://localhost:8000/doctors', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setDoctors(data);
        }
      } catch (error) {
        console.error('Failed to fetch doctors', error);
      }
    };
    fetchDoctors();
  }, [token]);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Doctor Directory</h2>
        <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Add Doctor</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {doctors.map(doctor => (
          <div key={doctor.id} className="border rounded-lg p-4 shadow-sm hover:shadow-md transition">
            <h3 className="text-xl font-semibold">Dr. {doctor.first_name} {doctor.last_name}</h3>
            <p className="text-gray-600">{doctor.specialization}</p>
            <p className="text-sm mt-2 text-gray-500">Fee: ${doctor.consultation_fee}</p>
            <div className="mt-4 flex space-x-2">
              <button className="text-sm bg-gray-100 px-3 py-1 rounded hover:bg-gray-200">View Profile</button>
            </div>
          </div>
        ))}
        {doctors.length === 0 && (
          <p className="col-span-3 text-center text-gray-500 py-4">No doctors found.</p>
        )}
      </div>
    </div>
  );
}
