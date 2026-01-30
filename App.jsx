import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Globe, Send, Sparkles, ChevronRight, ChevronLeft, 
  CheckCircle, LogOut, MapPin, Loader2, ArrowRight, 
  Calculator, MessageCircle, Zap, ClipboardList, 
  AlertCircle, Trophy, X, Star, Eye, EyeOff, Info,
  Lock, Unlock, DollarSign, BookOpen, FileText, Lightbulb,
  TrendingUp, BarChart, ExternalLink
} from 'lucide-react';

// --- STAGES & CONSTANTS ---
const STAGES = { 
  LANDING: 'LANDING', AUTH: 'AUTH', ONBOARDING: 'ONBOARDING', 
  DASHBOARD: 'DASHBOARD', TASK_CENTER: 'TASK_CENTER'    
};

const FIELDS = ["Computer Science", "Business & Management", "Engineering", "Healthcare", "Creative Arts"];
const ONBOARDING_STEPS = ["Education Level", "Academic Profile", "Study Goals", "Financial Plan", "Readiness & Exams"];

const Modal = ({ title, message, onClose }) => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4">
    <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="bg-white rounded-[2rem] p-8 max-w-sm w-full shadow-2xl text-center">
      <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4"><AlertCircle size={32}/></div>
      <h3 className="text-xl font-black mb-2">{title}</h3>
      <p className="text-slate-500 text-sm font-medium mb-6 leading-relaxed">{message}</p>
      <button onClick={onClose} className="w-full py-4 bg-slate-900 text-white rounded-xl font-black active:scale-95 transition-transform">Correct it</button>
    </motion.div>
  </motion.div>
);

