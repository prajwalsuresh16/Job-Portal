import React, { useState, useEffect } from 'react';
import { User, Phone, BookOpen, Award, Save, Loader2, MessageSquare } from 'lucide-react';
import { motion } from 'framer-motion';
import ApiService from '../services/api.service';

const Profile = ({ openChat }) => {
    const [profile, setProfile] = useState({
        fullName: '',
        phoneNumber: '',
        bio: '',
        skills: '',
        experience: '',
        education: ''
    });
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [profileRes, appsRes] = await Promise.all([
                ApiService.getProfile(),
                ApiService.getMyApplications()
            ]);
            if (profileRes.data.id) setProfile(profileRes.data);
            setApplications(appsRes.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching data", error);
            setLoading(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await ApiService.updateProfile(profile);
            setMessage("Profile updated successfully!");
            setSaving(false);
        } catch (error) {
            setMessage("Failed to update profile.");
            setSaving(false);
        }
    };

    if (loading) return <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;

    return (
        <div className="section-container">
            <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-card p-8 md:p-12"
            >
                <div className="flex flex-col md:flex-row items-center gap-6 mb-12 pb-8 border-b border-glass-border">
                    <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-4xl font-bold shadow-lg shadow-primary/20">
                        {profile.fullName ? profile.fullName.charAt(0) : 'U'}
                    </div>
                    <div className="text-center md:text-left">
                        <h1 className="text-4xl font-extrabold text-white mb-2">My Profile</h1>
                        <p className="text-gray-400 font-medium tracking-wide uppercase text-xs">Manage your professional information</p>
                    </div>
                </div>

                <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Full Name</label>
                        <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                            <input
                                type="text"
                                className="input-field pl-12"
                                value={profile.fullName}
                                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                                placeholder="John Doe"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Phone Number</label>
                        <div className="relative">
                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                            <input
                                type="text"
                                className="input-field pl-12"
                                value={profile.phoneNumber}
                                onChange={(e) => setProfile({ ...profile, phoneNumber: e.target.value })}
                                placeholder="+1 234 567 890"
                            />
                        </div>
                    </div>

                    <div className="md:col-span-2 space-y-2">
                        <label className="text-sm font-medium text-gray-300">Bio</label>
                        <textarea
                            className="input-field min-h-[100px]"
                            value={profile.bio}
                            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                            placeholder="Tell us about yourself..."
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Skills (Comma separated)</label>
                        <div className="relative">
                            <Award className="absolute left-4 top-4 text-gray-500 w-5 h-5" />
                            <textarea
                                className="input-field pl-12 min-h-[80px]"
                                value={profile.skills}
                                onChange={(e) => setProfile({ ...profile, skills: e.target.value })}
                                placeholder="Java, React, Node.js"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Education</label>
                        <div className="relative">
                            <BookOpen className="absolute left-4 top-4 text-gray-500 w-5 h-5" />
                            <textarea
                                className="input-field pl-12 min-h-[80px]"
                                value={profile.education}
                                onChange={(e) => setProfile({ ...profile, education: e.target.value })}
                                placeholder="Bachelor of Science in Computer Science"
                            />
                        </div>
                    </div>

                    {message && (
                        <div className="md:col-span-2 p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-500 text-sm">
                            {message}
                        </div>
                    )}

                    <div className="md:col-span-2">
                        <button
                            type="submit"
                            disabled={saving}
                            className="btn-primary w-full flex items-center justify-center gap-2"
                        >
                            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-5 h-5" /> Save Changes</>}
                        </button>
                    </div>
                </form>

                <div className="mt-16">
                    <div className="flex items-center gap-3 mb-8">
                        <BookOpen className="w-6 h-6 text-primary" />
                        <h2 className="text-2xl font-bold text-white">My Applications</h2>
                    </div>

                    <div className="space-y-6">
                        {applications.length === 0 ? (
                            <div className="p-8 text-center glass-card border-dashed">
                                <p className="text-gray-500">You haven't applied to any jobs yet.</p>
                            </div>
                        ) : (
                            applications.map((app, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="glass-card p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 group hover:border-primary/30 transition-all"
                                >
                                    <div>
                                        <h3 className="text-lg font-bold text-white group-hover:text-primary transition-colors">{app.job.title}</h3>
                                        <p className="text-gray-400 text-sm">{app.job.company.name} • {app.job.location}</p>
                                        <p className="text-xs text-gray-500 mt-1">Applied on {new Date(app.applicationDate).toLocaleDateString()}</p>
                                    </div>
                                    <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${app.status === 'ACCEPTED' ? 'bg-green-500/10 text-green-500' :
                                            app.status === 'REJECTED' ? 'bg-red-500/10 text-red-500' :
                                                'bg-yellow-500/10 text-yellow-500'
                                            }`}>
                                            {app.status}
                                        </span>
                                        <button
                                            onClick={() => openChat(app.job.recruiter.id, app.job.company.name)}
                                            className="p-2 rounded-xl bg-white/5 border border-glass-border text-gray-400 hover:text-primary hover:border-primary/50 transition-all"
                                            title="Message Employer"
                                        >
                                            <MessageSquare size={20} />
                                        </button>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Profile;
