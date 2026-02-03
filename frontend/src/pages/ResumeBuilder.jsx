import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import { FileText, Download, Plus, Trash2, User, Briefcase, GraduationCap, Award } from 'lucide-react';

const ResumeBuilder = () => {
    const [personalInfo, setPersonalInfo] = useState(() => {
        const saved = localStorage.getItem('resume_personalInfo');
        return saved ? JSON.parse(saved) : { fullName: '', email: '', phone: '', summary: '', location: '' };
    });

    const [experience, setExperience] = useState(() => {
        const saved = localStorage.getItem('resume_experience');
        return saved ? JSON.parse(saved) : [{ id: 1, company: '', role: '', duration: '', description: '' }];
    });

    const [education, setEducation] = useState(() => {
        const saved = localStorage.getItem('resume_education');
        return saved ? JSON.parse(saved) : [{ id: 1, school: '', degree: '', year: '' }];
    });

    const [skills, setSkills] = useState(() => {
        return localStorage.getItem('resume_skills') || '';
    });

    // Save to localStorage whenever state changes
    React.useEffect(() => {
        localStorage.setItem('resume_personalInfo', JSON.stringify(personalInfo));
    }, [personalInfo]);

    React.useEffect(() => {
        localStorage.setItem('resume_experience', JSON.stringify(experience));
    }, [experience]);

    React.useEffect(() => {
        localStorage.setItem('resume_education', JSON.stringify(education));
    }, [education]);

    React.useEffect(() => {
        localStorage.setItem('resume_skills', skills);
    }, [skills]);

    const handlePersonalInfoChange = (e) => {
        const { name, value } = e.target;
        setPersonalInfo({ ...personalInfo, [name]: value });
    };

    const handleExperienceChange = (id, e) => {
        const { name, value } = e.target;
        const newExperience = experience.map(exp =>
            exp.id === id ? { ...exp, [name]: value } : exp
        );
        setExperience(newExperience);
    };

    const addExperience = () => {
        setExperience([...experience, { id: Date.now(), company: '', role: '', duration: '', description: '' }]);
    };

    const removeExperience = (id) => {
        setExperience(experience.filter(exp => exp.id !== id));
    };

    const handleEducationChange = (id, e) => {
        const { name, value } = e.target;
        const newEducation = education.map(edu =>
            edu.id === id ? { ...edu, [name]: value } : edu
        );
        setEducation(newEducation);
    };

    const addEducation = () => {
        setEducation([...education, { id: Date.now(), school: '', degree: '', year: '' }]);
    };

    const removeEducation = (id) => {
        setEducation(education.filter(edu => edu.id !== id));
    };

    const generatePDF = () => {
        const doc = new jsPDF();

        // Colors
        const primaryColor = [79, 70, 229]; // Indigo-600
        const secondaryColor = [107, 114, 128]; // Gray-500

        let yPos = 20;

        // Header
        doc.setFontSize(24);
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.text(personalInfo.fullName || 'Your Name', 20, yPos);

        yPos += 10;
        doc.setFontSize(10);
        doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
        const contactLine = [personalInfo.email, personalInfo.phone, personalInfo.location]
            .filter(Boolean).join(' | ');
        doc.text(contactLine, 20, yPos);

        if (personalInfo.summary) {
            yPos += 15;
            doc.setFontSize(14);
            doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
            doc.text('PROFESSIONAL SUMMARY', 20, yPos);
            doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
            doc.line(20, yPos + 2, 190, yPos + 2);
            yPos += 10;

            doc.setFontSize(10);
            doc.setTextColor(0);
            const splitSummary = doc.splitTextToSize(personalInfo.summary, 170);
            doc.text(splitSummary, 20, yPos);
            yPos += (splitSummary.length * 5) + 5;
        }

        // Experience
        if (experience.length > 0 && experience[0].company) {
            yPos += 10;
            doc.setFontSize(14);
            doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
            doc.text('EXPERIENCE', 20, yPos);
            doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
            doc.line(20, yPos + 2, 190, yPos + 2);
            yPos += 10;

            experience.forEach(exp => {
                doc.setFontSize(12);
                doc.setTextColor(0);
                doc.setFont('helvetica', 'bold');
                doc.text(exp.role, 20, yPos);

                doc.setFont('helvetica', 'normal');
                doc.setFontSize(10);
                doc.text(`${exp.company} | ${exp.duration}`, 20, yPos + 5);

                if (exp.description) {
                    doc.setTextColor(60);
                    const splitDesc = doc.splitTextToSize(exp.description, 160);
                    doc.text(splitDesc, 20, yPos + 10);
                    yPos += (splitDesc.length * 4) + 15;
                } else {
                    yPos += 15;
                }
            });
        }

        // Education
        if (education.length > 0 && education[0].school) {
            yPos += 5;
            doc.setFontSize(14);
            doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
            doc.text('EDUCATION', 20, yPos);
            doc.line(20, yPos + 2, 190, yPos + 2);
            yPos += 10;

            education.forEach(edu => {
                doc.setFontSize(12);
                doc.setTextColor(0);
                doc.setFont('helvetica', 'bold');
                doc.text(edu.school, 20, yPos);

                doc.setFont('helvetica', 'normal');
                doc.setFontSize(10);
                doc.text(`${edu.degree} | ${edu.year}`, 20, yPos + 5);
                yPos += 15;
            });
        }

        // Skills
        if (skills) {
            yPos += 5;
            doc.setFontSize(14);
            doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
            doc.text('SKILLS', 20, yPos);
            doc.line(20, yPos + 2, 190, yPos + 2);
            yPos += 10;

            doc.setFontSize(10);
            doc.setTextColor(0);
            const skillList = skills.split(',').map(s => s.trim()).join(' • ');
            const splitSkills = doc.splitTextToSize(skillList, 170);
            doc.text(splitSkills, 20, yPos);
        }

        doc.save(`${personalInfo.fullName.replace(/\s+/g, '_')}_Resume.pdf`);
    };

    const handleSave = async () => {
        try {
            const profileData = {
                fullName: personalInfo.fullName,
                phoneNumber: personalInfo.phone,
                bio: personalInfo.summary + (personalInfo.location ? ` | ${personalInfo.location}` : ''),
                skills: skills,
                experience: JSON.stringify(experience),
                education: JSON.stringify(education)
            };
            await ApiService.updateProfile(profileData);
            alert("Resume saved successfully!");
        } catch (error) {
            console.error("Error saving resume", error);
            alert("Failed to save resume backend.");
        }
    };

    return (
        <div className="section-container">
            <header className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-extrabold text-white mb-2">Resume Builder</h1>
                    <p className="text-gray-400">Create a professional resume in minutes</p>
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={handleSave}
                        className="btn-secondary px-6 flex items-center gap-2"
                    >
                        <FileText size={18} /> Save
                    </button>
                    <button
                        onClick={generatePDF}
                        className="btn-primary flex items-center gap-2"
                    >
                        <Download size={18} /> Download PDF
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Form Section */}
                <div className="space-y-8">
                    {/* Personal Info */}
                    <div className="glass-card p-6">
                        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <User className="text-primary" size={20} /> Personal Information
                        </h2>
                        <div className="space-y-4">
                            <div>
                                <label className="text-sm text-gray-400">Full Name</label>
                                <input type="text" name="fullName" value={personalInfo.fullName} onChange={handlePersonalInfoChange} className="input-field w-full mt-1" placeholder="John Doe" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm text-gray-400">Email</label>
                                    <input type="email" name="email" value={personalInfo.email} onChange={handlePersonalInfoChange} className="input-field w-full mt-1" placeholder="john@example.com" />
                                </div>
                                <div>
                                    <label className="text-sm text-gray-400">Phone</label>
                                    <input type="text" name="phone" value={personalInfo.phone} onChange={handlePersonalInfoChange} className="input-field w-full mt-1" placeholder="+1 234 567 890" />
                                </div>
                            </div>
                            <div>
                                <label className="text-sm text-gray-400">Location</label>
                                <input type="text" name="location" value={personalInfo.location} onChange={handlePersonalInfoChange} className="input-field w-full mt-1" placeholder="City, Country" />
                            </div>
                            <div>
                                <label className="text-sm text-gray-400">Professional Summary</label>
                                <textarea name="summary" value={personalInfo.summary} onChange={handlePersonalInfoChange} className="input-field w-full mt-1 min-h-[80px]" placeholder="Brief overview of your career..." />
                            </div>
                        </div>
                    </div>

                    {/* Experience */}
                    <div className="glass-card p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <Briefcase className="text-secondary" size={20} /> Experience
                            </h2>
                            <button onClick={addExperience} className="text-secondary hover:text-white transition-colors">
                                <Plus size={20} />
                            </button>
                        </div>
                        <div className="space-y-6">
                            {experience.map((exp, index) => (
                                <div key={exp.id} className="relative p-4 bg-white/5 rounded-xl border border-glass-border">
                                    <button onClick={() => removeExperience(exp.id)} className="absolute top-2 right-2 text-red-400 hover:text-red-300">
                                        <Trash2 size={16} />
                                    </button>
                                    <div className="grid grid-cols-2 gap-4 mb-3">
                                        <input type="text" name="role" value={exp.role} onChange={(e) => handleExperienceChange(exp.id, e)} className="input-field" placeholder="Job Title" />
                                        <input type="text" name="company" value={exp.company} onChange={(e) => handleExperienceChange(exp.id, e)} className="input-field" placeholder="Company Name" />
                                    </div>
                                    <div className="mb-3">
                                        <input type="text" name="duration" value={exp.duration} onChange={(e) => handleExperienceChange(exp.id, e)} className="input-field w-full" placeholder="Duration (e.g. 2020 - Present)" />
                                    </div>
                                    <textarea name="description" value={exp.description} onChange={(e) => handleExperienceChange(exp.id, e)} className="input-field w-full min-h-[60px]" placeholder="Key achievements..." />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Education */}
                    <div className="glass-card p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <GraduationCap className="text-purple-400" size={20} /> Education
                            </h2>
                            <button onClick={addEducation} className="text-purple-400 hover:text-white transition-colors">
                                <Plus size={20} />
                            </button>
                        </div>
                        <div className="space-y-6">
                            {education.map((edu) => (
                                <div key={edu.id} className="relative p-4 bg-white/5 rounded-xl border border-glass-border">
                                    <button onClick={() => removeEducation(edu.id)} className="absolute top-2 right-2 text-red-400 hover:text-red-300">
                                        <Trash2 size={16} />
                                    </button>
                                    <div className="grid grid-cols-2 gap-4 mb-3">
                                        <input type="text" name="school" value={edu.school} onChange={(e) => handleEducationChange(edu.id, e)} className="input-field" placeholder="School / University" />
                                        <input type="text" name="year" value={edu.year} onChange={(e) => handleEducationChange(edu.id, e)} className="input-field" placeholder="Year" />
                                    </div>
                                    <input type="text" name="degree" value={edu.degree} onChange={(e) => handleEducationChange(edu.id, e)} className="input-field w-full" placeholder="Degree / Certificate" />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Skills */}
                    <div className="glass-card p-6">
                        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <Award className="text-green-400" size={20} /> Skills
                        </h2>
                        <textarea
                            value={skills}
                            onChange={(e) => setSkills(e.target.value)}
                            className="input-field w-full min-h-[80px]"
                            placeholder="Java, React, Team Leadership, Communication (comma separated)"
                        />
                    </div>
                </div>

                {/* Preview Section - Sticky */}
                <div className="hidden lg:block">
                    <div className="sticky top-8 glass-card p-8 min-h-[800px] bg-white text-gray-900 font-sans">
                        {/* Live Preview simulating PDF look */}
                        <div className="text-center border-b-2 border-gray-200 pb-6 mb-6">
                            <h1 className="text-3xl font-bold text-indigo-700 uppercase tracking-widest">{personalInfo.fullName || 'YOUR NAME'}</h1>
                            <p className="text-gray-600 mt-2 text-sm">
                                {[personalInfo.email, personalInfo.phone, personalInfo.location].filter(Boolean).join(' | ')}
                            </p>
                        </div>

                        {personalInfo.summary && (
                            <div className="mb-6">
                                <h3 className="text-lg font-bold text-indigo-700 border-b border-gray-300 mb-3 pb-1">PROFESSIONAL SUMMARY</h3>
                                <p className="text-gray-700 text-sm leading-relaxed">{personalInfo.summary}</p>
                            </div>
                        )}

                        {experience.some(e => e.company) && (
                            <div className="mb-6">
                                <h3 className="text-lg font-bold text-indigo-700 border-b border-gray-300 mb-3 pb-1">EXPERIENCE</h3>
                                <div className="space-y-4">
                                    {experience.filter(e => e.company).map(exp => (
                                        <div key={exp.id}>
                                            <div className="flex justify-between items-baseline mb-1">
                                                <h4 className="font-bold text-gray-800">{exp.role}</h4>
                                                <span className="text-xs text-gray-500 font-medium">{exp.duration}</span>
                                            </div>
                                            <p className="text-sm text-gray-600 font-semibold mb-1">{exp.company}</p>
                                            <p className="text-sm text-gray-700 whitespace-pre-wrap">{exp.description}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {education.some(e => e.school) && (
                            <div className="mb-6">
                                <h3 className="text-lg font-bold text-indigo-700 border-b border-gray-300 mb-3 pb-1">EDUCATION</h3>
                                <div className="space-y-4">
                                    {education.filter(e => e.school).map(edu => (
                                        <div key={edu.id}>
                                            <div className="flex justify-between items-baseline mb-1">
                                                <h4 className="font-bold text-gray-800">{edu.school}</h4>
                                                <span className="text-xs text-gray-500 font-medium">{edu.year}</span>
                                            </div>
                                            <p className="text-sm text-gray-700">{edu.degree}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {skills && (
                            <div>
                                <h3 className="text-lg font-bold text-indigo-700 border-b border-gray-300 mb-3 pb-1">SKILLS</h3>
                                <div className="flex flex-wrap gap-2 text-sm text-gray-700">
                                    {skills.split(',').map((skill, i) => (
                                        <span key={i} className="bg-gray-100 px-2 py-1 rounded text-gray-800 font-medium">
                                            {skill.trim()}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResumeBuilder;
