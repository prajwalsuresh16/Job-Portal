import React, { useState, useEffect } from 'react';
import ApiService from '../services/api.service';
import { Loader2, Briefcase, MapPin, Calendar, CheckCircle, Clock, XCircle, FileText } from 'lucide-react';
import { motion } from 'framer-motion';

const AppliedJobs = () => {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedApp, setSelectedApp] = useState(null);
    const [interviewDate, setInterviewDate] = useState('');
    const [interviewTime, setInterviewTime] = useState('');

    const handleScheduleInterview = async (e) => {
        e.preventDefault();
        if (!selectedApp || !interviewDate || !interviewTime) return;

        const slot = `${interviewDate}T${interviewTime}`;
        try {
            await ApiService.selectInterviewSlot(selectedApp.id, slot);
            setApplications(apps => apps.map(app =>
                app.id === selectedApp.id
                    ? { ...app, status: 'INTERVIEW_SCHEDULED', interviewSlot: slot }
                    : app
            ));
            setSelectedApp(null);
            alert("Interview scheduled successfully!");
        } catch (error) {
            console.error("Error scheduling interview", error);
            alert("Failed to schedule interview");
        }
    };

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

    const getStatusColor = (status) => {
        switch (status) {
            case 'APPLIED': return 'bg-gray-500/10 text-gray-400';
            case 'REVIEWING': return 'bg-blue-500/10 text-blue-500';
            case 'SHORTLISTED': return 'bg-yellow-500/10 text-yellow-500';
            case 'INTERVIEW_REQUESTED': return 'bg-purple-500/10 text-purple-500';
            case 'INTERVIEW_SCHEDULED': return 'bg-pink-500/10 text-pink-500';
            case 'SELECTED': return 'bg-green-500/10 text-green-500';
            case 'REJECTED': return 'bg-red-500/10 text-red-500';
            default: return 'bg-gray-500/10 text-gray-400';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'SELECTED': return <CheckCircle size={16} />;
            case 'REJECTED': return <XCircle size={16} />;
            case 'REVIEWING':
            case 'SHORTLISTED': return <Clock size={16} />;
            default: return <FileText size={16} />;
        }
    };

    return (
        <div className="section-container">
            <header className="mb-12">
                <h1 className="text-3xl font-extrabold text-white mb-2">Applied Jobs</h1>
                <p className="text-gray-400">Track the status of your job applications</p>
            </header>

            {loading ? (
                <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {applications.length > 0 ? (
                        applications.map((app) => (
                            <motion.div
                                key={app.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="glass-card p-6 flex flex-col md:flex-row items-center justify-between gap-6 hover:border-primary/30 transition-colors"
                            >
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className="text-xl font-bold text-white">{app.job.title}</h3>
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${getStatusColor(app.status)}`}>
                                            {getStatusIcon(app.status)}
                                            {app.status.replace('_', ' ')}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 mb-4">
                                        <Briefcase className="w-4 h-4 text-secondary" />
                                        <p className="text-secondary font-semibold text-sm">{app.job.company.name}</p>
                                    </div>

                                    <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                                        <div className="flex items-center gap-1">
                                            <MapPin size={14} /> {app.job.location}
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Briefcase size={14} /> {app.job.jobType}
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Calendar size={14} /> Applied: {new Date(app.appliedAt).toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>

                                {app.interviewSlot && (
                                    <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 text-right">
                                        <p className="text-xs text-purple-400 uppercase font-bold mb-1">Interview Scheduled</p>
                                        <p className="text-white font-medium">{app.interviewSlot.replace('T', ' ')}</p>
                                    </div>
                                )}

                                {app.status === 'INTERVIEW_REQUESTED' && (
                                    <div className="flex flex-col items-end gap-3">
                                        <button
                                            onClick={() => setSelectedApp(app)}
                                            className="btn-primary flex items-center gap-2 text-sm px-4 py-2"
                                        >
                                            <Calendar className="w-4 h-4" /> Schedule Interview
                                        </button>
                                    </div>
                                )}
                            </motion.div>
                        ))
                    ) : (
                        <div className="text-center py-20 bg-white/5 rounded-2xl border border-glass-border">
                            <Briefcase className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-white mb-2">No Applications Yet</h3>
                            <p className="text-gray-400">Head over to the Find Jobs section to start applying!</p>
                        </div>
                    )}
                </div>
            )}
            )}

            {selectedApp && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setSelectedApp(null)} />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="glass-card w-full max-w-md p-6 relative z-10"
                    >
                        <h2 className="text-2xl font-bold text-white mb-2">Schedule Interview</h2>
                        <p className="text-gray-400 mb-6">Select a date and time for your interview with {selectedApp.job.company.name}.</p>

                        <form onSubmit={handleScheduleInterview} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Date</label>
                                <input
                                    type="date"
                                    required
                                    className="input-field w-full"
                                    value={interviewDate}
                                    onChange={(e) => setInterviewDate(e.target.value)}
                                    min={new Date().toISOString().split('T')[0]}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Time</label>
                                <input
                                    type="time"
                                    required
                                    className="input-field w-full"
                                    value={interviewTime}
                                    onChange={(e) => setInterviewTime(e.target.value)}
                                />
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setSelectedApp(null)}
                                    className="flex-1 py-2 rounded-lg border border-glass-border text-gray-300 hover:bg-white/5"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 btn-primary"
                                >
                                    Confirm Slot
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default AppliedJobs;
