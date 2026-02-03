import React, { useState, useEffect } from 'react';
import AuthService from '../services/auth.service';
import ApiService from '../services/api.service';
import { Loader2, Briefcase, Bookmark, MapPin, DollarSign, ArrowRight, Search } from 'lucide-react';
import { motion } from 'framer-motion';

const Jobs = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    const [selectedJob, setSelectedJob] = useState(null);
    const [applying, setApplying] = useState(false);
    const [appMessage, setAppMessage] = useState('');

    const currentUser = AuthService.getCurrentUser();
    const isRecruiter = currentUser?.roles?.includes('ROLE_RECRUITER');

    useEffect(() => {
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        try {
            const response = await ApiService.getJobs();
            setJobs(response.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching jobs", error);
            setLoading(false);
        }
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await ApiService.searchJobs(searchQuery);
            setJobs(response.data);
            setLoading(false);
        } catch (error) {
            console.error("Error searching jobs", error);
            setLoading(false);
        }
    };

    const [savedJobIds, setSavedJobIds] = useState(new Set());

    useEffect(() => {
        if (!isRecruiter && currentUser) {
            fetchSavedJobs();
        }
    }, [currentUser, isRecruiter]);

    const fetchSavedJobs = async () => {
        try {
            const response = await ApiService.getSavedJobs();
            const ids = new Set(response.data.map(job => job.id));
            setSavedJobIds(ids);
        } catch (error) {
            console.error("Error fetching saved jobs", error);
        }
    };

    const handleToggleSave = async (jobId) => {
        try {
            await ApiService.toggleSavedJob(jobId);
            setSavedJobIds(prev => {
                const newSet = new Set(prev);
                if (newSet.has(jobId)) {
                    newSet.delete(jobId);
                } else {
                    newSet.add(jobId);
                }
                return newSet;
            });
        } catch (error) {
            console.error("Error toggling saved job", error);
        }
    };

    const handleApply = async (e) => {
        e.preventDefault();
        setApplying(true);
        const formData = new FormData();
        formData.append('file', e.target.resumeFile.files[0]);
        formData.append('coverLetter', e.target.coverLetter.value);

        try {
            await ApiService.applyToJob(selectedJob.id, formData);
            setAppMessage("Application submitted successfully!");
            setApplying(false);
            setTimeout(() => setSelectedJob(null), 2000);
        } catch (error) {
            setAppMessage("Failed to submit application.");
            setApplying(false);
        }
    };

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <header className="mb-12 text-center">
                <h1 className="text-5xl font-extrabold text-white mb-4 tracking-tight">探索你的未来职位</h1>
                <p className="text-xl text-gray-400">Discover your next career move with JobSphere</p>
            </header>

            <div className="relative mb-12 max-w-2xl mx-auto">
                <form onSubmit={handleSearch}>
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 w-6 h-6" />
                    <input
                        type="text"
                        className="input-field pl-16 pr-32 py-5 text-lg rounded-full"
                        placeholder="Job title, keywords, or company..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <button type="submit" className="btn-primary absolute right-2 top-1/2 -translate-y-1/2 rounded-full py-3 px-8">
                        Search
                    </button>
                </form>
            </div>

            {loading ? (
                <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {jobs.length > 0 ? (
                        jobs.map((job) => (
                            <motion.div
                                key={job.id}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                className="glass-card p-6 group hover:border-primary/50 transition-all duration-500"
                            >
                                <div className="flex justify-between items-start mb-6">
                                    <div className="w-12 h-12 rounded-xl bg-white/5 border border-glass-border flex items-center justify-center">
                                        <Briefcase className="w-6 h-6 text-primary" />
                                    </div>
                                    <button
                                        onClick={() => handleToggleSave(job.id)}
                                        className={`transition-colors ${savedJobIds.has(job.id) ? 'text-primary' : 'text-gray-500 hover:text-white'}`}
                                    >
                                        <Bookmark className={`w-6 h-6 ${savedJobIds.has(job.id) ? 'fill-current' : ''}`} />
                                    </button>
                                </div>

                                <h3 className="text-xl font-bold text-white mb-1 group-hover:text-primary transition-colors">{job.title}</h3>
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
                                    {!isRecruiter && (
                                        <button
                                            onClick={() => setSelectedJob(job)}
                                            className="flex items-center gap-1 text-sm font-bold text-white hover:gap-2 transition-all"
                                        >
                                            Apply Now <ArrowRight className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            </motion.div>
                        ))
                    ) : (
                        <div className="col-span-full py-20 text-center">
                            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                                <Briefcase className="w-10 h-10 text-gray-500" />
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-2">No Jobs Found</h3>
                            <p className="text-gray-400">Try adjusting your search terms or check back later.</p>
                        </div>
                    )}
                </div>
            )}

            {selectedJob && !isRecruiter && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        onClick={() => setSelectedJob(null)}
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        className="relative glass-card w-full max-w-lg p-8"
                    >
                        <h2 className="text-2xl font-bold text-white mb-2">Apply for {selectedJob.title}</h2>
                        <p className="text-gray-400 mb-6">{selectedJob.location} • {selectedJob.jobType}</p>

                        <form onSubmit={handleApply} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-300">Resume File (PDF)</label>
                                <input
                                    name="resumeFile"
                                    type="file"
                                    className="input-field"
                                    accept=".pdf,.doc,.docx"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-300">Cover Letter</label>
                                <textarea name="coverLetter" className="input-field min-h-[120px]" placeholder="Tell the recruiter why you're a great fit..." required />
                            </div>

                            {appMessage && (
                                <div className="p-3 rounded-lg bg-primary/10 border border-primary/20 text-primary text-sm">
                                    {appMessage}
                                </div>
                            )}

                            <div className="flex gap-4">
                                <button
                                    type="button"
                                    onClick={() => setSelectedJob(null)}
                                    className="flex-1 py-3 px-6 rounded-xl border border-glass-border text-white hover:bg-white/5 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={applying}
                                    className="flex-1 btn-primary flex items-center justify-center gap-2"
                                >
                                    {applying ? <Loader2 className="w-5 h-5 animate-spin" /> : "Submit Application"}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default Jobs;
