import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Loader2, Briefcase, GraduationCap, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import AuthService from '../services/auth.service';

const Register = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('jobseeker');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [successful, setSuccessful] = useState(false);
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setMessage('');
        setSuccessful(false);
        setLoading(true);

        try {
            const response = await AuthService.register(email, password, role);
            setMessage("Account created successfully! Redirecting to login...");
            setSuccessful(true);
            setLoading(false);
            setTimeout(() => navigate('/login'), 2000);
        } catch (error) {
            const resMessage = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
            setMessage(resMessage);
            setSuccessful(false);
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-slate-950">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="glass-card w-full max-w-md p-8 relative overflow-hidden"
            >
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold mb-2 text-white">Create Account</h1>
                    <p className="text-gray-400">Join our modern job portal</p>
                </div>

                <form onSubmit={handleRegister} className="space-y-6">
                    <div className="grid grid-cols-2 gap-4 mb-2">
                        <button
                            type="button"
                            onClick={() => setRole('jobseeker')}
                            className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${role === 'jobseeker'
                                ? 'border-primary bg-primary/10 text-white'
                                : 'border-glass-border bg-white/5 text-gray-400 hover:bg-white/10'
                                }`}
                        >
                            <GraduationCap className="w-6 h-6" />
                            <span className="text-xs font-semibold">Job Seeker</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setRole('recruiter')}
                            className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${role === 'recruiter'
                                ? 'border-secondary bg-secondary/10 text-white'
                                : 'border-glass-border bg-white/5 text-gray-400 hover:bg-white/10'
                                }`}
                        >
                            <Briefcase className="w-6 h-6" />
                            <span className="text-xs font-semibold">Recruiter</span>
                        </button>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                            <input
                                type="email"
                                className="input-field pl-12"
                                placeholder="name@company.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                            <input
                                type="password"
                                className="input-field pl-12"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {message && (
                        <div className={`p-3 rounded-lg border text-sm flex items-center gap-2 ${successful
                            ? 'bg-green-500/10 border-green-500/20 text-green-500'
                            : 'bg-red-500/10 border-red-500/20 text-red-500'
                            }`}>
                            {successful && <CheckCircle className="w-4 h-4" />}
                            {message}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary w-full flex items-center justify-center gap-2"
                    >
                        {loading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <>
                                Register Now <ArrowRight className="w-5 h-5" />
                            </>
                        )}
                    </button>
                </form>

                <p className="mt-8 text-center text-gray-400">
                    Already have an account?{' '}
                    <button onClick={() => navigate('/login')} className="text-secondary hover:text-white transition-colors font-medium">
                        Sign In
                    </button>
                </p>
            </motion.div>
        </div>
    );
};

export default Register;
