import React, { useEffect, useState } from 'react';
import { useAdminStore } from '../store/adminStore';
import AdminLayout from '../components/AdminLayout';
import { Users, ShieldAlert, Ban, ShieldCheck, Search } from 'lucide-react';

export default function UserDirectory() {
  const { users, fetchUsers, toggleUserStatus } = useAdminStore();
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleBan = async (id, username, isBanned) => {
    const action = isBanned ? 'unban' : 'ban';
    if (window.confirm(`Are you sure you want to ${action} student "${username}"?`)) {
      await toggleUserStatus(id);
    }
  };

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        
        {/* Page header */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-light-text dark:text-dark-text tracking-tight flex items-center gap-2">
              <Users className="text-light-primary dark:text-dark-accent" /> Student Platform Directory
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Monitor student accounts, review points profiles, and trigger ban restrictions on platform users.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search size={16} className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search user by name/email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-white dark:bg-dark-cardDark border border-gray-250 dark:border-dark-accent/20 rounded-xl text-light-text dark:text-dark-text outline-none focus:border-light-primary dark:focus:border-dark-accent"
            />
          </div>
        </div>

        {/* Directory table */}
        <div className="bg-white dark:bg-dark-cardDark border border-gray-250 dark:border-dark-accent/20 rounded-2xl overflow-hidden shadow">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-150 dark:divide-dark-accent/10">
              <thead className="bg-gray-50 dark:bg-dark-cardMedium/20">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider w-16">ID</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">User Profile</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Solved Count</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Total Score</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider w-28">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider w-28">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-dark-accent/10">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-gray-500 font-medium">
                      No student records found matching search filters.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map(u => {
                    const isBanned = u.status === 'Banned';
                    return (
                      <tr key={u.id} className="hover:bg-gray-50/50 dark:hover:bg-dark-cardMedium/10 transition-colors">
                        <td className="px-6 py-4 font-bold text-gray-450">{u.id}</td>
                        <td className="px-6 py-4 flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-light-primary/10 dark:bg-dark-accent/20 text-light-primary dark:text-dark-accent flex items-center justify-center font-bold text-xs uppercase">
                            {u.username.substring(0, 2)}
                          </div>
                          <div>
                            <span className="font-bold text-light-text dark:text-dark-text text-sm block leading-snug">{u.username}</span>
                            <span className="text-[10px] text-gray-400 font-semibold">{u.email}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400">
                          🎯 {u.solved?.length || 0} Questions
                        </td>
                        <td className="px-6 py-4 text-xs font-bold text-light-primary dark:text-dark-accent">
                          🏆 {u.points || 0} pts
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border flex items-center gap-1.5 w-fit ${
                            isBanned
                              ? 'text-red-500 border-red-200 bg-red-500/10'
                              : 'text-green-500 border-green-200 bg-green-500/10'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${isBanned ? 'bg-red-500' : 'bg-green-500'}`}></span>
                            {u.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {isBanned ? (
                            <button
                              onClick={() => handleToggleBan(u.id, u.username, isBanned)}
                              className="px-3 py-1 bg-green-500 hover:bg-green-600 text-white dark:text-dark-bg font-bold text-[10px] uppercase tracking-wider rounded-lg flex items-center gap-1 transition-all"
                            >
                              <ShieldCheck size={12} /> Lift Ban
                            </button>
                          ) : (
                            <button
                              onClick={() => handleToggleBan(u.id, u.username, isBanned)}
                              className="px-3 py-1 border border-red-200 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-500 font-bold text-[10px] uppercase tracking-wider rounded-lg flex items-center gap-1 transition-all"
                            >
                              <Ban size={12} /> Ban Student
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </AdminLayout>
  );
}
