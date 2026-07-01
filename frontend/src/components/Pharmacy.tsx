import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';

interface Medicine {
  id: number;
  name: string;
  category: string;
  stock_quantity: number;
  unit_price: number;
  expiry_date: string;
}

export function Pharmacy() {
  const { token } = useAuth();
  const [medicines, setMedicines] = useState<Medicine[]>([]);

  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        const response = await fetch('http://localhost:8000/medicines', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setMedicines(data);
        }
      } catch (error) {
        console.error('Failed to fetch medicines', error);
      }
    };
    fetchMedicines();
  }, [token]);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Pharmacy Inventory</h2>
        <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Add Medicine</button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white">
          <thead className="bg-gray-100">
            <tr>
              <th className="py-2 px-4 text-left">ID</th>
              <th className="py-2 px-4 text-left">Name</th>
              <th className="py-2 px-4 text-left">Category</th>
              <th className="py-2 px-4 text-left">Stock</th>
              <th className="py-2 px-4 text-left">Unit Price</th>
              <th className="py-2 px-4 text-left">Expiry Date</th>
            </tr>
          </thead>
          <tbody>
            {medicines.map(med => (
              <tr key={med.id} className="border-b hover:bg-gray-50">
                <td className="py-2 px-4">{med.id}</td>
                <td className="py-2 px-4 font-semibold text-blue-800">{med.name}</td>
                <td className="py-2 px-4">{med.category}</td>
                <td className="py-2 px-4">
                  <span className={`font-bold ${med.stock_quantity < 10 ? 'text-red-600' : 'text-green-600'}`}>
                    {med.stock_quantity}
                  </span>
                </td>
                <td className="py-2 px-4">${med.unit_price}</td>
                <td className="py-2 px-4">{new Date(med.expiry_date).toLocaleDateString()}</td>
              </tr>
            ))}
            {medicines.length === 0 && (
              <tr>
                <td colSpan={6} className="py-4 text-center text-gray-500">No medicines found in inventory.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
