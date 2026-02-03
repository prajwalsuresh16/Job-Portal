import React, { useState, useEffect } from 'react';
import { User, Shield, UserX, UserCheck, Loader2, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import ApiService from '../services/api.service';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await ApiService.getAdminUsers();
            setUsers(response.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching users", error);
            setLoading(false);
        }
    };

    const toggleUserStatus = async (id, currentStatus) => {
        try {
            await ApiService.updateUserStatus(id, !currentStatus);
            setUsers(users.map(u => u.id === id ? { ...u, enabled: !currentStatus } : u));
        } catch (error) {
            console.error("Error toggling user status", error);
        }
    };

    const filteredUsers = users.filter(u =>
        u.email.toLowerCase().includes(filter.toLowerCase()) ||
        u.username.toLowerCase().includes(filter.toLowerCase())
    );

    return (
        <div className="section-container">
            <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div>
                    <h1 className="text-4xl font-extrabold text-white mb-2">User Management</h1>
                    <p className="text-gray-400 font-medium tracking-wide uppercase text-xs">Total registered users: {users.length}</p>
                </div>
                <div className="relative w-full md:w-80 shadow-2xl shadow-black/20">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                    <input
                        type="text"
                        className="input-field pl-12 py-3"
                        placeholder="Search email or username..."
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                    />
                </div>
            </header>

            {loading ? (
                <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
            ) : (
                <div className="glass-card overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-white/5 border-b border-glass-border">
                            <tr>
                                <th className="p-4 text-xs font-bold text-gray-400 uppercase">User</th>
                                <th className="p-4 text-xs font-bold text-gray-400 uppercase">Roles</th>
                                <th className="p-4 text-xs font-bold text-gray-400 uppercase">Status</th>
                                <th className="p-4 text-xs font-bold text-gray-400 uppercase text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.map((user) => (
                                <tr key={user.id} className="border-b border-glass-border hover:bg-white/5 transition-colors">
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                                                <User className="w-4 h-4 text-primary" />
                                            </div>
                                            <div>
                                                <p className="block text-white font-medium">{user.username}</p>
                                                <p className="text-xs text-gray-500">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex gap-2">
                                            {user.roles.map(r => (
                                                <span key={r.id} className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/10 text-gray-300 uppercase">
                                                    {r.name.replace('ROLE_', '')}
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${user.enabled ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                                            {user.enabled ? 'Active' : 'Blocked'}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right">
                                        <button
                                            onClick={() => toggleUserStatus(user.id, user.enabled)}
                                            className={`p-2 rounded-lg transition-colors ${user.enabled ? 'text-red-500 hover:bg-red-500/10' : 'text-green-500 hover:bg-green-500/10'}`}
                                            title={user.enabled ? 'Block User' : 'Unblock User'}
                                        >
                                            {user.enabled ? <UserX className="w-5 h-5" /> : <UserCheck className="w-5 h-5" />}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default AdminUsers;
