import React, { useState, useEffect } from 'react';
import { Users, Briefcase, FileText, Activity, ShieldCheck, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import ApiService from '../services/api.service';

const AdminDashboard = () => {
    const [stats, setStats] = useState({ totalUsers: 0, totalJobs: 0, totalApplications: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await ApiService.getAdminStats();
            setStats(response.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching stats", error);
            setLoading(false);
        }
    };

    const statCards = [
        { title: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' },
        { title: 'Active Jobs', value: stats.totalJobs, icon: Briefcase, color: 'text-green-500', bg: 'bg-green-500/10' },
        { title: 'Total Applications', value: stats.totalApplications, icon: FileText, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    ];

    return (
        <div className="section-container">
            <header className="mb-12 flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-extrabold text-white mb-2">Admin Control Center</h1>
                    <p className="text-gray-400 font-medium tracking-wide uppercase text-xs">Monitor and manage the ecosystem</p>
                </div>
                <div className="px-4 py-2 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                    <span className="text-xs font-bold text-green-500 uppercase tracking-widest">System Online</span>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                {statCards.map((stat, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="glass-card p-8 flex items-center gap-6"
                    >
                        <div className={`p-4 rounded-2xl ${stat.bg}`}>
                            <stat.icon className={`w-8 h-8 ${stat.color}`} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400 font-medium mb-1">{stat.title}</p>
                            <h3 className="text-3xl font-bold text-white">{stat.value}</h3>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="glass-card p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <ShieldCheck className="w-6 h-6 text-primary" />
                        <h2 className="text-xl font-bold text-white">Quick Actions</h2>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <button className="p-4 rounded-xl bg-white/5 border border-glass-border hover:bg-white/10 transition-colors text-left">
                            <span className="block text-white font-bold mb-1">Recruiter Approvals</span>
                            <span className="text-xs text-gray-500">View pending company verifications</span>
                        </button>
                        <button className="p-4 rounded-xl bg-white/5 border border-glass-border hover:bg-white/10 transition-colors text-left">
                            <span className="block text-white font-bold mb-1">System Health</span>
                            <span className="text-xs text-gray-500">Monitor server and database logs</span>
                        </button>
                    </div>
                </div>

                <div className="glass-card p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <Activity className="w-6 h-6 text-secondary" />
                        <h2 className="text-xl font-bold text-white">System Security</h2>
                    </div>
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
                        <AlertTriangle className="w-6 h-6 text-yellow-500 shrink-0" />
                        <div>
                            <p className="text-sm font-bold text-white">No active threats detected</p>
                            <p className="text-xs text-gray-400">All services operating within normal parameters</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
