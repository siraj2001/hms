import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';

interface Bed {
  id: number;
  room_id: number;
  bed_number: string;
  is_occupied: boolean;
}

export function Beds() {
  const { token } = useAuth();
  const [beds, setBeds] = useState<Bed[]>([]);

  useEffect(() => {
    const fetchBeds = async () => {
      try {
        const response = await fetch('http://localhost:8000/beds', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setBeds(data);
        }
      } catch (error) {
        console.error('Failed to fetch beds', error);
      }
    };
    fetchBeds();
  }, [token]);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Bed Management</h2>
        <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Add Bed</button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {beds.map(bed => (
          <div 
            key={bed.id} 
            className={`border rounded-lg p-4 flex flex-col items-center justify-center h-32 transition 
              ${bed.is_occupied ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200 hover:shadow-md cursor-pointer'}`}
          >
            <span className="text-3xl mb-2">🛏️</span>
            <span className="font-bold text-gray-700">{bed.bed_number}</span>
            <span className={`text-xs font-semibold ${bed.is_occupied ? 'text-red-600' : 'text-green-600'}`}>
              {bed.is_occupied ? 'Occupied' : 'Available'}
            </span>
          </div>
        ))}
        {beds.length === 0 && (
          <p className="col-span-full text-center text-gray-500 py-4">No beds configured.</p>
        )}
      </div>
    </div>
  );
}
