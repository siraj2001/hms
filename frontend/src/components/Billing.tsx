import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';

interface BillingRecord {
  id: number;
  patient_id: number;
  admission_id: number | null;
  total_amount: number;
  status: string;
  invoice_date: string;
}

export function Billing() {
  const { token } = useAuth();
  const [bills, setBills] = useState<BillingRecord[]>([]);

  useEffect(() => {
    const fetchBills = async () => {
      try {
        const response = await fetch('http://localhost:8000/billing', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setBills(data);
        }
      } catch (error) {
        console.error('Failed to fetch billing records', error);
      }
    };
    fetchBills();
  }, [token]);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Billing System</h2>
        <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Create Invoice</button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white">
          <thead className="bg-gray-100">
            <tr>
              <th className="py-2 px-4 text-left">Invoice ID</th>
              <th className="py-2 px-4 text-left">Patient ID</th>
              <th className="py-2 px-4 text-left">Date</th>
              <th className="py-2 px-4 text-left">Amount ($)</th>
              <th className="py-2 px-4 text-left">Status</th>
              <th className="py-2 px-4 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {bills.map(bill => (
              <tr key={bill.id} className="border-b hover:bg-gray-50">
                <td className="py-2 px-4">INV-{bill.id.toString().padStart(4, '0')}</td>
                <td className="py-2 px-4">{bill.patient_id}</td>
                <td className="py-2 px-4">{new Date(bill.invoice_date).toLocaleDateString()}</td>
                <td className="py-2 px-4 font-mono font-semibold">${bill.total_amount}</td>
                <td className="py-2 px-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold
                    ${bill.status === 'Paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}
                  `}>
                    {bill.status}
                  </span>
                </td>
                <td className="py-2 px-4">
                  <button className="text-blue-600 hover:underline">View PDF</button>
                </td>
              </tr>
            ))}
            {bills.length === 0 && (
              <tr>
                <td colSpan={6} className="py-4 text-center text-gray-500">No billing records found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
