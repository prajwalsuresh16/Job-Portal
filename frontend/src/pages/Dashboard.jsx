import React, { useState, useEffect } from 'react';
import ApiService from '../services/api.service';
import { Loader2, Briefcase, Calendar, Clock, CheckCircle, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Dashboard = () => {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedApp, setSelectedApp] = useState(null);
    const [interviewSlot, setInterviewSlot] = useState('');
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));

    useEffect(() => {
        fetchApplications();
    }, []);

    const fetchApplications = async () => {
        try {
            const response = await ApiService.getMyApplications();
            setApplications(response.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching applications", error);
            setLoading(false);
        }
    };

    const handleScheduleInterview = async (e) => {
        e.preventDefault();
        try {
            await ApiService.selectInterviewSlot(selectedApp.id, interviewSlot);
            alert("Interview scheduled successfully!");
            setSelectedApp(null);
            fetchApplications();
        } catch (error) {
            console.error("Error scheduling interview", error);
            alert("Failed to schedule interview");
        }
    };

    return (
        <div className="section-container">
            <header className="mb-12">
                <h1 className="text-4xl font-extrabold text-white mb-2">Welcome back, {user?.username || 'Job Seeker'}</h1>
                <p className="text-gray-400 font-medium tracking-wide">Manage your applications and upcoming interviews</p>
            </header>

            {loading ? (
                <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
            ) : (
                <div className="space-y-8">
                    <section>
                        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                            <Briefcase className="text-primary" /> My Applications
                        </h2>

                        <div className="glass-card p-6">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="text-gray-400 text-sm uppercase tracking-wider border-b border-glass-border">
                                            <th className="pb-4 font-medium">Job Title</th>
                                            <th className="pb-4 font-medium">Company</th>
                                            <th className="pb-4 font-medium">Applied Date</th>
                                            <th className="pb-4 font-medium">Status</th>
                                            <th className="pb-4 font-medium text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-glass-border">
                                        {applications.length > 0 ? applications.map((app) => (
                                            <tr key={app.id} className="group hover:bg-white/5 transition-colors">
                                                <td className="py-6 font-medium text-white">{app.job.title}</td>
                                                <td className="py-6 text-gray-400">{app.job.company?.name || 'Unknown'}</td>
                                                <td className="py-6 text-gray-400 text-sm">
                                                    {new Date(app.appliedAt).toLocaleDateString()}
                                                </td>
                                                <td className="py-6">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold 
                                                        ${app.status === 'APPLIED' ? 'bg-gray-500/10 text-gray-400' :
                                                            app.status === 'REVIEWING' ? 'bg-blue-500/10 text-blue-500' :
                                                                app.status === 'SHORTLISTED' ? 'bg-yellow-500/10 text-yellow-500' :
                                                                    app.status === 'INTERVIEW_REQUESTED' ? 'bg-purple-500/10 text-purple-500' :
                                                                        app.status === 'INTERVIEW_SCHEDULED' ? 'bg-pink-500/10 text-pink-500' :
                                                                            app.status === 'SELECTED' ? 'bg-green-500/10 text-green-500' :
                                                                                'bg-red-500/10 text-red-500'}`}>
                                                        {app.status.replace('_', ' ')}
                                                    </span>
                                                    {app.interviewSlot && (
                                                        <div className="mt-1 text-xs text-secondary font-medium flex items-center gap-1">
                                                            <Calendar size={10} /> {app.interviewSlot.replace('T', ' ')}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="py-6 text-right">
                                                    {app.status === 'INTERVIEW_REQUESTED' && (
                                                        <button
                                                            onClick={() => setSelectedApp(app)}
                                                            className="text-white bg-primary hover:bg-primary/80 px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ml-auto"
                                                        >
                                                            <Calendar size={16} /> Schedule Interview
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan="5" className="py-12 text-center text-gray-500">
                                                    You haven't applied to any jobs yet.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </section>
                </div>
            )}

            <AnimatePresence>
                {selectedApp && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.95 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0.95 }}
                            className="bg-[#0f172a] border border-glass-border rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
                        >
                            <div className="p-6 border-b border-glass-border flex justify-between items-center">
                                <h3 className="text-xl font-bold text-white">Schedule Interview</h3>
                                <button onClick={() => setSelectedApp(null)} className="text-gray-400 hover:text-white">
                                    <XCircle size={24} />
                                </button>
                            </div>
                            <form onSubmit={handleScheduleInterview} className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Select Date & Time</label>
                                    <input
                                        type="datetime-local"
                                        required
                                        className="w-full bg-white/5 border border-glass-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                                        value={interviewSlot}
                                        onChange={(e) => setInterviewSlot(e.target.value)}
                                    />
                                    <p className="text-xs text-gray-500 mt-2">Please select a time slot that works for you.</p>
                                </div>
                                <div className="flex justify-end gap-3 mt-6">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedApp(null)}
                                        className="px-4 py-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/5 font-medium transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2 rounded-lg bg-gradient-to-r from-primary to-secondary text-white font-bold hover:opacity-90 transition-opacity"
                                    >
                                        Confirm Schedule
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Dashboard;
