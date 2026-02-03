import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ApiService from '../services/api.service';
import { Loader2, Briefcase, Users, Eye, Edit2, X, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PostedJobs = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const [editingJob, setEditingJob] = useState(null);

    useEffect(() => {
        fetchJobs();
    }, []);

    const handleUpdateJob = async (e) => {
        e.preventDefault();
        try {
            const response = await ApiService.updateJob(editingJob.id, editingJob);
            setJobs(jobs.map(job => job.id === editingJob.id ? response.data : job));
            setEditingJob(null);
        } catch (error) {
            console.error("Error updating job", error);
        }
    };

    const fetchJobs = async () => {
        try {
            const response = await ApiService.getRecruiterJobs();
            setJobs(response.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching posted jobs", error);
            setLoading(false);
        }
    };

    return (
        <div className="section-container">
            <header className="mb-12">
                <h1 className="text-4xl font-extrabold text-white mb-2">My Posted Jobs</h1>
                <p className="text-gray-400 font-medium tracking-wide uppercase text-xs">Manage your job listings and review applications</p>
            </header>

            {loading ? (
                <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
            ) : (
                <div className="glass-card p-8">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="text-gray-400 text-sm uppercase tracking-wider border-b border-glass-border">
                                    <th className="pb-4 font-medium">Job Title</th>
                                    <th className="pb-4 font-medium">Location</th>
                                    <th className="pb-4 font-medium">Type</th>
                                    <th className="pb-4 font-medium">Status</th>
                                    <th className="pb-4 font-medium text-center">Applicants</th>
                                    <th className="pb-4 font-medium text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-glass-border">
                                {jobs.length > 0 ? jobs.map((job) => (
                                    <tr key={job.id} className="group hover:bg-white/5 transition-colors">
                                        <td className="py-6 font-medium text-white">{job.title}</td>
                                        <td className="py-6 text-gray-400">{job.location}</td>
                                        <td className="py-6 text-gray-400">
                                            <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold">
                                                {job.jobType}
                                            </span>
                                        </td>
                                        <td className="py-6">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${job.active ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                                                {job.active ? 'Active' : 'Closed'}
                                            </span>
                                        </td>
                                        <td className="py-6 text-center">
                                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 text-white font-bold">
                                                <Users size={16} className="text-secondary" />
                                                {job.applicationCount}
                                            </div>
                                        </td>
                                        <td className="py-6 text-right">
                                            <div className="flex flex-col gap-2 items-end">
                                                <button
                                                    onClick={() => navigate(`/recruiter/jobs/${job.id}`)}
                                                    className="text-white bg-primary hover:bg-primary/80 px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 justify-center w-40"
                                                >
                                                    <Eye size={16} /> View Apps
                                                </button>
                                                <button
                                                    onClick={() => setEditingJob(job)}
                                                    className="text-white bg-secondary hover:bg-secondary/80 px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 justify-center w-40"
                                                >
                                                    <Edit2 size={16} /> Edit
                                                </button>
                                                {job.active && (
                                                    <button
                                                        onClick={async () => {
                                                            if (window.confirm("Are you sure you want to close this job? All pending applications will be rejected.")) {
                                                                try {
                                                                    await ApiService.closeJob(job.id);
                                                                    fetchJobs();
                                                                    alert("Job closed successfully.");
                                                                } catch (error) {
                                                                    console.error("Error closing job", error);
                                                                    alert("Failed to close job.");
                                                                }
                                                            }
                                                        }}
                                                        className="text-white bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 justify-center w-40"
                                                    >
                                                        <X size={16} /> Close Job
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="6" className="py-12 text-center text-gray-500">
                                            You haven't posted any jobs yet.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <AnimatePresence>
                {editingJob && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                            onClick={() => setEditingJob(null)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="relative glass-card w-full max-w-2xl p-8 max-h-[90vh] overflow-y-auto"
                        >
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-bold text-white">Edit Job Details</h2>
                                <button onClick={() => setEditingJob(null)} className="text-gray-400 hover:text-white">
                                    <X size={24} />
                                </button>
                            </div>

                            <form onSubmit={handleUpdateJob} className="space-y-6">
                                <div>
                                    <label className="text-sm font-medium text-gray-300">Job Title</label>
                                    <input
                                        type="text"
                                        className="input-field mt-1"
                                        value={editingJob.title}
                                        onChange={(e) => setEditingJob({ ...editingJob, title: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-300">Location</label>
                                        <input
                                            type="text"
                                            className="input-field mt-1"
                                            value={editingJob.location}
                                            onChange={(e) => setEditingJob({ ...editingJob, location: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-300">Salary Range</label>
                                        <input
                                            type="text"
                                            className="input-field mt-1"
                                            value={editingJob.salaryRange}
                                            onChange={(e) => setEditingJob({ ...editingJob, salaryRange: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-300">Job Type</label>
                                        <select
                                            className="input-field mt-1"
                                            value={editingJob.jobType}
                                            onChange={(e) => setEditingJob({ ...editingJob, jobType: e.target.value })}
                                        >
                                            <option value="Full-time">Full-time</option>
                                            <option value="Part-time">Part-time</option>
                                            <option value="Contract">Contract</option>
                                            <option value="Freelance">Freelance</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-300">Status</label>
                                        <select
                                            className="input-field mt-1"
                                            value={editingJob.active}
                                            onChange={(e) => setEditingJob({ ...editingJob, active: e.target.value === 'true' })}
                                        >
                                            <option value="true">Active</option>
                                            <option value="false">Closed</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="text-sm font-medium text-gray-300">Description</label>
                                    <textarea
                                        className="input-field mt-1 min-h-[100px]"
                                        value={editingJob.description}
                                        onChange={(e) => setEditingJob({ ...editingJob, description: e.target.value })}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="text-sm font-medium text-gray-300">Requirements</label>
                                    <textarea
                                        className="input-field mt-1 min-h-[100px]"
                                        value={editingJob.requirements}
                                        onChange={(e) => setEditingJob({ ...editingJob, requirements: e.target.value })}
                                        required
                                    />
                                </div>

                                <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
                                    <Save size={18} /> Save Changes
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default PostedJobs;
