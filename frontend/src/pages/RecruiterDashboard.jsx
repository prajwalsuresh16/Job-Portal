import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, FileText, Briefcase, ArrowUpRight, ArrowDownRight, Loader2, MessageSquare } from 'lucide-react';
import { motion } from 'framer-motion';
import ApiService from '../services/api.service';

const RecruiterDashboard = ({ openChat }) => {
    const [stats, setStats] = useState({ totalJobs: 0, totalApplications: 0, hiredCount: 0 });
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [statsRes, appsRes] = await Promise.all([
                ApiService.getRecruiterStats(),
                ApiService.getRecruiterApplications()
            ]);
            setStats(statsRes.data);
            setApplications(appsRes.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching recruiter data", error);
            setLoading(false);
        }
    };

    const handleViewResume = (resumeUrl) => {
        if (!resumeUrl) {
            alert("No resume uploaded for this applicant.");
            return;
        }
        window.open(ApiService.getResumeUrl(resumeUrl), '_blank');
    };

    const statCards = [
        { title: 'Active Jobs', value: stats.totalJobs, icon: Briefcase, trend: '+12%', up: true },
        { title: 'Total Applicants', value: stats.totalApplications, icon: Users, trend: '+5%', up: true },
        { title: 'Positions Filled', value: stats.hiredCount, icon: FileText, trend: '0%', up: true },
    ];

    return (
        <div className="section-container">
            <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div>
                    <h1 className="text-4xl font-extrabold text-white mb-2">Recruiter Analytics</h1>
                    <p className="text-gray-400 font-medium tracking-wide uppercase text-xs">Track your hiring performance and job engagement</p>
                </div>
                <div>
                    <button className="btn-primary">Post New Job</button>
                </div>
            </header>

            {loading ? (
                <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                        {statCards.map((stat, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="glass-card p-8 group hover:border-primary/30 transition-all"
                            >
                                <div className="flex justify-between items-start mb-6">
                                    <div className="p-3 rounded-xl bg-primary/10">
                                        <stat.icon className="w-6 h-6 text-primary" />
                                    </div>
                                    <div className={`flex items-center gap-1 text-sm font-bold ${stat.up ? 'text-green-500' : 'text-red-500'}`}>
                                        {stat.trend} {stat.up ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                                    </div>
                                </div>
                                <h3 className="text-4xl font-bold text-white mb-1">{stat.value}</h3>
                                <p className="text-sm text-gray-500 font-medium uppercase tracking-wider">{stat.title}</p>
                            </motion.div>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div className="glass-card p-8 min-h-[400px] flex flex-col items-center justify-center text-center">
                            <BarChart3 className="w-16 h-16 text-gray-700 mb-4" />
                            <h3 className="text-xl font-bold text-white">Application Trends</h3>
                            <p className="text-gray-500 max-w-xs">Visualization platform is being initialized. Real-time charts will appear here soon.</p>
                        </div>

                        <div className="glass-card p-8">
                            <div className="flex items-center gap-3 mb-8">
                                <TrendingUp className="w-6 h-6 text-secondary" />
                                <h2 className="text-xl font-bold text-white">Top Performing Jobs</h2>
                            </div>
                            <div className="space-y-6">
                                <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-glass-border">
                                    <div>
                                        <p className="text-white font-bold">Senior Software Engineer</p>
                                        <p className="text-xs text-gray-500">45 Applications • 12% Conversion</p>
                                    </div>
                                    <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center text-green-500 font-bold">
                                        8.5
                                    </div>
                                </div>
                                <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-glass-border opacity-50">
                                    <div>
                                        <p className="text-white font-bold">Product Manager</p>
                                        <p className="text-xs text-gray-500">22 Applications • 8% Conversion</p>
                                    </div>
                                    <div className="w-10 h-10 rounded-full bg-yellow-500/10 flex items-center justify-center text-yellow-500 font-bold">
                                        6.2
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-8 mb-12 mt-8">
                        <h2 className="text-xl font-bold text-white mb-8">Recent Applications</h2>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="text-gray-400 text-sm uppercase tracking-wider border-b border-glass-border">
                                        <th className="pb-4 font-medium">Applicant</th>
                                        <th className="pb-4 font-medium">Job Title</th>
                                        <th className="pb-4 font-medium">Date</th>
                                        <th className="pb-4 font-medium">Status</th>
                                        <th className="pb-4 font-medium">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-glass-border">
                                    {applications.length > 0 ? applications.map((app) => (
                                        <tr key={app.id} className="group">
                                            <td className="py-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">
                                                        {app.candidate.username?.charAt(0).toUpperCase() || 'U'}
                                                    </div>
                                                    <div>
                                                        <p className="text-white font-medium">{app.candidate.username}</p>
                                                        <p className="text-xs text-gray-500">{app.candidate.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-6 text-gray-300">{app.job.title}</td>
                                            <td className="py-6 text-gray-400 text-sm">
                                                {new Date(app.appliedAt).toLocaleDateString()}
                                            </td>
                                            <td className="py-6">
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${app.status === 'ACCEPTED' ? 'bg-green-500/10 text-green-500' :
                                                        app.status === 'REJECTED' ? 'bg-red-500/10 text-red-500' :
                                                            'bg-yellow-500/10 text-yellow-500'
                                                    }`}>
                                                    {app.status}
                                                </span>
                                            </td>
                                            <td className="py-6">
                                                <div className="flex items-center gap-4">
                                                    <button
                                                        onClick={() => handleViewResume(app.resumeUrl)}
                                                        className="text-secondary hover:text-white transition-colors flex items-center gap-2 text-sm font-bold"
                                                    >
                                                        <FileText size={16} /> Resume
                                                    </button>
                                                    <button
                                                        onClick={() => openChat && openChat(app.candidate.id, app.candidate.username)}
                                                        className="text-primary hover:text-white transition-colors flex items-center gap-2 text-sm font-bold"
                                                    >
                                                        <MessageSquare size={16} /> Message
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="5" className="py-12 text-center text-gray-500">
                                                No recent applications found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default RecruiterDashboard;
