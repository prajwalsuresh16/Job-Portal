import React, { useState, useEffect } from 'react';
import { ListChecks, Clock, User, Info, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import ApiService from '../services/api.service';

const AdminLogs = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        try {
            const response = await ApiService.getAdminLogs();
            setLogs(response.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching logs", error);
            setLoading(false);
        }
    };

    return (
        <div className="section-container">
            <header className="mb-12">
                <h1 className="text-4xl font-extrabold text-white mb-2">System Audit Logs</h1>
                <p className="text-gray-400 font-medium tracking-wide uppercase text-xs">Track all critical administrative actions</p>
            </header>

            {loading ? (
                <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
            ) : (
                <div className="space-y-4">
                    {logs.map((log, index) => (
                        <motion.div
                            key={log.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="glass-card p-6 flex items-start gap-6 border-l-4 border-l-primary"
                        >
                            <div className="p-3 rounded-full bg-primary/10">
                                <Clock className="w-5 h-5 text-primary" />
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between items-center mb-2">
                                    <h3 className="text-lg font-bold text-white uppercase tracking-wider text-sm">{log.action}</h3>
                                    <span className="text-xs text-gray-500 font-mono">
                                        {new Date(log.timestamp).toLocaleString()}
                                    </span>
                                </div>
                                <p className="text-gray-400 text-sm mb-4 leading-relaxed">{log.details}</p>
                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                    <User className="w-3 h-3" /> Performed by: <span className="text-white">{log.performedBy}</span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                    {logs.length === 0 && (
                        <div className="text-center p-20 glass-card">
                            <Info className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                            <p className="text-gray-500 uppercase tracking-widest text-sm">No activity logs found</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default AdminLogs;
