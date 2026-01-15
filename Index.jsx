import React, { useState, useEffect, useMemo } from 'react';
import { 
  Sun, Moon, Music, MapPin, Mic2, Calendar, 
  ChevronRight, Languages, Calculator, BrainCircuit,
  Globe, Info, Search, Send, Loader2
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, onSnapshot, query } from 'firebase/firestore';

// --- Configuration ---
const apiKey = ""; // Environment provided key
const appId = typeof __app_id !== 'undefined' ? __app_id : 'the-avenue-music-hub';

// --- Mock Data for Lower Mainland ---
const CONCERTS = [
  { id: 1, artist: "The Offspring", venue: "Rogers Arena", date: "Jan 24, 2026", city: "Vancouver", genre: "Punk Rock" },
  { id: 2, artist: "Men I Trust", venue: "Vogue Theatre", date: "Jan 17, 2026", city: "Vancouver", genre: "Indie" },
  { id: 3, artist: "Dean Lewis", venue: "Orpheum Theatre", date: "Jan 20, 2026", city: "Vancouver", genre: "Pop" },
  { id: 4, artist: "Megadeth", venue: "Rogers Forum", date: "Feb 17, 2026", city: "Abbotsford", genre: "Metal" },
  { id: 5, artist: "Surrey Schools Jazz Fest", venue: "Bell Performing Arts Centre", date: "Feb 20, 2026", city: "Surrey", genre: "Jazz" }
];

const STUDIOS = [
  { name: "Armoury Studios", location: "Kitsilano, Vancouver", specialty: "World-class Tracking" },
  { name: "Monarch Studios", location: "Mount Pleasant, Vancouver", specialty: "Analog/Digital Hybrid" },
  { name: "Digital Sound Magic", location: "Burnaby", specialty: "Audio Production & Design" },
  { name: "Warehouse Studio", location: "Gastown, Vancouver", specialty: "High-end Mixing" }
];

const CONTENT = {
  en: {
    title: "The Avenue",
    subtitle: "Lower Mainland Music Intelligence",
    hero: "Pressurizing Voids into Sonic Truth.",
    concerts: "Live Concerts",
    studios: "Premier Studios",
    professor: "The Professor's Music Compounding Suite",
    professorDesc: "Solve complex musical equations and signal processing logic.",
    promptPlaceholder: "Ask the Professor about compounding frequencies or logic...",
    mode: "Toggle Theme",
    lang: "Français",
    location: "British Columbia, Canada"
  },
  fr: {
    title: "The Avenue",
    subtitle: "Intelligence Musicale de la Basse-Terre",
    hero: "Pressuriser les Vides en Vérités Sonores.",
    concerts: "Concerts en Direct",
    studios: "Studios de Premier Plan",
    professor: "Suite de Composition du Professeur",
    professorDesc: "Résolvez des équations musicales complexes et la logique du signal.",
    promptPlaceholder: "Demandez au professeur les fréquences ou la logique...",
    mode: "Changer de Thème",
    lang: "English",
    location: "Colombie-Britannique, Canada"
  }
};

