import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { Briefcase, LogOut, LayoutDashboard, Search, User, Bell } from 'lucide-react';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Jobs from './pages/Jobs';
import CompanyProfile from './pages/CompanyProfile';
import PostJob from './pages/PostJob';
import RecruiterDashboard from './pages/RecruiterDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminLogs from './pages/AdminLogs';
import PostedJobs from './pages/PostedJobs';
import SavedJobs from './pages/SavedJobs';
import AppliedJobs from './pages/AppliedJobs';
import JobApplications from './pages/JobApplications';
import ResumeBuilder from './pages/ResumeBuilder';

// ... (rest of imports)

import Dashboard from './pages/Dashboard';
import ChatWindow from './components/ChatWindow';
import AuthService from './services/auth.service';
import { AnimatePresence } from 'framer-motion';



const App = () => {
  const [currentUser, setCurrentUser] = useState(AuthService.getCurrentUser());
  const [activeChat, setActiveChat] = useState(null); // { id, name }
  const navigate = useNavigate();

  useEffect(() => {
    const user = AuthService.getCurrentUser();
    setCurrentUser(user);
  }, []);

  const openChat = (id, name) => {
    setActiveChat({ id, name });
  };

  const logOut = () => {
    AuthService.logout();
    setCurrentUser(undefined);
    setActiveChat(null);
    navigate('/login');
  };

  return (
    <div className="min-h-screen text-slate-200">
      {currentUser && (
        <nav className="glass-card m-4 px-6 py-4 flex items-center justify-between sticky top-4 z-50">
          <Link to="/" className="flex items-center gap-2 text-2xl font-bold text-white">
            <span className="bg-gradient-to-br from-primary to-secondary p-2 rounded-xl">
              <Briefcase className="w-6 h-6" />
            </span>
            JobSphere
          </Link>

          <div className="flex items-center gap-6">
            {!currentUser.roles?.includes('ROLE_RECRUITER') && (
              <>
                <Link to="/jobs" className="hover:text-white transition-colors">Find Jobs</Link>
                <Link to="/saved-jobs" className="hover:text-white transition-colors">Saved Jobs</Link>
                <Link to="/applied-jobs" className="hover:text-white transition-colors">Applied Jobs</Link>
                <Link to="/resume-builder" className="hover:text-white transition-colors">Resume</Link>
              </>
            )}
            {currentUser.roles?.includes('ROLE_RECRUITER') && (
              <>
                <Link to="/recruiter/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
                <Link to="/recruiter/jobs" className="hover:text-white transition-colors">Posted Jobs</Link>
                <Link to="/post-job" className="hover:text-white transition-colors">Post a Job</Link>
                <Link to="/company" className="hover:text-white transition-colors">Company</Link>
              </>
            )}
            {currentUser.roles?.includes('ROLE_ADMIN') && (
              <>
                <Link to="/admin" className="hover:text-white transition-colors">Admin</Link>
                <Link to="/admin/users" className="hover:text-white transition-colors">Users</Link>
                <Link to="/admin/logs" className="hover:text-white transition-colors">Logs</Link>
              </>
            )}
            <Link to="/profile" className="hover:text-white transition-colors">Profile</Link>
            <div className="h-6 w-px bg-glass-border"></div>
            <button className="relative p-2 hover:bg-white/5 rounded-full transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-secondary rounded-full"></span>
            </button>
            <div className="flex items-center gap-4 bg-white/5 p-1 pr-4 rounded-full border border-glass-border">
              <Link to="/profile" className="w-8 h-8 rounded-full bg-primary flex items-center justify-center font-bold text-white no-underline">
                {currentUser.email?.charAt(0)?.toUpperCase() || 'U'}
              </Link>
              <button
                onClick={logOut}
                className="text-gray-400 hover:text-white transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </nav>
      )}

      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile" element={currentUser ? <Profile openChat={openChat} /> : <Navigate to="/login" />} />
        <Route path="/jobs" element={currentUser && !currentUser.roles?.includes('ROLE_RECRUITER') ? <Jobs /> : <Navigate to="/dashboard" />} />
        <Route path="/saved-jobs" element={currentUser && !currentUser.roles?.includes('ROLE_RECRUITER') ? <SavedJobs /> : <Navigate to="/dashboard" />} />
        <Route path="/applied-jobs" element={currentUser && !currentUser.roles?.includes('ROLE_RECRUITER') ? <AppliedJobs /> : <Navigate to="/dashboard" />} />
        <Route path="/resume-builder" element={currentUser && !currentUser.roles?.includes('ROLE_RECRUITER') ? <ResumeBuilder /> : <Navigate to="/dashboard" />} />
        <Route path="/company" element={currentUser?.roles?.includes('ROLE_RECRUITER') ? <CompanyProfile /> : <Navigate to="/login" />} />
        <Route path="/post-job" element={currentUser?.roles?.includes('ROLE_RECRUITER') ? <PostJob /> : <Navigate to="/login" />} />
        <Route path="/recruiter/dashboard" element={currentUser?.roles?.includes('ROLE_RECRUITER') ? <RecruiterDashboard openChat={openChat} /> : <Navigate to="/login" />} />
        <Route path="/recruiter/jobs" element={currentUser?.roles?.includes('ROLE_RECRUITER') ? <PostedJobs /> : <Navigate to="/login" />} />
        <Route path="/recruiter/jobs/:jobId" element={currentUser?.roles?.includes('ROLE_RECRUITER') ? <JobApplications openChat={openChat} /> : <Navigate to="/login" />} />
        <Route path="/admin" element={currentUser?.roles?.includes('ROLE_ADMIN') ? <AdminDashboard /> : <Navigate to="/login" />} />
        <Route path="/admin/users" element={currentUser?.roles?.includes('ROLE_ADMIN') ? <AdminUsers /> : <Navigate to="/login" />} />
        <Route path="/admin/logs" element={currentUser?.roles?.includes('ROLE_ADMIN') ? <AdminLogs /> : <Navigate to="/login" />} />
        <Route
          path="/dashboard"
          element={
            currentUser ? (
              currentUser.roles?.includes('ROLE_RECRUITER') ? (
                <Navigate to="/recruiter/dashboard" />
              ) : (
                <Dashboard />
              )
            ) : (
              <Navigate to="/login" />
            )
          }
        />
      </Routes>
      <AnimatePresence>
        {activeChat && (
          <ChatWindow
            receiverId={activeChat.id}
            receiverName={activeChat.name}
            onClose={() => setActiveChat(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
