import React, { useState } from 'react';
import { Briefcase, MapPin, DollarSign, FileText, Send, Loader2, ListChecks, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import ApiService from '../services/api.service';

const PostJob = () => {
    const [job, setJob] = useState({
        title: '',
        description: '',
        requirements: '',
        location: '',
        salaryRange: '',
        jobType: 'Full-time',
        experienceLevel: 'Entry Level'
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await ApiService.postJob(job);
            setMessage("Job posted successfully!");
            setLoading(false);
            setTimeout(() => navigate('/jobs'), 2000);
        } catch (error) {
            setMessage("Failed to post job. Please ensure your company profile is complete.");
            setLoading(false);
        }
    };

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-10"
            >
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-bold text-white mb-2">Post a New Job</h1>
                    <p className="text-gray-400">Reach thousands of talented candidates</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Job Title</label>
                        <div className="relative">
                            <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                            <input
                                type="text"
                                className="input-field pl-12"
                                value={job.title}
                                onChange={(e) => setJob({ ...job, title: e.target.value })}
                                placeholder="Senior Full Stack Engineer"
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300">Location</label>
                            <div className="relative">
                                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                                <input
                                    type="text"
                                    className="input-field pl-12"
                                    value={job.location}
                                    onChange={(e) => setJob({ ...job, location: e.target.value })}
                                    placeholder="Remote / New York"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300">Salary Range</label>
                            <div className="relative">
                                <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                                <input
                                    type="text"
                                    className="input-field pl-12"
                                    value={job.salaryRange}
                                    onChange={(e) => setJob({ ...job, salaryRange: e.target.value })}
                                    placeholder="$120k - $160k"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300">Job Type</label>
                            <select
                                className="input-field appearance-none"
                                value={job.jobType}
                                onChange={(e) => setJob({ ...job, jobType: e.target.value })}
                            >
                                <option>Full-time</option>
                                <option>Part-time</option>
                                <option>Internship</option>
                                <option>Contract</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300">Experience Level</label>
                            <select
                                className="input-field appearance-none"
                                value={job.experienceLevel}
                                onChange={(e) => setJob({ ...job, experienceLevel: e.target.value })}
                            >
                                <option>Entry Level</option>
                                <option>Mid Level</option>
                                <option>Senior</option>
                                <option>Lead / Director</option>
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Job Description</label>
                        <textarea
                            className="input-field min-h-[150px]"
                            value={job.description}
                            onChange={(e) => setJob({ ...job, description: e.target.value })}
                            placeholder="Describe the role, responsibilities, and team..."
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Requirements</label>
                        <textarea
                            className="input-field min-h-[100px]"
                            value={job.requirements}
                            onChange={(e) => setJob({ ...job, requirements: e.target.value })}
                            placeholder="Skills, qualifications, and tools needed..."
                        />
                    </div>

                    {message && (
                        <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 text-primary text-sm font-medium">
                            {message}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary w-full flex items-center justify-center gap-2 py-4"
                    >
                        {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <><Send className="w-5 h-5" /> Post Job Advertisement</>}
                    </button>
                </form>
            </motion.div>
        </div>
    );
};

export default PostJob;
