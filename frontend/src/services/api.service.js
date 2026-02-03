import axios from "axios";
import authHeader from "./auth-header";

const API_URL = "/api/";

const getProfile = () => {
    return axios.get(API_URL + "profiles/me", { headers: authHeader() });
};

const updateProfile = (profileData) => {
    return axios.post(API_URL + "profiles/me", profileData, { headers: authHeader() });
};

const getJobs = () => {
    return axios.get(API_URL + "jobs");
};

const searchJobs = (query) => {
    return axios.get(API_URL + `jobs/search?query=${query}`);
};

const applyToJob = (jobId, formData) => {
    return axios.post(API_URL + `applications/apply/${jobId}`, formData, {
        headers: {
            ...authHeader(),
            'Content-Type': 'multipart/form-data'
        }
    });
};

const getResumeUrl = (filename) => {
    return `/api/applications/resume/${filename}`;
};

const getResumeBlob = (filename) => {
    return axios.get(API_URL + `applications/resume/${filename}`, {
        headers: authHeader(),
        responseType: 'blob'
    });
};

const getMyApplications = () => {
    return axios.get(API_URL + "applications/my", { headers: authHeader() });
};

const getRecruiterApplications = () => {
    return axios.get(API_URL + "applications/recruiter/my", { headers: authHeader() });
};

const getMyCompany = () => {
    return axios.get(API_URL + "companies/me", { headers: authHeader() });
};

const updateCompany = (companyData) => {
    return axios.post(API_URL + "companies/me", companyData, { headers: authHeader() });
};

const postJob = (jobData) => {
    return axios.post(API_URL + "jobs", jobData, { headers: authHeader() });
};

const updateJob = (id, jobData) => {
    return axios.put(API_URL + `jobs/${id}`, jobData, { headers: authHeader() });
};

const getAdminStats = () => {
    return axios.get(API_URL + "admin/stats", { headers: authHeader() });
};

const getAdminUsers = () => {
    return axios.get(API_URL + "admin/users", { headers: authHeader() });
};

const updateUserStatus = (id, enabled) => {
    return axios.patch(API_URL + `admin/users/${id}/status?enabled=${enabled}`, {}, { headers: authHeader() });
};

const deleteJob = (id) => {
    return axios.delete(API_URL + `admin/jobs/${id}`, { headers: authHeader() });
};

const getAdminLogs = () => {
    return axios.get(API_URL + "admin/logs", { headers: authHeader() });
};

const getRecruiterStats = () => {
    return axios.get(API_URL + "analytics/recruiter/stats", { headers: authHeader() });
};

const getAdminTrends = () => {
    return axios.get(API_URL + "analytics/admin/trends", { headers: authHeader() });
};

const getChatHistory = (otherUserId) => {
    return axios.get(API_URL + `chat/history/${otherUserId}`, { headers: authHeader() });
};

const sendMessage = (receiverId, content) => {
    return axios.post(API_URL + `chat/send?receiverId=${receiverId}`, content, {
        headers: { ...authHeader(), 'Content-Type': 'text/plain' }
    });
};

const getUnreadMessages = () => {
    return axios.get(API_URL + "chat/unread", { headers: authHeader() });
};

const markAsRead = (messageId) => {
    return axios.patch(API_URL + `chat/read/${messageId}`, {}, { headers: authHeader() });
};

const getRecruiterJobs = () => {
    return axios.get(API_URL + "jobs/recruiter/my", { headers: authHeader() });
};

const getApplicationsByJob = (jobId) => {
    return axios.get(API_URL + `applications/job/${jobId}`, { headers: authHeader() });
};

const updateApplicationStatus = (id, status) => {
    return axios.patch(API_URL + `applications/${id}/status?status=${status}`, {}, { headers: authHeader() });
};

const requestInterview = (applicationId) => {
    return axios.post(API_URL + `applications/${applicationId}/request-interview`, {}, { headers: authHeader() });
};

const selectInterviewSlot = (applicationId, slot) => {
    return axios.post(API_URL + `applications/${applicationId}/select-slot`, { slot }, { headers: authHeader() });
};

const ApiService = {
    getProfile,
    updateProfile,
    getJobs,
    searchJobs,
    applyToJob,
    getResumeUrl,
    getMyApplications,
    getRecruiterApplications,
    getMyCompany,
    updateCompany,
    postJob,
    getAdminStats,
    getAdminUsers,
    updateUserStatus,
    deleteJob,
    getAdminLogs,
    getRecruiterStats,
    getAdminTrends,
    getChatHistory,
    sendMessage,
    getUnreadMessages,
    markAsRead,
    getRecruiterJobs,
    getApplicationsByJob,
    updateApplicationStatus,
    requestInterview,
    selectInterviewSlot,
    updateJob,
    closeJob: (id) => {
        return axios.post(API_URL + `jobs/${id}/close`, {}, { headers: authHeader() });
    },
    getResumeBlob,
    toggleSavedJob: (jobId) => {
        return axios.post(API_URL + `users/jobs/${jobId}/save`, {}, { headers: authHeader() });
    },
    getSavedJobs: () => {
        return axios.get(API_URL + "users/jobs/saved", { headers: authHeader() });
    }
};

export default ApiService;
