import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ApiService from '../services/api.service';
import { Loader2, ArrowLeft, FileText, CheckCircle, XCircle, Clock, Calendar } from 'lucide-react';

const JobApplications = ({ openChat }) => {
    const { jobId } = useParams();
    const navigate = useNavigate();
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchApplications();
    }, [jobId]);

    const fetchApplications = async () => {
        try {
            const response = await ApiService.getApplicationsByJob(jobId);
            setApplications(response.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching applications", error);
            setLoading(false);
        }
    };

    const handleViewResume = async (resumeUrl) => {
        if (!resumeUrl) {
            alert("No resume uploaded.");
            return;
        }
        try {
            const response = await ApiService.getResumeBlob(resumeUrl);
            const file = new Blob([response.data], { type: 'application/pdf' });
            const fileURL = URL.createObjectURL(file);
            window.open(fileURL, '_blank');
        } catch (error) {
            console.error("Error fetching resume", error);
            alert("Failed to fetch resume. Ensure you are authorized.");
        }
    };

    const handleStatusUpdate = async (appId, newStatus) => {
        try {
            await ApiService.updateApplicationStatus(appId, newStatus);
            fetchApplications(); // Refresh list
        } catch (error) {
            console.error("Error updating status", error);
            alert("Failed to update status");
        }
    };

    const handleRequestInterview = async (appId) => {
        try {
            await ApiService.requestInterview(appId);
            fetchApplications();
            alert("Interview requested successfully!");
        } catch (error) {
            console.error("Error requesting interview", error);
            alert("Failed to request interview");
        }
    };

    const [viewMode, setViewMode] = useState('list'); // 'list' or 'board'

    const handleDragStart = (e, appId) => {
        e.dataTransfer.setData("applicationId", appId);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
    };

    const handleDrop = (e, newStatus) => {
        e.preventDefault();
        const appId = e.dataTransfer.getData("applicationId");
        if (appId) {
            handleStatusUpdate(parseInt(appId), newStatus);
        }
    };

    const renderBoardColumn = (title, status, bgClass) => {
        const columnApps = applications.filter(app => {
            if (status === 'INTERVIEW') return app.status === 'INTERVIEW_REQUESTED' || app.status === 'INTERVIEW_SCHEDULED';
            if (status === 'DECISION') return app.status === 'SELECTED' || app.status === 'REJECTED';
            return app.status === status;
        });

        return (
            <div
                className={`flex-1 min-w-[300px] glass-card p-4 flex flex-col gap-4 ${bgClass}`}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, status === 'INTERVIEW' ? 'INTERVIEW_REQUESTED' : status === 'DECISION' ? 'SELECTED' : status)}
            >
                <h3 className="font-bold text-white uppercase tracking-wider text-sm flex items-center justify-between">
                    {title}
                    <span className="bg-white/10 text-xs px-2 py-1 rounded-full">{columnApps.length}</span>
                </h3>
                <div className="flex-1 flex flex-col gap-3 overflow-y-auto min-h-[500px]">
                    {columnApps.map(app => (
                        <div
                            key={app.id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, app.id)}
                            className="bg-gray-900/50 p-4 rounded-xl cursor-move border border-transparent hover:border-primary/50 transition-all shadow-lg text-left"
                            onClick={() => { }} // Could open details modal
                        >
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary text-xs">
                                    {app.candidate.username?.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <p className="text-white font-bold text-sm">{app.candidate.username}</p>
                                    <p className="text-xs text-gray-500 truncate w-32">{app.candidate.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center justify-between mt-2">
                                <span className={`text-[10px] px-2 py-1 rounded-full font-bold
                                     ${app.status === 'SELECTED' ? 'bg-green-500/10 text-green-500' :
                                        app.status === 'REJECTED' ? 'bg-red-500/10 text-red-500' : 'bg-gray-700/50 text-gray-400'}`}>
                                    {app.status.replace('_', ' ')}
                                </span>
                                <button
                                    onClick={() => handleViewResume(app.resumeUrl)}
                                    className="text-primary hover:text-white p-1 rounded hover:bg-white/10"
                                    title="View Resume"
                                >
                                    <FileText size={14} />
                                </button>
                            </div>

                            {/* Quick Actions based on columns */}
                            <div className="flex gap-2 justify-end mt-2 pt-2 border-t border-white/5">
                                {status === 'APPLIED' && (
                                    <button onClick={() => handleStatusUpdate(app.id, 'SHORTLISTED')} className="text-yellow-400 hover:bg-yellow-400/10 p-1 rounded" title="Shortlist"><CheckCircle size={14} /></button>
                                )}
                                {status === 'SHORTLISTED' && (
                                    <button onClick={() => handleRequestInterview(app.id)} className="text-purple-400 hover:bg-purple-400/10 p-1 rounded" title="Req Interview"><Calendar size={14} /></button>
                                )}
                                <button onClick={() => handleStatusUpdate(app.id, 'REJECTED')} className="text-red-400 hover:bg-red-400/10 p-1 rounded" title="Reject"><XCircle size={14} /></button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <div className="section-container">
            <header className="mb-8 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/recruiter/jobs')} className="p-2 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
                        <ArrowLeft size={24} />
                    </button>
                    <div>
                        <h1 className="text-3xl font-extrabold text-white">Job Applications</h1>
                        <p className="text-gray-400 text-sm">Review candidates and schedule interviews</p>
                    </div>
                </div>
                <div className="flex items-center gap-2 bg-white/5 p-1 rounded-lg">
                    <button
                        onClick={() => setViewMode('list')}
                        className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${viewMode === 'list' ? 'bg-primary text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                    >
                        List View
                    </button>
                    <button
                        onClick={() => setViewMode('board')}
                        className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${viewMode === 'board' ? 'bg-primary text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                    >
                        Board View
                    </button>
                </div>
            </header>

            {loading ? (
                <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
            ) : (
                <>
                    {viewMode === 'list' ? (
                        <div className="glass-card p-8 transition-all">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="text-gray-400 text-sm uppercase tracking-wider border-b border-glass-border">
                                            <th className="pb-4 font-medium">Candidate</th>
                                            <th className="pb-4 font-medium">Applied Date</th>
                                            <th className="pb-4 font-medium">Status</th>
                                            <th className="pb-4 font-medium">Documents</th>
                                            <th className="pb-4 font-medium text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-glass-border">
                                        {applications.length > 0 ? applications.map((app) => (
                                            <tr key={app.id} className="group hover:bg-white/5 transition-colors">
                                                <td className="py-6">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">
                                                            {app.candidate.username?.charAt(0).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <p className="text-white font-medium">{app.candidate.username}</p>
                                                            <p className="text-xs text-gray-500">{app.candidate.email}</p>
                                                        </div>
                                                    </div>
                                                </td>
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
                                                <td className="py-6">
                                                    <button
                                                        onClick={() => handleViewResume(app.resumeUrl)}
                                                        className="text-gray-300 hover:text-white flex items-center gap-2 text-sm transition-colors"
                                                    >
                                                        <FileText size={16} /> View PDF
                                                    </button>
                                                </td>
                                                <td className="py-6 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        {app.status === 'APPLIED' && (
                                                            <button onClick={() => handleStatusUpdate(app.id, 'REVIEWING')} className="btn-icon text-blue-400" title="Mark as Reviewing">
                                                                <Clock size={18} />
                                                            </button>
                                                        )}
                                                        {(app.status === 'APPLIED' || app.status === 'REVIEWING') && (
                                                            <button onClick={() => handleStatusUpdate(app.id, 'SHORTLISTED')} className="btn-icon text-yellow-400" title="Shortlist">
                                                                <CheckCircle size={18} />
                                                            </button>
                                                        )}
                                                        {app.status === 'SHORTLISTED' && (
                                                            <button onClick={() => handleRequestInterview(app.id)} className="btn-icon text-purple-400" title="Request Interview">
                                                                <Calendar size={18} />
                                                            </button>
                                                        )}
                                                        <button onClick={() => handleStatusUpdate(app.id, 'REJECTED')} className="btn-icon text-red-400" title="Reject">
                                                            <XCircle size={18} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan="5" className="py-12 text-center text-gray-500">
                                                    No applications found for this job.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        <div className="flex gap-6 overflow-x-auto pb-8 snap-x">
                            {renderBoardColumn('Applied', 'APPLIED', 'border-t-4 border-gray-500')}
                            {renderBoardColumn('Reviewing', 'REVIEWING', 'border-t-4 border-blue-500')}
                            {renderBoardColumn('Shortlisted', 'SHORTLISTED', 'border-t-4 border-yellow-500')}
                            {renderBoardColumn('Interview', 'INTERVIEW', 'border-t-4 border-purple-500')}
                            {renderBoardColumn('Decision', 'DECISION', 'border-t-4 border-green-500')}
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default JobApplications;
