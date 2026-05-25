"use client";

import { useEffect, useState } from "react";
import { User, School, MapPin, Sparkles, GraduationCap } from "lucide-react";

export function ProfileSetupModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [school, setSchool] = useState("");
  const [city, setCity] = useState("");
  const [subject, setSubject] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    // Check if profile details already exist in localStorage
    const savedProfile = localStorage.getItem("vedaai_profile");
    if (!savedProfile) {
      setIsOpen(true);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !school.trim() || !city.trim() || !subject.trim()) {
      setError("Please fill in all the details.");
      return;
    }

    const profileData = {
      name: name.trim(),
      school: school.trim(),
      city: city.trim(),
      subject: subject.trim(),
    };

    localStorage.setItem("vedaai_profile", JSON.stringify(profileData));
    
    // Dispatch custom event to notify other components (Header, Sidebar, Paper) reactively
    window.dispatchEvent(new Event("vedaai-profile-updated"));
    
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop with extreme glassmorphism */}
      <div className="absolute inset-0 bg-primary-dark/40 backdrop-blur-2xl transition-opacity animate-fade-in"></div>

      {/* Premium Setup Card container */}
      <div className="relative w-full max-w-lg bg-white/90 backdrop-blur-md border border-white/20 rounded-[32px] p-8 md:p-10 shadow-2xl z-10 overflow-hidden select-none">
        
        {/* Floating background gradient blobs */}
        <div className="absolute -top-12 -left-12 w-32 h-32 bg-primary-orange/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-green-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary-dark text-white mb-4 shadow-md">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <h2 className="text-2xl font-black text-text-main tracking-tight mb-1">
            Welcome to VedaAI
          </h2>
          <p className="text-xs md:text-sm text-text-muted font-bold">
            Let's set up your educator profile in a few seconds!
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Full Name */}
          <div>
            <label className="block text-xs font-bold text-text-main mb-1.5 uppercase tracking-wider">
              Full Name
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none">
                <User className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. John Doe"
                className="w-full bg-surface border border-border-subtle rounded-xl py-3 pl-11 pr-4 text-xs md:text-sm outline-none transition-all focus:ring-1 focus:ring-primary-dark text-text-main font-semibold placeholder:text-text-muted"
                required
              />
            </div>
          </div>

          {/* School Name */}
          <div>
            <label className="block text-xs font-bold text-text-main mb-1.5 uppercase tracking-wider">
              School Name
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none">
                <School className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                placeholder="e.g. Delhi Public School"
                className="w-full bg-surface border border-border-subtle rounded-xl py-3 pl-11 pr-4 text-xs md:text-sm outline-none transition-all focus:ring-1 focus:ring-primary-dark text-text-main font-semibold placeholder:text-text-muted"
                required
              />
            </div>
          </div>

          {/* City / Location */}
          <div>
            <label className="block text-xs font-bold text-text-main mb-1.5 uppercase tracking-wider">
              City / Location
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none">
                <MapPin className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Bokaro Steel City"
                className="w-full bg-surface border border-border-subtle rounded-xl py-3 pl-11 pr-4 text-xs md:text-sm outline-none transition-all focus:ring-1 focus:ring-primary-dark text-text-main font-semibold placeholder:text-text-muted"
                required
              />
            </div>
          </div>

          {/* Principal Subject */}
          <div>
            <label className="block text-xs font-bold text-text-main mb-1.5 uppercase tracking-wider">
              Principal Subject
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none">
                <GraduationCap className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Science, Mathematics"
                className="w-full bg-surface border border-border-subtle rounded-xl py-3 pl-11 pr-4 text-xs md:text-sm outline-none transition-all focus:ring-1 focus:ring-primary-dark text-text-main font-semibold placeholder:text-text-muted"
                required
              />
            </div>
          </div>

          {error && (
            <p className="text-red-500 text-xs font-bold text-center mt-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full bg-primary-dark hover:bg-black text-white font-extrabold py-3.5 px-6 rounded-full text-xs md:text-sm shadow-md transition-colors cursor-pointer mt-6 flex items-center justify-center gap-2"
          >
            Get Started <Sparkles className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
