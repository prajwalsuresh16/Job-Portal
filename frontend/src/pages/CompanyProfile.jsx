import React, { useState, useEffect } from 'react';
import { Building2, Globe, MapPin, FileText, Save, Loader2, Image as ImageIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import ApiService from '../services/api.service';

const CompanyProfile = () => {
    const [company, setCompany] = useState({
        name: '',
        description: '',
        website: '',
        location: '',
        logo: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchCompany();
    }, []);

    const fetchCompany = async () => {
        try {
            const response = await ApiService.getMyCompany();
            if (response.data.id) {
                setCompany(response.data);
            }
            setLoading(false);
        } catch (error) {
            console.error("Error fetching company", error);
            setLoading(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await ApiService.updateCompany(company);
            setMessage("Company profile updated successfully!");
            setSaving(false);
        } catch (error) {
            setMessage("Failed to update company profile.");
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
                    <div className="w-24 h-24 rounded-3xl bg-white/5 border border-glass-border flex items-center justify-center shadow-lg">
                        {company.logo ? <img src={company.logo} alt="Logo" className="w-16 h-16 object-contain" /> : <Building2 className="w-12 h-12 text-secondary" />}
                    </div>
                    <div className="text-center md:text-left">
                        <h1 className="text-4xl font-extrabold text-white mb-2">Company Profile</h1>
                        <p className="text-gray-400 font-medium tracking-wide uppercase text-xs">Establish your brand for candidates</p>
                    </div>
                </div>

                <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Company Name</label>
                        <div className="relative">
                            <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                            <input
                                type="text"
                                className="input-field pl-12"
                                value={company.name}
                                onChange={(e) => setCompany({ ...company, name: e.target.value })}
                                placeholder="TechCorp Inc."
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Website</label>
                        <div className="relative">
                            <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                            <input
                                type="url"
                                className="input-field pl-12"
                                value={company.website}
                                onChange={(e) => setCompany({ ...company, website: e.target.value })}
                                placeholder="https://techcorp.com"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Location</label>
                        <div className="relative">
                            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                            <input
                                type="text"
                                className="input-field pl-12"
                                value={company.location}
                                onChange={(e) => setCompany({ ...company, location: e.target.value })}
                                placeholder="San Francisco, CA"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Logo URL</label>
                        <div className="relative">
                            <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                            <input
                                type="text"
                                className="input-field pl-12"
                                value={company.logo}
                                onChange={(e) => setCompany({ ...company, logo: e.target.value })}
                                placeholder="https://example.com/logo.png"
                            />
                        </div>
                    </div>

                    <div className="md:col-span-2 space-y-2">
                        <label className="text-sm font-medium text-gray-300">Description</label>
                        <textarea
                            className="input-field min-h-[120px]"
                            value={company.description}
                            onChange={(e) => setCompany({ ...company, description: e.target.value })}
                            placeholder="Tell candidates about your company mission and culture..."
                        />
                    </div>

                    {message && (
                        <div className="md:col-span-2 p-4 rounded-xl bg-primary/10 border border-primary/20 text-primary text-sm font-medium">
                            {message}
                        </div>
                    )}

                    <div className="md:col-span-2">
                        <button
                            type="submit"
                            disabled={saving}
                            className="btn-primary w-full flex items-center justify-center gap-2"
                        >
                            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-5 h-5" /> Update Company Profile</>}
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

export default CompanyProfile;
