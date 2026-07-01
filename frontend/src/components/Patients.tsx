import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';

interface Patient {
  id: number;
  first_name: string;
  last_name: string;
  contact_number: string;
  blood_group: string;
}

export function Patients() {
  const { token } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const response = await fetch('http://localhost:8000/patients', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setPatients(data);
        }
      } catch (error) {
        console.error('Failed to fetch patients', error);
      }
    };
    fetchPatients();
  }, [token]);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Patients</h2>
        <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Add Patient</button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white">
          <thead className="bg-gray-100">
            <tr>
              <th className="py-2 px-4 text-left">ID</th>
              <th className="py-2 px-4 text-left">Name</th>
              <th className="py-2 px-4 text-left">Contact</th>
              <th className="py-2 px-4 text-left">Blood Group</th>
              <th className="py-2 px-4 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {patients.map(patient => (
              <tr key={patient.id} className="border-b hover:bg-gray-50">
                <td className="py-2 px-4">{patient.id}</td>
                <td className="py-2 px-4">{patient.first_name} {patient.last_name}</td>
                <td className="py-2 px-4">{patient.contact_number}</td>
                <td className="py-2 px-4">{patient.blood_group}</td>
                <td className="py-2 px-4">
                  <button className="text-blue-600 hover:underline mr-2">View</button>
                  <button className="text-green-600 hover:underline">Edit</button>
                </td>
              </tr>
            ))}
            {patients.length === 0 && (
              <tr>
                <td colSpan={5} className="py-4 text-center text-gray-500">No patients found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