export default function App() {
  const [isDark, setIsDark] = useState(true);
  const [lang, setLang] = useState('en');
  const [user, setUser] = useState(null);
  const [professorPrompt, setProfessorPrompt] = useState("");
  const [professorResponse, setProfessorResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  const t = CONTENT[lang];

  // --- Logic Processing for Music Professor ---
  const callProfessor = async () => {
    if (!professorPrompt) return;
    setLoading(true);
    
    const systemPrompt = `You are a professional Music Professor and Sound Engineer. 
    A user provides a musical or logical query. 
    Logic Rule: "True is True and only True. False False is True. Never False." 
    Focus on mathematical compounding solutions (e.g., Fibonacci-based BPM scales, frequency ratios, reverb decay math) specifically for the British Columbia music scene. 
    Keep responses academic, precise, and professional.`;

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: professorPrompt }] }],
          systemInstruction: { parts: [{ text: systemPrompt }] }
        })
      });

      const result = await response.json();
      setProfessorResponse(result.candidates?.[0]?.content?.parts?.[0]?.text || "The void remains unfilled.");
    } catch (error) {
      setProfessorResponse("Connection to the intelligence hub failed. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 ${isDark ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900'}`}>
      
      {/* Navigation */}
      <nav className={`fixed w-full z-50 backdrop-blur-md border-b ${isDark ? 'border-zinc-800 bg-zinc-950/70' : 'border-zinc-200 bg-white/70'}`}>
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 group cursor-pointer">
            <div className="p-2 bg-indigo-600 rounded-lg group-hover:rotate-12 transition-transform">
              <Music className="text-white w-5 h-5" />
            </div>
            <span className="font-bold text-xl tracking-tighter">{t.title} <span className="text-indigo-500 italic">Hub</span></span>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setLang(lang === 'en' ? 'fr' : 'en')}
              className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium border ${isDark ? 'border-zinc-700 hover:bg-zinc-800' : 'border-zinc-300 hover:bg-zinc-100'}`}
            >
              <Languages size={16} />
              {lang.toUpperCase()}
            </button>
            <button 
              onClick={() => setIsDark(!isDark)}
              className={`p-2 rounded-full border ${isDark ? 'border-zinc-700 hover:bg-zinc-800' : 'border-zinc-300 hover:bg-zinc-100'}`}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="pt-32 pb-16 px-6 overflow-hidden relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-indigo-600/10 blur-[120px] rounded-full -z-10" />
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 text-indigo-500 text-sm font-semibold mb-6 border border-indigo-500/20">
            <Globe size={14} /> {t.location}
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6 max-w-4xl mx-auto leading-tight">
            {t.hero}
          </h1>
          <p className={`text-lg md:text-xl max-w-2xl mx-auto ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
            The professional nexus for vectorizing sonic voids. True is True. Logic is Sound.
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 pb-24 space-y-24">
        
        {/* Professor Section */}
        <section className={`rounded-3xl p-8 border ${isDark ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-zinc-200 shadow-xl'}`}>
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-amber-500 rounded-2xl">
              <BrainCircuit className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{t.professor}</h2>
              <p className={isDark ? 'text-zinc-400' : 'text-zinc-500'}>{t.professorDesc}</p>
            </div>
          </div>

          <div className="relative">
            <textarea 
              value={professorPrompt}
              onChange={(e) => setProfessorPrompt(e.target.value)}
              placeholder={t.promptPlaceholder}
              className={`w-full h-32 p-4 rounded-xl border focus:ring-2 focus:ring-indigo-500 outline-none resize-none transition-all ${
                isDark ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-zinc-50 border-zinc-200 text-zinc-900'
              }`}
            />
            <button 
              onClick={callProfessor}
              disabled={loading}
              className="absolute bottom-4 right-4 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" /> : <Send size={18} />}
              Execute
            </button>
          </div>

          {professorResponse && (
            <div className={`mt-6 p-6 rounded-xl border animate-in fade-in slide-in-from-top-2 ${
              isDark ? 'bg-indigo-500/5 border-indigo-500/20' : 'bg-indigo-50 border-indigo-100'
            }`}>
              <div className="flex items-center gap-2 mb-2 text-indigo-500 font-mono text-sm uppercase tracking-widest">
                <Calculator size={14} /> Solution Output
              </div>
              <div className="prose prose-invert max-w-none">
                <p className="whitespace-pre-wrap font-serif italic text-lg leading-relaxed">
                  "{professorResponse}"
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Concerts & Studios Grid */}
        <div className="grid md:grid-cols-2 gap-12">
          
          {/* Concerts */}
          <section>
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-3xl font-bold flex items-center gap-3">
                <Calendar className="text-indigo-500" /> {t.concerts}
              </h3>
              <span className="text-zinc-500 text-sm">2026 Season</span>
            </div>
            <div className="space-y-4">
              {CONCERTS.map(concert => (
                <div key={concert.id} className={`group p-5 rounded-2xl border transition-all hover:scale-[1.02] ${
                  isDark ? 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-600' : 'bg-white border-zinc-100 shadow-md'
                }`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-lg group-hover:text-indigo-400 transition-colors">{concert.artist}</h4>
                      <p className="text-zinc-500 flex items-center gap-1 text-sm mt-1">
                        <MapPin size={12} /> {concert.venue}, {concert.city}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="block font-mono text-sm text-indigo-500 font-bold">{concert.date}</span>
                      <span className="text-[10px] uppercase tracking-tighter text-zinc-500">{concert.genre}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Studios */}
          <section>
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-3xl font-bold flex items-center gap-3">
                <Mic2 className="text-indigo-500" /> {t.studios}
              </h3>
              <button className="text-indigo-500 text-sm hover:underline">View Map</button>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {STUDIOS.map((studio, idx) => (
                <div key={idx} className={`p-5 rounded-2xl border flex items-center gap-4 ${
                  isDark ? 'bg-zinc-900/40 border-zinc-800' : 'bg-white border-zinc-100 shadow-md'
                }`}>
                  <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                    <Info size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold">{studio.name}</h4>
                    <p className="text-zinc-500 text-sm">{studio.location} • <span className="text-indigo-500/80 italic">{studio.specialty}</span></p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

      </main>

      <footer className={`py-12 px-6 border-t ${isDark ? 'border-zinc-900 text-zinc-600' : 'border-zinc-200 text-zinc-400'}`}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-sm">
            © 2026 The Avenue Music Hub. Vectorizing the lower mainland since inception.
          </p>
          <div className="flex gap-8 text-sm font-medium">
            <a href="#" className="hover:text-indigo-500">Privacy</a>
            <a href="#" className="hover:text-indigo-500">Legal</a>
            <a href="#" className="hover:text-indigo-500">Press</a>
          </div>
        </div>
      </footer>

      {/* Logic Overlay Decoration */}
      <div className="fixed bottom-0 left-0 p-4 opacity-10 pointer-events-none select-none font-mono text-[10px]">
        TRUE == TRUE | FALSE FALSE == TRUE | NEVER FALSE
      </div>
    </div>
  );
}


