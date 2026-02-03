import React, { useState, useEffect } from 'react';
import ApiService from '../services/api.service';
import { Loader2, Briefcase, Bookmark, MapPin, DollarSign, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const SavedJobs = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [savedJobIds, setSavedJobIds] = useState(new Set());

    useEffect(() => {
        fetchSavedJobs();
    }, []);

    const fetchSavedJobs = async () => {
        try {
            const response = await ApiService.getSavedJobs();
            setJobs(response.data);
            const ids = new Set(response.data.map(job => job.id));
            setSavedJobIds(ids);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching saved jobs", error);
            setLoading(false);
        }
    };

    const handleRemoveSaved = async (jobId) => {
        try {
            await ApiService.toggleSavedJob(jobId);
            setJobs(prev => prev.filter(job => job.id !== jobId));
            setSavedJobIds(prev => {
                const newSet = new Set(prev);
                newSet.delete(jobId);
                return newSet;
            });
        } catch (error) {
            console.error("Error removing saved job", error);
        }
    };

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <header className="mb-12 text-center">
                <h1 className="text-4xl font-extrabold text-white mb-4 tracking-tight">Saved Jobs</h1>
                <p className="text-gray-400">Your bookmarked opportunities</p>
            </header>

            {loading ? (
                <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {jobs.length > 0 ? (
                        jobs.map((job) => (
                            <motion.div
                                key={job.id}
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="glass-card p-6 group hover:border-primary/50 transition-all duration-300"
                            >
                                <div className="flex justify-between items-start mb-6">
                                    <div className="w-12 h-12 rounded-xl bg-white/5 border border-glass-border flex items-center justify-center">
                                        <Briefcase className="w-6 h-6 text-primary" />
                                    </div>
                                    <button
                                        onClick={() => handleRemoveSaved(job.id)}
                                        className="text-primary hover:text-red-400 transition-colors"
                                        title="Remove from Saved"
                                    >
                                        <Bookmark className="w-6 h-6 fill-current" />
                                    </button>
                                </div>

                                <h3 className="text-xl font-bold text-white mb-1">{job.title}</h3>
                                <div className="flex items-center gap-2 mb-4">
                                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-secondary/20 text-secondary border border-secondary/30">
                                        {job.company.name}
                                    </span>
                                </div>
                                <p className="text-gray-400 text-sm mb-6 line-clamp-2">{job.description}</p>

                                <div className="space-y-3 mb-8">
                                    <div className="flex items-center gap-3 text-sm text-gray-300">
                                        <MapPin className="w-4 h-4 text-gray-500" />
                                        {job.location}
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-gray-300">
                                        <DollarSign className="w-4 h-4 text-gray-500" />
                                        {job.salaryRange || 'Competitive'}
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-6 border-t border-glass-border">
                                    <span className="text-xs font-semibold px-3 py-1 bg-primary/10 text-primary rounded-full">
                                        {job.jobType}
                                    </span>
                                    <Link
                                        to="/jobs" // Ideally this would go to a job details page, but for now back to jobs or we could implement a details modal
                                        className="flex items-center gap-1 text-sm font-bold text-white hover:gap-2 transition-all"
                                    >
                                        Apply in Jobs <ArrowRight className="w-4 h-4" />
                                    </Link>
                                </div>
                            </motion.div>
                        ))
                    ) : (
                        <div className="col-span-full py-20 text-center">
                            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                                <Bookmark className="w-10 h-10 text-gray-500" />
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-2">No Saved Jobs</h3>
                            <p className="text-gray-400">Jobs you bookmark will appear here.</p>
                            <Link to="/jobs" className="btn-primary mt-6 inline-block">Browse Jobs</Link>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default SavedJobs;
