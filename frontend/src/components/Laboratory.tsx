import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';

interface LabTest {
  id: number;
  patient_id: number;
  doctor_id: number;
  test_name: string;
  test_date: string;
  result: string | null;
  status: string;
}

export function Laboratory() {
  const { token } = useAuth();
  const [labTests, setLabTests] = useState<LabTest[]>([]);

  useEffect(() => {
    const fetchLabTests = async () => {
      try {
        const response = await fetch('http://localhost:8000/labtests', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setLabTests(data);
        }
      } catch (error) {
        console.error('Failed to fetch lab tests', error);
      }
    };
    fetchLabTests();
  }, [token]);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Laboratory Tests</h2>
        <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">New Test Order</button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white">
          <thead className="bg-gray-100">
            <tr>
              <th className="py-2 px-4 text-left">Test ID</th>
              <th className="py-2 px-4 text-left">Patient ID</th>
              <th className="py-2 px-4 text-left">Test Name</th>
              <th className="py-2 px-4 text-left">Date</th>
              <th className="py-2 px-4 text-left">Status</th>
              <th className="py-2 px-4 text-left">Result</th>
            </tr>
          </thead>
          <tbody>
            {labTests.map(test => (
              <tr key={test.id} className="border-b hover:bg-gray-50">
                <td className="py-2 px-4">LAB-{test.id}</td>
                <td className="py-2 px-4">{test.patient_id}</td>
                <td className="py-2 px-4 font-medium">{test.test_name}</td>
                <td className="py-2 px-4">{new Date(test.test_date).toLocaleDateString()}</td>
                <td className="py-2 px-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold
                    ${test.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}
                  `}>
                    {test.status}
                  </span>
                </td>
                <td className="py-2 px-4 text-sm text-gray-600">
                  {test.result ? test.result : <button className="text-blue-500 hover:underline">Upload Result</button>}
                </td>
              </tr>
            ))}
            {labTests.length === 0 && (
              <tr>
                <td colSpan={6} className="py-4 text-center text-gray-500">No lab tests found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
