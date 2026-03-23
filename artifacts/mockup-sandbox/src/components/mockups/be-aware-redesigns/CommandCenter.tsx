import React, { useState } from "react";
import { ShieldCheck, Shield, ArrowRight, ChevronDown, Zap, Lock, Eye, FileText, Users, BarChart, Target, MonitorPlay, Globe, Mail, Phone } from "lucide-react";

export function CommandCenter() {
  const [activeTab, setActiveTab] = useState("articles");

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 w-full border-b border-cyan-900/30 bg-[#0a0f1e]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-8 h-8 text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
              <span className="text-xl font-bold tracking-tight text-white flex items-center gap-1">
                Be<span className="text-cyan-400">Aware</span>
              </span>
            </div>
            
            <div className="hidden md:flex space-x-8 text-sm font-medium text-slate-300">
              <a href="#explore" className="hover:text-cyan-400 transition-colors">Explore</a>
              <a href="#services" className="hover:text-cyan-400 transition-colors">Services</a>
              <a href="#awareness" className="hover:text-cyan-400 transition-colors">Awareness</a>
              <a href="#hub" className="hover:text-cyan-400 transition-colors">Knowledge Hub</a>
              <a href="#about" className="hover:text-cyan-400 transition-colors">About</a>
              <a href="#contact" className="hover:text-cyan-400 transition-colors">Contact</a>
            </div>

            <div className="flex items-center gap-4">
              <button className="hidden md:flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/50 text-cyan-400 px-5 py-2.5 rounded-sm hover:bg-cyan-500/20 hover:shadow-[0_0_15px_rgba(34,211,238,0.4)] transition-all font-mono text-sm uppercase tracking-wider">
                Take the Quiz
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-[calc(100vh-80px)] flex items-center justify-center overflow-hidden bg-[#0a0f1e]">
        {/* Background Grid & Globs */}
        <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#22d3ee" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid-pattern)" />
          </svg>
        </div>
        <div className="absolute top-1/4 left-1/4 w-[40rem] h-[40rem] bg-cyan-600/20 rounded-full blur-[120px] mix-blend-screen pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[30rem] h-[30rem] bg-blue-600/20 rounded-full blur-[100px] mix-blend-screen pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mt-[-5vh]">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/50 border border-cyan-800 text-cyan-400 font-mono text-xs uppercase tracking-widest mb-8">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
            System Online
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight">
            Cybersecurity Awareness <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 drop-shadow-[0_0_15px_rgba(34,211,238,0.3)]">
              You Can Trust
            </span>
          </h1>
          
          <p className="mt-4 max-w-2xl mx-auto text-xl text-slate-400 mb-10">
            Empowering organizations with cutting-edge GRC consulting, awareness training, and comprehensive risk assessment.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4 mb-16">
            <button className="flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-[#0a0f1e] font-bold px-8 py-4 rounded-sm transition-all shadow-[0_0_20px_rgba(34,211,238,0.4)] hover:shadow-[0_0_30px_rgba(34,211,238,0.6)]">
              Explore Services <ArrowRight className="w-5 h-5" />
            </button>
            <button className="flex items-center justify-center gap-2 bg-transparent border border-slate-700 text-white hover:border-cyan-500/50 hover:bg-cyan-950/30 px-8 py-4 rounded-sm transition-all">
              Awareness Content
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 max-w-4xl mx-auto border-t border-slate-800 pt-8">
            {[
              { label: "Clients Protected", value: "500+" },
              { label: "Satisfaction", value: "98%" },
              { label: "Core Services", value: "7" },
              { label: "Years Experience", value: "10+" }
            ].map((stat, i) => (
              <div key={i} className="flex flex-col items-center">
                <div className="text-3xl font-bold text-cyan-400 font-mono mb-1 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]">{stat.value}</div>
                <div className="text-xs text-slate-500 uppercase tracking-widest">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-24 bg-[#0d1526] relative border-t border-cyan-900/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-16">
            <h2 className="text-3xl md:text-4xl font-bold flex items-center gap-3">
              <Zap className="text-cyan-400" /> Our Services
            </h2>
            <p className="text-slate-400 mt-4 max-w-2xl">Comprehensive security solutions engineered to fortify your organization against modern digital threats.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[250px]">
            {[
              { title: "GRC Consulting", desc: "Governance, Risk, and Compliance frameworks tailored for your enterprise architecture.", icon: Shield, span: "md:col-span-2" },
              { title: "ISMS Implementation", desc: "ISO 27001 standard implementation to secure your information assets.", icon: Lock, span: "md:col-span-1" },
              { title: "Awareness Training", desc: "Human firewall development through interactive cybersecurity education programs.", icon: Users, span: "md:col-span-1" },
              { title: "Phishing Simulation", desc: "Real-world simulated attacks to test and improve organizational readiness.", icon: Target, span: "md:col-span-1" },
              { title: "Data Privacy (PDPL)", desc: "Aligning your data practices with national and international privacy laws.", icon: FileText, span: "md:col-span-1" },
              { title: "Risk Assessment", desc: "Comprehensive vulnerability scanning and threat modeling.", icon: BarChart, span: "md:col-span-1" },
              { title: "Policies & Procedures", desc: "Robust documentation establishing clear security protocols across departments.", icon: ShieldCheck, span: "md:col-span-2" }
            ].map((service, i) => (
              <div key={i} className={`group relative p-8 bg-[#0a0f1e] border border-cyan-500/20 rounded-sm hover:border-cyan-400/50 transition-all duration-300 hover:shadow-[0_0_30px_rgba(34,211,238,0.15)] flex flex-col justify-between overflow-hidden ${service.span}`}>
                <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-bl-[100px] -z-10 group-hover:bg-cyan-500/10 transition-colors" />
                <div>
                  <service.icon className="w-10 h-10 text-cyan-400 mb-6 group-hover:scale-110 transition-transform duration-300" />
                  <h3 className="text-xl font-bold text-slate-100 mb-3">{service.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{service.desc}</p>
                </div>
                <div className="flex justify-end mt-4">
                  <ArrowRight className="w-5 h-5 text-cyan-600 group-hover:text-cyan-400 transition-colors group-hover:translate-x-1" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Awareness Content */}
      <section id="awareness" className="py-24 bg-[#0a0f1e] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold flex items-center gap-3">
                <Eye className="text-cyan-400" /> Awareness Content
              </h2>
              <p className="text-slate-400 mt-4 max-w-2xl">Equip your team with the knowledge to identify and neutralize threats.</p>
            </div>
            
            <div className="flex p-1 bg-slate-900 border border-slate-800 rounded-sm inline-flex">
              {['articles', 'videos', 'infographics'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-2.5 text-sm font-medium capitalize rounded-sm transition-all ${
                    activeTab === tab 
                      ? "bg-cyan-500/20 text-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.2)]" 
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((item) => (
              <div key={item} className="bg-[#0d1526] border border-slate-800 hover:border-cyan-500/30 rounded-sm overflow-hidden group transition-all">
                <div className="h-48 bg-slate-800 relative flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0d1526] to-transparent z-10" />
                  {activeTab === 'videos' ? (
                    <MonitorPlay className="w-16 h-16 text-slate-600 group-hover:text-cyan-500/50 group-hover:scale-110 transition-all duration-500 z-0" />
                  ) : (
                    <FileText className="w-16 h-16 text-slate-600 group-hover:text-cyan-500/50 group-hover:scale-110 transition-all duration-500 z-0" />
                  )}
                </div>
                <div className="p-6">
                  <div className="text-xs font-mono text-cyan-400 mb-3 uppercase tracking-wider">
                    {activeTab === 'articles' ? 'Threat Analysis' : activeTab === 'videos' ? 'Tutorial' : 'Visual Guide'}
                  </div>
                  <h4 className="text-lg font-bold text-slate-200 mb-2 group-hover:text-cyan-300 transition-colors">
                    {activeTab === 'articles' ? 'Identifying Zero-Day Vulnerabilities' : activeTab === 'videos' ? 'Secure Password Practices' : 'Anatomy of a Phishing Attack'}
                  </h4>
                  <p className="text-sm text-slate-400 line-clamp-2">Learn the fundamental indicators of compromise and how to report suspicious activity immediately.</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Regulatory Compliance */}
      <section className="py-16 bg-[#111827] border-y border-cyan-900/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm font-mono text-slate-400 uppercase tracking-widest mb-8">Aligned with global and regional standards</p>
          <div className="flex flex-wrap justify-center gap-4 md:gap-8">
            {['NCA', 'SAMA', 'SDAIA', 'CST', 'ISO 27001', 'NIST', 'CIS'].map((reg, i) => (
              <div key={i} className="px-6 py-3 bg-[#0a0f1e] border border-blue-500/20 rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(15,76,129,0.3)] hover:border-cyan-400/50 hover:shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all cursor-default">
                <span className="font-mono font-bold text-slate-300 tracking-wider">{reg}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Knowledge Hub Preview & About Split */}
      <section id="hub" className="py-24 bg-[#0a0f1e] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-16">
          
          {/* About */}
          <div id="about" className="space-y-8">
            <h2 className="text-3xl font-bold flex items-center gap-3">
              <Globe className="text-cyan-400" /> About BeAware
            </h2>
            <div className="p-8 bg-[#0d1526] border border-slate-800 rounded-sm border-l-4 border-l-cyan-500 shadow-[inset_4px_0_0_rgba(34,211,238,0.2)]">
              <p className="text-slate-300 leading-relaxed mb-6">
                We are a specialized cybersecurity firm dedicated to transforming organizational vulnerabilities into formidable defensive strengths through expert consultation and targeted awareness.
              </p>
              <ul className="space-y-4">
                {[
                  "Pioneering localized security strategies for the Middle East.",
                  "Certified professionals across all major global frameworks.",
                  "Continuous adaptation to the evolving threat landscape."
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <Shield className="w-5 h-5 text-cyan-500 mt-1 shrink-0" />
                    <span className="text-slate-400 text-sm">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Knowledge Hub */}
          <div className="space-y-8">
            <div className="flex justify-between items-end">
              <h2 className="text-3xl font-bold flex items-center gap-3">
                <FileText className="text-blue-400" /> Knowledge Hub
              </h2>
            </div>
            
            <div className="space-y-4">
              {[
                { title: "The Rise of AI-Driven Social Engineering", date: "Oct 24, 2025", category: "Report" },
                { title: "Implementing Zero Trust Architecture", date: "Oct 18, 2025", category: "Technical Guide" }
              ].map((article, i) => (
                <div key={i} className="group p-5 bg-[#0d1526] border border-slate-800 hover:border-cyan-500/40 rounded-sm flex justify-between items-center transition-all cursor-pointer">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-xs font-mono text-cyan-500 bg-cyan-500/10 px-2 py-0.5 rounded-sm">{article.category}</span>
                      <span className="text-xs text-slate-500 font-mono">{article.date}</span>
                    </div>
                    <h4 className="text-slate-200 font-medium group-hover:text-cyan-300 transition-colors">{article.title}</h4>
                  </div>
                  <ChevronDown className="w-5 h-5 text-slate-600 -rotate-90 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
                </div>
              ))}
              
              <button className="w-full py-4 border border-slate-700 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/50 hover:bg-cyan-950/20 rounded-sm transition-all text-sm font-mono uppercase tracking-wider mt-4">
                Access Full Database
              </button>
            </div>
          </div>
          
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 bg-[#0d1526] relative border-t border-cyan-900/20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Establish Secure Comms</h2>
          <p className="text-slate-400 mb-10">Deploy a message to our operations center. We monitor channels 24/7.</p>
          
          <form className="space-y-6 text-left" onSubmit={(e) => e.preventDefault()}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-mono text-cyan-500 uppercase">Operative Name</label>
                <input type="text" className="w-full bg-[#0a0f1e] border border-slate-700 rounded-sm px-4 py-3 text-slate-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all placeholder:text-slate-600" placeholder="John Doe" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-mono text-cyan-500 uppercase">Secure Email</label>
                <input type="email" className="w-full bg-[#0a0f1e] border border-slate-700 rounded-sm px-4 py-3 text-slate-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all placeholder:text-slate-600" placeholder="john@company.com" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono text-cyan-500 uppercase">Encrypted Message</label>
              <textarea rows={4} className="w-full bg-[#0a0f1e] border border-slate-700 rounded-sm px-4 py-3 text-slate-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all placeholder:text-slate-600 resize-none" placeholder="Describe your operational requirements..."></textarea>
            </div>
            <button className="w-full bg-cyan-600 hover:bg-cyan-500 text-[#0a0f1e] font-bold px-8 py-4 rounded-sm transition-all shadow-[0_0_15px_rgba(34,211,238,0.3)] hover:shadow-[0_0_25px_rgba(34,211,238,0.5)] flex justify-center items-center gap-2 uppercase tracking-wide">
              <Mail className="w-5 h-5" /> Transmit Data
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#050812] border-t border-slate-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2 opacity-50 hover:opacity-100 transition-opacity">
              <ShieldCheck className="w-6 h-6 text-cyan-500" />
              <span className="text-lg font-bold tracking-tight text-white">BeAware</span>
            </div>
            
            <div className="flex flex-wrap justify-center gap-6 text-sm text-slate-500">
              <a href="#" className="hover:text-cyan-400 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-cyan-400 transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-cyan-400 transition-colors">Cookie Policy</a>
              <a href="#" className="hover:text-cyan-400 transition-colors">Security Disclosures</a>
            </div>
            
            <div className="text-slate-600 text-sm font-mono">
              Nabeeh Cybersecurity © 2025
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
