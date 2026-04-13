import React, { useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, Languages, Activity, AlertCircle, Volume2, ShieldCheck, ChevronRight, LogOut, User as UserIcon, Loader2 } from 'lucide-react';
import Auth from './components/Auth';

// --- Components ---

const Navbar = ({ user, onLogout }) => {
  const [showPricingModal, setShowPricingModal] = useState(false);

  return (
    <>
      <nav className="p-6 flex justify-between items-center max-w-7xl mx-auto w-full relative z-50">
        <div className="flex items-center space-x-2 cursor-pointer" onClick={() => window.location.reload()}>
          <div className="w-10 h-10 bg-premium-gradient rounded-xl flex items-center justify-center premium-shadow">
            <Activity className="text-white" size={24} />
          </div>
          <span className="text-2xl font-bold tracking-tight">Medico<span className="text-premium-primary">Audit</span></span>
        </div>
        <div className="hidden md:flex space-x-8 text-white/60">
          <button onClick={() => alert("MedicoAudit uses AI to parse your bill images, compare items against Indian medical price benchmarks, and detect duplicates using fuzzy matching logic.")} className="hover:text-white transition-colors cursor-pointer">How it works</button>
          <button className="hover:text-white transition-colors cursor-pointer" onClick={() => setShowPricingModal(true)}>Pricing Data</button>
          <button className="hover:text-white transition-colors cursor-pointer" onClick={() => alert("Transparency is our core mission. We help you identify potential overcharging and billing errors.")}>Transparency</button>
        </div>
        <div className="flex items-center space-x-4">
          {user && (
            <div className="flex items-center space-x-3 bg-white/5 px-4 py-2 rounded-full border border-white/10">
              <UserIcon size={16} className="text-premium-primary" />
              <span className="text-sm font-medium">{user.name}</span>
              <button 
                onClick={onLogout}
                className="hover:text-red-400 transition-colors ml-2 border-l border-white/10 pl-3"
              >
                <LogOut size={16} />
              </button>
            </div>
          )}
          {!user && (
            <button className="px-5 py-2 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 transition-all font-medium cursor-pointer">
              Contact Support
            </button>
          )}
        </div>
      </nav>

      <AnimatePresence>
        {showPricingModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="glass-card max-w-2xl w-full p-8 space-y-6 relative border-premium-primary/20"
            >
              <button 
                onClick={() => setShowPricingModal(false)}
                className="absolute top-4 right-4 text-white/40 hover:text-white"
              >
                ✕
              </button>
              <h3 className="text-2xl font-bold">Standard Price Benchmarks (India)</h3>
              <p className="text-white/60">We compare your bill against these standard ranges for major Indian cities.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-2">
                {[
                  { name: "Consultation (Specialist)", range: "₹800 - ₹2,500" },
                  { name: "Room Rent (Private)", range: "₹6,000 - ₹12,000 / day" },
                  { name: "CBC Blood Test", range: "₹300 - ₹600" },
                  { name: "MRI Brain", range: "₹5,000 - ₹12,000" },
                  { name: "Appendectomy", range: "₹40,000 - ₹1,20,000" },
                  { name: "Normal Delivery", range: "₹30,000 - ₹1,00,000" },
                ].map((item, i) => (
                  <div key={i} className="bg-white/5 p-4 rounded-xl border border-white/5 flex justify-between items-center">
                    <span className="text-sm font-medium">{item.name}</span>
                    <span className="text-premium-secondary font-bold text-sm tracking-tight">{item.range}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-white/30 italic font-medium">Prices are updated based on 2024 healthcare inflation trends in India.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

const LanguageSelector = ({ currentLang, setLang }) => {
  const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'Hindi (हिंदी)' },
    { code: 'ta', name: 'Tamil (தமிழ்)' }
  ];

  return (
    <div className="flex bg-white/5 p-1 rounded-lg border border-white/10">
      {languages.map((lang) => (
        <button
          key={lang.code}
          onClick={() => setLang(lang.code)}
          className={`px-4 py-1.5 rounded-md text-sm transition-all ${
            currentLang === lang.code ? 'bg-premium-primary text-white shadow-lg' : 'text-white/40 hover:text-white'
          }`}
        >
          {lang.name}
        </button>
      ))}
    </div>
  );
};

// --- Voice Assistant Component ---

const VoiceAssistant = ({ context }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([{ role: 'ai', text: 'Hello! I am your MedicoAudit assistant. How can I help you today?' }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const resp = await axios.post(`http://127.0.0.1:5000/api/chat`, { message: userMsg, context }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(prev => [...prev, { role: 'ai', text: resp.data.response }]);
    } catch (err) {
      console.error("Chat Error:", err);
      const errorMsg = err.response?.data?.error || err.message || "Connection lost";
      setMessages(prev => [...prev, { role: 'ai', text: `Diagnostic Error: ${errorMsg}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-8 right-8 z-[200]">
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="glass-card w-80 h-96 mb-4 flex flex-col overflow-hidden border-premium-primary/40 shadow-2xl"
          >
            <div className="p-4 bg-premium-primary/10 border-b border-white/5 flex justify-between items-center">
              <span className="font-bold flex items-center gap-2">
                <Activity size={16} className="text-premium-primary" />
                AI Assistant
              </span>
              <button onClick={() => setIsOpen(false)} className="text-white/40 hover:text-white">✕</button>
            </div>
            <div className="flex-grow overflow-y-auto p-4 space-y-4 scrollbar-hide">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm ${
                    m.role === 'user' ? 'bg-premium-primary text-white' : 'bg-white/5 text-white/80 border border-white/5'
                  }`}>
                    {m.text}
                  </div>
                </div>
              ))}
              {loading && <Loader2 className="animate-spin text-premium-primary mx-auto" size={16} />}
            </div>
            <form onSubmit={handleSend} className="p-4 bg-white/5 border-t border-white/5 flex gap-2">
              <input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me anything..."
                className="flex-grow bg-transparent text-sm focus:outline-none"
              />
              <button type="submit" className="text-premium-primary hover:scale-110 transition-transform">
                <ChevronRight size={20} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-16 h-16 bg-premium-gradient rounded-3xl flex items-center justify-center text-white shadow-xl hover:scale-110 transition-transform group"
      >
        <Volume2 className={isOpen ? "hidden" : "block"} size={32} />
        <span className={isOpen ? "block font-bold" : "hidden"}>HI!</span>
      </button>
    </div>
  );
};

// --- Extra Components ---

const InfoModal = ({ isOpen, onClose, title, content }) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      >
        <motion.div 
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="glass-card max-w-2xl w-full p-8 space-y-6 relative"
        >
          <button onClick={onClose} className="absolute top-4 right-4 text-white/40 hover:text-white">✕</button>
          <h3 className="text-2xl font-bold">{title}</h3>
          <div className="text-white/60 leading-relaxed whitespace-pre-line">{content}</div>
          <button onClick={onClose} className="glow-btn px-6 py-2 rounded-xl text-sm">Close</button>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);
  const [activeTab, setActiveTab] = useState('bill'); // bill, report, insurance
  const [file, setFile] = useState(null);
  const [policyFile, setPolicyFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [language, setLanguage] = useState('en');
  const [infoModal, setInfoModal] = useState({ open: false, title: '', content: '' });

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setResult(null);
  };

  const openInfo = (title, content) => setInfoModal({ open: true, title, content });

  const handleFileChange = (e, type = 'file') => {
    if (e.target.files && e.target.files[0]) {
      if (type === 'policy') setPolicyFile(e.target.files[0]);
      else setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);

    const formData = new FormData();
    const token = localStorage.getItem('token');

    try {
      let endpoint = '/api/analyze';
      if (activeTab === 'bill') {
        formData.append('bill', file);
        endpoint = '/api/analyze';
      } else if (activeTab === 'report') {
        formData.append('report', file);
        endpoint = '/api/analyze-report';
      } else if (activeTab === 'insurance') {
        if (!policyFile) throw new Error("Please upload your policy PDF first.");
        formData.append('bill', file);
        formData.append('policy', policyFile);
        endpoint = '/api/audit-insurance';
      }

      const resp = await axios.post(`http://127.0.0.1:5000${endpoint}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResult(resp.data);
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Operation failed.");
    } finally {
      setLoading(false);
    }
  };

  const speak = (text) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voiceLang = language === 'en' ? 'en-IN' : language === 'hi' ? 'hi-IN' : 'ta-IN';
    utterance.lang = voiceLang;
    utterance.rate = 0.85; 
    
    // Voices might load async
    const voices = window.speechSynthesis.getVoices();
    let selectedVoice = voices.find(v => v.lang.includes(voiceLang) && v.name.includes('Google'));
    if (!selectedVoice) selectedVoice = voices.find(v => v.lang.startsWith(language));
    if (selectedVoice) utterance.voice = selectedVoice;

    window.speechSynthesis.speak(utterance);
  };

  const getTranslatedSummary = () => {
    if (!result) return "";
    return language === 'hi' ? result.Summary_Hindi : language === 'ta' ? result.Summary_Tamil : result.Summary;
  };

  const getTranslatedSuggestions = () => {
    if (!result) return [];
    return language === 'hi' ? result.Suggestions_Hindi : language === 'ta' ? result.Suggestions_Tamil : result.Suggestions;
  };

  return (
    <div className="min-h-screen text-white font-sans selection:bg-premium-primary selection:text-white">
      {!user ? (
        <Auth onLogin={setUser} />
      ) : (
        <div className="relative z-10 flex flex-col min-h-screen">
          <Navbar user={user} onLogout={handleLogout} />

          <main className="flex-grow max-w-7xl mx-auto px-6 py-12 w-full">
            {/* Feature Tabs */}
            <div className="flex justify-center mb-16">
              <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10">
                {[
                  { id: 'bill', name: 'Bill Audit', icon: FileText },
                  { id: 'report', name: 'Lab Decoder', icon: Activity },
                  { id: 'insurance', name: 'Policy Audit', icon: ShieldCheck }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => { setActiveTab(tab.id); setResult(null); setFile(null); }}
                    className={`flex items-center space-x-2 px-6 py-3 rounded-xl transition-all ${
                      activeTab === tab.id ? 'bg-premium-gradient text-white shadow-lg' : 'text-white/40 hover:text-white'
                    }`}
                  >
                    <tab.icon size={18} />
                    <span className="font-bold text-sm tracking-wide">{tab.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <AnimatePresence mode="wait">
              {!result ? (
                <motion.div 
                  key="upload-view"
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                  className="flex flex-col items-center text-center space-y-12 mt-4"
                >
                  <div className="space-y-6 max-w-3xl">
                    <h1 className="text-6xl md:text-7xl font-bold tracking-tight leading-tight font-outfit">
                      {activeTab === 'bill' ? "Stop Overpaying For" : activeTab === 'report' ? "Decode Your Lab" : "Max Your Insurance"} <br/>
                      <span className="text-gradient">
                        {activeTab === 'bill' ? "Healthcare Bills." : activeTab === 'report' ? "Test Results." : "Claim Coverage."}
                      </span>
                    </h1>
                  </div>

                  <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                    <div className="glass-card p-12 border-white/5 group relative">
                      <input type="file" id="main-upload" className="hidden" onChange={(e) => handleFileChange(e)} />
                      <label htmlFor="main-upload" className="cursor-pointer flex flex-col items-center space-y-6">
                        <div className="w-20 h-20 bg-premium-primary/10 rounded-3xl flex items-center justify-center text-premium-primary group-hover:scale-110 transition-transform">
                          <Upload size={40} />
                        </div>
                        <h3 className="text-2xl font-bold">{file ? file.name : `Upload ${activeTab === 'insurance' ? 'Medical Bill' : 'Document'}`}</h3>
                      </label>
                    </div>

                    {activeTab === 'insurance' && (
                      <div className="glass-card p-12 border-premium-secondary/20 relative group">
                        <input type="file" id="policy-upload" className="hidden" onChange={(e) => handleFileChange(e, 'policy')} />
                        <label htmlFor="policy-upload" className="cursor-pointer flex flex-col items-center space-y-6">
                          <div className="w-20 h-20 bg-premium-secondary/10 rounded-3xl flex items-center justify-center text-premium-secondary group-hover:scale-110 transition-transform">
                            <ShieldCheck size={40} />
                          </div>
                          <h3 className="text-2xl font-bold">{policyFile ? policyFile.name : "Upload Policy PDF"}</h3>
                        </label>
                      </div>
                    )}

                    {activeTab !== 'insurance' && (
                      <div className="text-left space-y-4 p-8">
                        <div className="flex items-start gap-4">
                          <div className="w-10 h-10 shrink-0 bg-white/5 rounded-xl flex items-center justify-center text-premium-primary border border-white/5">1</div>
                          <p className="text-white/50 text-sm">Upload your medical {activeTab === 'bill' ? 'bill' : 'report'} directly.</p>
                        </div>
                        <div className="flex items-start gap-4">
                          <div className="w-10 h-10 shrink-0 bg-white/5 rounded-xl flex items-center justify-center text-premium-primary border border-white/5">2</div>
                          <p className="text-white/50 text-sm">Gemini 2.0 AI analyzes all medical terms instantly.</p>
                        </div>
                        <div className="flex items-start gap-4">
                          <div className="w-10 h-10 shrink-0 bg-white/5 rounded-xl flex items-center justify-center text-premium-primary border border-white/5">3</div>
                          <p className="text-white/50 text-sm">Get clear insights in English, Hindi, or Tamil.</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-center space-y-6 w-full">
                    {error && <div className="text-red-400 bg-red-400/10 px-6 py-3 rounded-2xl border border-red-400/20 font-bold">{error}</div>}
                    <button 
                      onClick={handleUpload} disabled={!file || loading}
                      className={`glow-btn px-12 py-5 rounded-2xl text-xl flex items-center space-x-3 transition-all ${(!file || loading) ? 'opacity-40 grayscale pointer-events-none' : ''}`}
                    >
                      {loading ? <><Loader2 className="animate-spin" size={24} /><span>Processing...</span></> : <><span>Run AI Diagnostic</span><ChevronRight size={24} /></>}
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="result-view" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  className="space-y-10 pb-20"
                >
                  <div className="flex flex-col md:flex-row justify-between gap-6 border-b border-white/10 pb-8">
                    <div className="space-y-2">
                       <div className="flex items-center space-x-3 text-premium-primary">
                        <Activity size={20} />
                        <span className="text-sm font-bold uppercase tracking-[0.2em]">{activeTab} Result</span>
                      </div>
                      <h2 className="text-5xl font-bold font-outfit">{result.Hospital_Name || result.Report_Type || "Analysis Complete"}</h2>
                    </div>
                    <LanguageSelector currentLang={language} setLang={setLanguage} />
                  </div>

                  {activeTab === 'bill' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      <div className="lg:col-span-2 space-y-8">
                        <section className="glass-card p-10 space-y-6">
                          <div className="flex justify-between">
                            <h3 className="text-2xl font-bold">Audit Summary</h3>
                            <button onClick={() => speak(language === 'hi' ? result.Summary_Hindi : language === 'ta' ? result.Summary_Tamil : result.Summary)} className="p-3 bg-premium-primary/10 rounded-xl text-premium-primary transition-all active:scale-95"><Volume2 size={24} /></button>
                          </div>
                          <p className="text-xl text-white/80 leading-relaxed">
                            {language === 'hi' ? result.Summary_Hindi : language === 'ta' ? result.Summary_Tamil : result.Summary}
                          </p>
                        </section>
                        <div className="space-y-4">
                          {result.items?.map((item, idx) => (
                            <div key={idx} className={`glass-card p-6 border-l-4 ${item.flagged ? 'border-red-500' : 'border-premium-primary'}`}>
                              <div className="flex justify-between items-start">
                                <div className="space-y-1">
                                  <p className="font-bold text-lg">{item.name}</p>
                                  <p className="text-sm text-white/40">{item.explanation}</p>
                                </div>
                                <span className="font-bold text-xl">₹{item.total_price}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="glass-card p-8 h-fit sticky top-8 space-y-6">
                        <div className="text-center p-6 bg-white/5 rounded-2xl border border-white/10">
                          <p className="text-xs text-white/40 uppercase font-bold tracking-widest mb-1">Total Amount</p>
                          <p className="text-5xl font-bold text-gradient">₹{result.Total_Amount}</p>
                        </div>
                        <div className="space-y-4">
                          <h4 className="font-bold text-sm uppercase text-white/40">AI Suggestions</h4>
                          {(language === 'hi' ? result.Suggestions_Hindi : language === 'ta' ? result.Suggestions_Tamil : result.Suggestions)?.map((s, i) => (
                            <div key={i} className="text-sm border-l border-premium-primary pl-4 py-1">{s}</div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'report' && (
                    <div className="space-y-8">
                      <section className="glass-card p-10 bg-premium-secondary/5 border-premium-secondary/20">
                        <h3 className="text-2xl font-bold mb-4">Diagnostic Summary</h3>
                        <p className="text-xl leading-relaxed text-white/80">{result.Executive_Summary?.en || result.Executive_Summary}</p>
                      </section>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {result.Values?.map((v, i) => (
                          <div key={i} className="glass-card p-6 border border-white/5 space-y-4">
                            <div className="flex justify-between items-center border-b border-white/5 pb-3">
                              <span className="font-bold">{v.name}</span>
                              <span className={`text-xs font-bold px-2 py-1 rounded-full ${v.status === 'Normal' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                                {v.status}
                              </span>
                            </div>
                            <div className="flex justify-between items-end">
                              <div>
                                <p className="text-3xl font-bold">{v.value}</p>
                                <p className="text-xs text-white/40">Range: {v.range} {v.unit}</p>
                              </div>
                            </div>
                            <p className="text-xs text-white/50 italic leading-relaxed">{v.insight}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeTab === 'insurance' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      <div className="lg:col-span-2 space-y-8">
                        <div className="glass-card p-10 border-premium-accent/20 bg-premium-accent/5">
                          <h3 className="text-2xl font-bold mb-6">Coverage Audit</h3>
                          <div className="space-y-4">
                            {result.Coverage_Audit?.map((c, i) => (
                              <div key={i} className="flex items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/5">
                                <div className="w-8 h-8 rounded-full bg-premium-accent/10 flex items-center justify-center text-premium-accent">✓</div>
                                <p className="text-sm font-medium">{c}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="glass-card p-10 border-red-500/20 bg-red-500/5">
                          <h3 className="text-2xl font-bold text-red-400 mb-6">Expected Reductions</h3>
                          <div className="space-y-4">
                            {result.Rejected_Items?.map((r, i) => (
                              <div key={i} className="flex items-center justify-between p-4 border-b border-white/5 last:border-0">
                                <span className="font-bold">{r.name || r}</span>
                                <span className="text-red-400 text-sm">{r.reason || "Policy Exclusion"}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="glass-card p-8 h-fit sticky top-8 space-y-8">
                        <div className="text-center space-y-2">
                          <p className="text-xs font-bold text-white/40 uppercase tracking-widest">Estimated Patient Share</p>
                          <p className="text-6xl font-bold text-red-400 font-outfit">₹{result.Estimated_Owner_Share}</p>
                        </div>
                        <div className="space-y-4">
                          <h4 className="font-bold text-sm text-white/40">Audit Insight</h4>
                          <p className="text-sm leading-relaxed text-white/60">{result.Suggestions?.[0]}</p>
                        </div>
                        <button className="w-full py-4 bg-premium-accent rounded-xl font-bold shadow-lg shadow-premium-accent/20">Review Plan Details</button>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-center pt-8">
                    <button onClick={() => setResult(null)} className="px-12 py-4 rounded-xl border border-white/10 hover:bg-white/5 font-bold transition-all">Back to Upload</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </main>

          <footer className="py-12 border-t border-white/5 mt-20">
            <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
              <div className="flex items-center space-x-3">
                <Activity size={24} className="text-premium-primary" />
                <span className="text-xl font-bold tracking-tight">Medico<span className="text-premium-primary">Audit</span></span>
              </div>
              <div className="flex space-x-10 text-sm font-medium text-white/30">
                <button onClick={() => openInfo("Privacy", "Your medical data is encrypted.")} className="hover:text-white">Privacy</button>
                <button onClick={() => openInfo("Terms", "Informational use only.")} className="hover:text-white">Terms</button>
                <button onClick={() => openInfo("Contact", "support@medicoaudit.in")} className="hover:text-white">Contact</button>
              </div>
              <p className="text-sm text-white/20">© 2024 MedicoAudit.</p>
            </div>
          </footer>

          <InfoModal isOpen={infoModal.open} onClose={() => setInfoModal({ ...infoModal, open: false })} title={infoModal.title} content={infoModal.content} />
          
          <VoiceAssistant context={result} />
        </div>
      )}
    </div>
  );
}

export default App;