export default function App() {
  const [stage, setStage] = useState(STAGES.LANDING);
  const [step, setStep] = useState(0);
  const [errorModal, setErrorModal] = useState({ show: false, title: '', msg: '' });
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([]);
  
  const [lockedUnis, setLockedUnis] = useState([]); 
  const [finalizedUni, setFinalizedUni] = useState(null); 
  const [tasks, setTasks] = useState([]);
  const [profileStrength, setProfileStrength] = useState(0);
  const [showConverter, setShowConverter] = useState(false);
  const [convertInput, setConvertInput] = useState('');

  const [profile, setProfile] = useState({
    name: '', email: '', password: '', level: '', institution: '', gpa: '', 
    gradYear: '', passedOut: false, field: '', intake: 'Fall 2025',
    budget: 25000, fundingSource: 'Self-Funded', 
    examStatus: 'Not Started', testScore: '', sopStatus: 'Not Started'
  });

  const UNIVERSITY_DATA = [
    { id: 1, name: "Stanford University", category: "Dream", match: 35, location: "USA", tuition: 55000 },
    { id: 2, name: "Georgia Tech", category: "Target", match: 65, location: "USA", tuition: 32000 },
    { id: 3, name: "Arizona State", category: "Safe", match: 92, location: "USA", tuition: 28000 },
    { id: 4, name: "University of Toronto", category: "Target", match: 70, location: "Canada", tuition: 40000 }
  ];

  // Initialize and update tasks based on profile & selection
  useEffect(() => {
    if (finalizedUni) {
      setTasks([
        { id: 1, text: `Submit SOP for ${finalizedUni.name}`, done: profile.sopStatus === 'Ready', tip: "Highlight your unique projects.", link: "https://owl.purdue.edu/owl/job_search_writing/preparing_an_application/statement_of_purpose.html" },
        { id: 2, text: `Upload Transcripts from ${profile.institution}`, done: true, tip: "Must be official scans.", link: "https://www.wes.org/credential-evaluation-services/" },
        { id: 3, text: `Financial Proof for $${finalizedUni.tuition}`, done: false, tip: "Bank balance must cover tuition + living costs.", link: "https://studyabroad.state.gov/financial-considerations" },
        { id: 4, text: `English Proficiency Test`, done: profile.examStatus === 'Completed', tip: "Aim for a high score to unlock Teaching Assistantships.", link: "https://www.ets.org/toefl" }
      ]);
    }
  }, [finalizedUni, profile]);

  // Handle manual task toggle in the Task Center
  const toggleTask = (id) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  useEffect(() => {
    let score = 20;
    if (parseFloat(profile.gpa) > 3.0) score += 20;
    if (profile.examStatus === 'Completed') score += 20;
    if (profile.sopStatus === 'Ready') score += 20;
    if (finalizedUni) score = 100;
    setProfileStrength(Math.min(score, 100));
  }, [profile, finalizedUni]);

  const validateAndNext = () => {
    const showError = (title, msg) => setErrorModal({ show: true, title, msg });

    if (stage === STAGES.AUTH) {
      if (!profile.name.trim()) return showError('Name Required', 'Please enter your full name.');
      if (!/^\S+@gmail\.com$/.test(profile.email)) return showError('Invalid Email', 'Format: user@gmail.com');
      if (profile.password.length < 6) return showError('Weak Password', 'Minimum 6 characters.');
      setStage(STAGES.ONBOARDING); return;
    }

    if (stage === STAGES.ONBOARDING) {
      if (step === 0 && !profile.level) return showError('Missing Level', 'Select High School or Graduate.');
      
      if (step === 1) { // Academic Profile
        if (!/^[a-zA-Z\s]+$/.test(profile.institution)) return showError('Format Error', 'Institution name must be letters only.');
        const gpaNum = parseFloat(profile.gpa);
        if (isNaN(gpaNum) || gpaNum < 0 || gpaNum > 4.0) return showError('Range Error', 'GPA must be 0.0 - 4.0. Use the converter tool if needed.');
        const yr = parseInt(profile.gradYear);
        if (isNaN(yr) || yr < 1990 || yr > 2030) return showError('Range Error', 'Year must be 1990 - 2030.');
      }

      if (step === 2) { // Study Goals
        if (!profile.field) return showError('Compulsory Field', 'Please select a field.');
        const intakeYear = parseInt(profile.intake.split(' ')[1]);
        if (parseInt(profile.gradYear) >= intakeYear) return showError('Timeline Conflict', 'Pass out year must be LESS than intake year.');
      }

      if (step < ONBOARDING_STEPS.length - 1) setStep(step + 1);
      else { setIsAiLoading(true); setTimeout(() => setStage(STAGES.DASHBOARD), 1500); }
    }
  };

  const handleChat = async () => {
    if (!chatInput.trim()) return;
    const userMsg = { role: 'user', content: chatInput };
    setMessages(prev => [...prev, userMsg]);
    const query = chatInput;
    setChatInput('');
    setIsAiLoading(true);

    try {
      const res = await fetch("http://localhost:8000/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          message: query, 
          profile_context: {
             name: profile.name,
             gpa: profile.gpa,
             field: profile.field,
             gradYear: profile.gradYear,
             budget: profile.budget,
             intake: profile.intake,
             institution: profile.institution
          } 
        })
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'ai', content: data.response }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', content: "Backend error. Please ensure main.py is running on port 8000." }]);
    } finally { setIsAiLoading(false); }
  };

  const toggleLock = (uni) => {
    if (lockedUnis.find(u => u.id === uni.id)) {
      setLockedUnis(lockedUnis.filter(u => u.id !== uni.id));
    } else {
      if (lockedUnis.length >= 3) return setErrorModal({ show: true, title: 'Limit Reached', msg: 'You can only lock up to 3 favorites.' });
      setLockedUnis([...lockedUnis, uni]);
    }
  };

  const inputStyle = "w-full p-5 bg-slate-50 border-none rounded-2xl font-bold outline-none transition-all focus:ring-2 focus:ring-indigo-100";

  const renderOnboardingContent = () => {
    switch(step) {
      case 1: return ( // Academic Profile + Converter
        <div className="space-y-4">
          <div className="flex gap-2">
            <input value={profile.gpa} className="flex-1 p-5 bg-slate-50 rounded-2xl font-bold" placeholder="GPA (4.0 Scale)" onChange={e => setProfile({...profile, gpa: e.target.value})} />
            <button onClick={() => setShowConverter(!showConverter)} className="p-5 bg-slate-900 text-white rounded-2xl"><Calculator/></button>
          </div>
          <AnimatePresence>
            {showConverter && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="p-4 bg-indigo-50 rounded-2xl overflow-hidden">
                <p className="text-[10px] font-black text-indigo-400 uppercase mb-2">GPA Converter Tool</p>
                <div className="flex gap-2">
                  <input className="flex-1 p-3 rounded-xl font-bold" placeholder="Enter % or 10-pt scale" onChange={e => setConvertInput(e.target.value)} />
                  <button onClick={() => {
                    const v = parseFloat(convertInput);
                    const res = profile.level === 'High School' ? (v/100)*4 : (v/10)*4;
                    setProfile({...profile, gpa: res.toFixed(2)}); setShowConverter(false);
                  }} className="px-4 bg-indigo-600 text-white rounded-xl text-xs font-black">Convert</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <input value={profile.institution} className={inputStyle} placeholder="Institution (Letters only)" onChange={e => setProfile({...profile, institution: e.target.value})} />
          <div className="flex items-center gap-2 px-2"><input type="checkbox" checked={profile.passedOut} onChange={e => setProfile({...profile, passedOut: e.target.checked})} className="w-5 h-5 accent-slate-900"/><label className="text-sm font-bold text-slate-500">I have passed out</label></div>
          <input value={profile.gradYear} className={inputStyle} placeholder="Graduation Year (YYYY)" maxLength={4} onChange={e => setProfile({...profile, gradYear: e.target.value})} />
        </div>
      );
      case 3: return ( // Financial Plan Slider
        <div className="space-y-8 py-4">
          <div className="space-y-4">
             <div className="flex justify-between items-end">
                <label className="text-xs font-black text-slate-400 uppercase">Yearly Budget (USD)</label>
                <span className="text-2xl font-black text-indigo-600">${parseInt(profile.budget).toLocaleString()}</span>
             </div>
             <input type="range" min="5000" max="100000" step="1000" value={profile.budget} onChange={(e) => setProfile({...profile, budget: e.target.value})} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
             <div className="flex justify-between text-[10px] font-bold text-slate-400"><span>$5,000</span><span>$100,000+</span></div>
          </div>
          <select value={profile.fundingSource} className={inputStyle} onChange={e => setProfile({...profile, fundingSource: e.target.value})}>
            <option>Self-Funded</option><option>Student Loan</option><option>Scholarship Target</option>
          </select>
        </div>
      );
      case 4: return ( // Readiness & Exams
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Exam Readiness</label>
            <select value={profile.examStatus} className={inputStyle} onChange={e => setProfile({...profile, examStatus: e.target.value})}>
              <option>Not Started</option>
              <option value="Preparing">Preparing (Booked test/studying)</option>
              <option value="Completed">Completed (Have final scores)</option>
            </select>
          </div>
          {profile.examStatus === 'Completed' && (
            <input value={profile.testScore} className={inputStyle} placeholder="Enter Score (e.g. 7.5 IELTS)" onChange={e => setProfile({...profile, testScore: e.target.value})} />
          )}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase ml-2">SOP Status</label>
            <select value={profile.sopStatus} className={inputStyle} onChange={e => setProfile({...profile, sopStatus: e.target.value})}>
              <option>Not Started</option>
              <option value="Drafting">Drafting (Outline ready/writing)</option>
              <option value="Ready">Ready (Final version polished)</option>
            </select>
          </div>
        </div>
      );
      default: return null;
    }
  };

  if (stage === STAGES.LANDING) return (
    <div className="h-screen bg-[#f2f2f7] flex items-center justify-center">
      <div className="text-center p-6">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-20 h-20 bg-slate-900 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl"><Sparkles className="text-white" size={40}/></motion.div>
        <h1 className="text-5xl font-black text-slate-900 mb-4 tracking-tighter">Advisor.AI</h1>
        <button onClick={() => setStage(STAGES.AUTH)} className="px-10 py-4 bg-slate-900 text-white rounded-full font-black flex items-center gap-2 mx-auto active:scale-95 transition-transform">Begin Onboarding <ArrowRight size={20}/></button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f2f2f7] font-sans">
      <AnimatePresence>{errorModal.show && <Modal title={errorModal.title} message={errorModal.msg} onClose={() => setErrorModal({ ...errorModal, show: false })} />}</AnimatePresence>

      {(stage === STAGES.AUTH || stage === STAGES.ONBOARDING) ? (
        <div className="min-h-screen flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-[2.5rem] p-10 shadow-2xl">
            <h2 className="text-3xl font-black mb-8">{stage === STAGES.AUTH ? 'Identify Yourself' : ONBOARDING_STEPS[step]}</h2>
            <div className="min-h-[350px] space-y-4">
                {stage === STAGES.AUTH ? (
                  <>
                    <input value={profile.name} className={inputStyle} placeholder="Full Name" onChange={e => setProfile({...profile, name: e.target.value})} />
                    <input value={profile.email} className={inputStyle} placeholder="Email (user@gmail.com)" onChange={e => setProfile({...profile, email: e.target.value})} />
                    <div className="relative">
                      <input type={showPassword ? "text" : "password"} value={profile.password} className={inputStyle} placeholder="Password" onChange={e => setProfile({...profile, password: e.target.value})} />
                      <button onClick={() => setShowPassword(!showPassword)} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400">{showPassword ? <EyeOff/> : <Eye/>}</button>
                    </div>
                  </>
                ) : (
                  <>
                    {step === 0 && ['High School', 'Graduate'].map(l => (
                      <button key={l} onClick={() => setProfile({...profile, level: l})} className={`w-full p-6 rounded-2xl border-2 text-left font-black transition-all ${profile.level === l ? 'border-slate-900 bg-slate-50' : 'border-transparent bg-slate-50'}`}>{l}</button>
                    ))}
                    {step === 2 && (
                      <>
                        <select value={profile.field} className={inputStyle} onChange={e => setProfile({...profile, field: e.target.value})}><option value="">Select Field</option>{FIELDS.map(f => <option key={f}>{f}</option>)}</select>
                        <select value={profile.intake} className={inputStyle} onChange={e => setProfile({...profile, intake: e.target.value})}><option>Fall 2025</option><option>Spring 2026</option></select>
                      </>
                    )}
                    {(step === 1 || step === 3 || step === 4) && renderOnboardingContent()}
                  </>
                )}
            </div>
            <div className="flex gap-3 mt-10">
              {step > 0 && <button onClick={() => setStep(step-1)} className="p-5 bg-slate-100 rounded-2xl text-slate-400"><ChevronLeft/></button>}
              <button onClick={validateAndNext} className="flex-1 py-5 bg-slate-900 text-white rounded-2xl font-black flex items-center justify-center gap-2">
                {isAiLoading ? <Loader2 className="animate-spin" /> : "Continue"} <ChevronRight />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex min-h-screen">
          <aside className="w-72 bg-white border-r p-8 flex flex-col">
             <h2 className="text-2xl font-black mb-10 flex items-center gap-2"><Sparkles className="text-indigo-600" size={24}/> Advisor</h2>
             <div className="space-y-2 flex-1">
                <button onClick={() => setStage(STAGES.DASHBOARD)} className={`w-full p-4 rounded-xl font-bold flex items-center gap-3 transition-all ${stage === STAGES.DASHBOARD ? 'bg-slate-100 text-slate-900' : 'text-slate-400 hover:bg-slate-50'}`}><Globe size={18}/> Discovery</button>
                <button onClick={() => finalizedUni && setStage(STAGES.TASK_CENTER)} className={`w-full p-4 rounded-xl font-bold flex items-center gap-3 transition-all ${stage === STAGES.TASK_CENTER ? 'bg-slate-100 text-slate-900' : 'text-slate-400 hover:bg-slate-50'} ${!finalizedUni && 'opacity-30 cursor-not-allowed'}`}><ClipboardList size={18}/> My Tasks</button>
             </div>
             <button onClick={() => window.location.reload()} className="p-4 font-black text-red-500 flex items-center gap-3 hover:bg-red-50 rounded-xl transition-all"><LogOut size={18}/> Logout</button>
          </aside>

          <main className="flex-1 p-10 overflow-y-auto">
            <header className="flex justify-between items-end mb-10">
                <div><h1 className="text-4xl font-black tracking-tight">Welcome, {profile.name.split(' ')[0]}</h1><p className="text-slate-400 font-bold mt-2 uppercase text-[10px] tracking-[0.2em]">{profile.field} • {profile.intake}</p></div>
                <div className="bg-white p-5 rounded-3xl border flex items-center gap-4 shadow-sm">
                   <div><p className="text-[10px] font-black text-slate-400 uppercase">Profile Strength</p><p className="text-2xl font-black text-indigo-600">{profileStrength}%</p></div>
                   <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600"><Star fill="currentColor"/></div>
                </div>
            </header>

            {stage === STAGES.DASHBOARD && (
              <div className="space-y-12">
                {lockedUnis.length > 0 && (
                  <section>
                    <h2 className="text-lg font-black mb-4 flex items-center gap-2"><Lock size={16}/> Desired List ({lockedUnis.length}/3)</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {lockedUnis.map(uni => (
                        <motion.div layoutId={uni.id} key={uni.id} className="bg-slate-900 text-white p-6 rounded-[2.5rem] relative shadow-lg">
                           <h3 className="text-lg font-black">{uni.name}</h3>
                           <p className="text-xs opacity-50 mb-6">{uni.location}</p>
                           <button onClick={() => setFinalizedUni(uni)} className="w-full py-3 bg-white text-slate-900 rounded-xl font-black text-[10px] uppercase tracking-wider">Finalize Selection</button>
                           <button onClick={() => toggleLock(uni)} className="absolute top-6 right-6 text-white/20 hover:text-white transition-colors"><Unlock size={14}/></button>
                        </motion.div>
                      ))}
                    </div>
                  </section>
                )}

                <section>
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-black">AI Recommendations</h2>
                    <div className="text-[10px] font-black text-slate-400 bg-white px-3 py-1 rounded-full border uppercase">Sorted by Match Score</div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {UNIVERSITY_DATA.map(uni => (
                      <div key={uni.id} className="bg-white p-8 rounded-[2.5rem] border border-transparent hover:border-indigo-100 hover:shadow-xl transition-all group">
                        <div className="flex justify-between items-start mb-6">
                          <span className="text-[10px] font-black uppercase px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full">{uni.category}</span>
                          <button onClick={() => toggleLock(uni)} className={`p-2 rounded-xl transition-all ${lockedUnis.find(u => u.id === uni.id) ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-300'}`}><Lock size={16}/></button>
                        </div>
                        <h3 className="text-2xl font-black mb-1">{uni.name}</h3>
                        <p className="text-sm font-bold text-slate-400 mb-8 flex items-center gap-1"><MapPin size={14}/> {uni.location} • {uni.match}% Match</p>
                        <div className="p-5 bg-slate-50 rounded-2xl mb-8">
                           <div className="flex justify-between items-center"><p className="text-[10px] font-black text-slate-400 uppercase">Yearly Tuition</p><BarChart size={14} className="text-slate-300"/></div>
                           <p className="text-xl font-black text-slate-900 mt-1">${uni.tuition.toLocaleString()}</p>
                        </div>
                        <button onClick={() => setFinalizedUni(uni)} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-xs active:scale-95 transition-all group-hover:bg-indigo-600">Select University</button>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {stage === STAGES.TASK_CENTER && (
              <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                   <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-indigo-50">
                      <div className="flex items-center gap-6 mb-12">
                        <div className="p-6 bg-indigo-600 rounded-3xl text-white shadow-lg"><Trophy size={32}/></div>
                        <div><p className="text-indigo-600 font-black text-xs uppercase tracking-[0.2em] mb-1">Target Institution</p><h2 className="text-4xl font-black tracking-tight">{finalizedUni.name}</h2></div>
                      </div>
                      <div className="space-y-4">
                        {tasks.map(task => (
                          <div key={task.id} className="p-6 bg-slate-50 rounded-[2rem] border border-transparent hover:border-indigo-100 transition-all cursor-pointer" onClick={() => toggleTask(task.id)}>
                             <div className="flex justify-between items-center mb-2">
                               <span className={`font-black ${task.done ? 'text-slate-300 line-through' : 'text-slate-800'}`}>{task.text}</span>
                               {task.done ? <CheckCircle className="text-emerald-500" size={24}/> : <div className="w-6 h-6 border-2 border-slate-200 rounded-full"/>}
                             </div>
                             <div className="flex flex-col gap-2 mt-3 p-3 bg-white/50 rounded-xl border border-slate-100">
                                <div className="flex items-start gap-2">
                                    <Lightbulb size={14} className="text-amber-500 mt-0.5 shrink-0"/>
                                    <p className="text-[11px] text-slate-500 font-bold leading-relaxed"><span className="text-slate-900">Guidance Tip:</span> {task.tip}</p>
                                </div>
                                {task.link && (
                                    <a href={task.link} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="text-[11px] text-indigo-600 font-black flex items-center gap-1 hover:underline mt-1">
                                        Visit Relevant Page <ExternalLink size={10}/>
                                    </a>
                                )}
                             </div>
                          </div>
                        ))}
                      </div>
                   </div>
                </div>
                
                <aside className="space-y-6">
                   <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-xl relative overflow-hidden">
                      <h3 className="text-xl font-black mb-6 flex items-center gap-2"><TrendingUp size={20} className="text-emerald-400"/> Strategic Tips</h3>
                      <ul className="space-y-6">
                         <li className="flex gap-4">
                            <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center shrink-0 font-black text-xs">01</div>
                            <p className="text-xs opacity-70 font-bold leading-relaxed">Early applicants for {profile.intake} have better scholarship chances.</p>
                         </li>
                      </ul>
                   </div>
                </aside>
              </div>
            )}
          </main>

          <button onClick={() => setChatOpen(!chatOpen)} className="fixed bottom-8 right-8 w-16 h-16 bg-slate-900 text-white rounded-full shadow-2xl flex items-center justify-center z-50 hover:scale-110 active:scale-95 transition-all"><MessageCircle size={24}/></button>
          
          <AnimatePresence>
            {chatOpen && (
              <motion.div initial={{ x: 400 }} animate={{ x: 0 }} exit={{ x: 400 }} className="fixed top-0 right-0 h-full w-96 bg-white/95 backdrop-blur-xl shadow-2xl z-[100] p-6 flex flex-col border-l">
                <div className="flex justify-between items-center mb-8">
                    <h3 className="text-xl font-black flex items-center gap-2"><Sparkles className="text-indigo-600" size={20}/> Advisor AI</h3>
                    <button onClick={() => setChatOpen(false)} className="p-2 bg-slate-50 rounded-full hover:bg-slate-200 transition-colors"><X size={18}/></button>
                </div>
                <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
                    {messages.map((m, i) => (
                        <div key={i} className={`p-4 rounded-2xl text-sm font-bold leading-relaxed shadow-sm ${m.role === 'ai' ? 'bg-indigo-50 text-indigo-700 self-start border border-indigo-100' : 'bg-slate-100 text-slate-700 ml-8 border border-slate-200'}`}>{m.content}</div>
                    ))}
                    {isAiLoading && <div className="flex justify-center p-4"><Loader2 className="animate-spin text-indigo-600" size={20}/></div>}
                </div>
                <div className="flex gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-200 focus-within:border-indigo-300 transition-all">
                    <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleChat()} className="flex-1 bg-transparent p-2 font-bold outline-none text-sm placeholder:text-slate-400" placeholder="Type your message..." />
                    <button onClick={handleChat} className="p-4 bg-slate-900 text-white rounded-xl hover:bg-indigo-600 transition-all shadow-md"><Send size={18}/></button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}