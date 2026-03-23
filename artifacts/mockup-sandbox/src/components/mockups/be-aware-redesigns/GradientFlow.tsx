import React, { useState } from "react";
import { 
  Shield, 
  Lock, 
  Server, 
  Eye, 
  Code, 
  Activity, 
  Cloud, 
  FileText, 
  Video, 
  PieChart, 
  BookOpen, 
  CheckCircle2, 
  Mail, 
  ArrowRight,
  Menu,
  X,
  ChevronRight,
  Send
} from "lucide-react";

export function GradientFlow() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const glassCardStyle = {
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)"
  };

  return (
    <div className="min-h-screen font-sans text-white bg-gradient-to-b from-[#1e0a45] via-[#0F4C81] to-[#0891b2] relative overflow-x-hidden selection:bg-teal-500/30">
      {/* Subtle Grid Overlay */}
      <div 
        className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none" 
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}
      />

      {/* Floating Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-[#818cf8]/20 blur-[120px] pointer-events-none z-0" />
      <div className="absolute top-[30%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-[#0ea5e9]/15 blur-[100px] pointer-events-none z-0" />
      <div className="absolute bottom-[10%] left-[20%] w-[60vw] h-[60vw] rounded-full bg-[#2dd4bf]/10 blur-[150px] pointer-events-none z-0" />

      {/* Navbar */}
      <nav 
        className="fixed top-0 w-full z-50 bg-white/5 border-b border-white/10"
        style={glassCardStyle}
      >
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            <Shield className="w-8 h-8 text-teal-400" />
            <span>BeAware</span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white/80">
            <a href="#services" className="hover:text-white transition-colors">Services</a>
            <a href="#awareness" className="hover:text-white transition-colors">Awareness</a>
            <a href="#about" className="hover:text-white transition-colors">About Us</a>
            <a href="#contact" className="hover:text-white transition-colors">Contact</a>
          </div>

          <div className="hidden md:block">
            <button className="bg-teal-400/20 border border-teal-300/30 text-teal-300 rounded-full px-6 py-2 text-sm font-semibold hover:bg-teal-400/30 transition-all duration-300 flex items-center gap-2">
              Take the Quiz
            </button>
          </div>

          <button 
            className="md:hidden text-white/80 hover:text-white"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-[#1e0a45]/95 border-b border-white/10 px-6 py-4 flex flex-col gap-4" style={glassCardStyle}>
            <a href="#services" className="text-white/80 hover:text-white py-2">Services</a>
            <a href="#awareness" className="text-white/80 hover:text-white py-2">Awareness</a>
            <a href="#about" className="text-white/80 hover:text-white py-2">About Us</a>
            <a href="#contact" className="text-white/80 hover:text-white py-2">Contact</a>
            <button className="bg-teal-400/20 border border-teal-300/30 text-teal-300 rounded-full px-6 py-2 text-sm font-semibold w-full mt-2">
              Take the Quiz
            </button>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="relative z-10 pt-32 pb-24 space-y-32">
        
        {/* Hero Section */}
        <section className="min-h-[80vh] flex flex-col justify-center items-center text-center px-6 max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm font-medium text-teal-300 mb-8" style={glassCardStyle}>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
            </span>
            Next-Gen Cybersecurity Solutions
          </div>
          
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-teal-500 blur-[60px] opacity-30 rounded-full"></div>
            <Shield className="w-24 h-24 text-white relative z-10 mx-auto" strokeWidth={1.5} />
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight">
            Secure Your <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 via-blue-400 to-indigo-400">
              Digital Future
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-white/70 max-w-2xl mb-10 font-light leading-relaxed">
            Enterprise-grade protection with advanced threat detection, continuous monitoring, and proactive defense strategies.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <button className="bg-white text-indigo-950 px-8 py-4 rounded-full font-bold text-lg hover:bg-white/90 transition-all flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(255,255,255,0.3)]">
              Get Started
              <ArrowRight className="w-5 h-5" />
            </button>
            <button className="bg-white/5 border border-white/20 px-8 py-4 rounded-full font-bold text-lg text-white hover:bg-white/10 transition-all flex items-center justify-center gap-2" style={glassCardStyle}>
              View Capabilities
            </button>
          </div>
        </section>

        {/* Stats Section */}
        <section className="max-w-7xl mx-auto px-6">
          <div className="bg-white/5 border border-white/10 rounded-3xl p-8 md:p-12 grid grid-cols-2 md:grid-cols-4 gap-8 divide-x-0 md:divide-x divide-white/10" style={glassCardStyle}>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold mb-2 text-white">500+</div>
              <div className="text-teal-400 font-medium tracking-wide text-sm uppercase">Clients Protected</div>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold mb-2 text-white">98%</div>
              <div className="text-teal-400 font-medium tracking-wide text-sm uppercase">Satisfaction</div>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold mb-2 text-white">7</div>
              <div className="text-teal-400 font-medium tracking-wide text-sm uppercase">Core Services</div>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold mb-2 text-white">10+</div>
              <div className="text-teal-400 font-medium tracking-wide text-sm uppercase">Years Experience</div>
            </div>
          </div>
        </section>

        {/* Services Section (Magazine Mixed Grid) */}
        <section id="services" className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <div className="text-teal-400 font-semibold tracking-wider uppercase text-sm mb-2">Our Expertise</div>
              <h2 className="text-4xl md:text-5xl font-bold">Comprehensive Services</h2>
            </div>
            <button className="text-white/80 hover:text-white flex items-center gap-2 font-medium transition-colors">
              View all services <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* 1st card 2-col wide */}
            <div className="bg-white/10 border border-white/20 rounded-3xl p-8 md:col-span-2 group hover:bg-white/[0.15] transition-all" style={glassCardStyle}>
              <div className="w-14 h-14 bg-teal-500/20 rounded-2xl flex items-center justify-center mb-6 text-teal-300 group-hover:scale-110 transition-transform">
                <Activity className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Continuous Monitoring</h3>
              <p className="text-white/70 leading-relaxed text-lg">24/7 proactive threat detection and incident response powered by advanced AI algorithms and expert security analysts to keep your infrastructure safe around the clock.</p>
            </div>

            {/* 2nd card 1-col */}
            <div className="bg-white/10 border border-white/20 rounded-3xl p-8 group hover:bg-white/[0.15] transition-all" style={glassCardStyle}>
              <div className="w-14 h-14 bg-indigo-500/20 rounded-2xl flex items-center justify-center mb-6 text-indigo-300 group-hover:scale-110 transition-transform">
                <Lock className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold mb-4">Penetration Testing</h3>
              <p className="text-white/70 leading-relaxed">Identify vulnerabilities before attackers do with comprehensive simulated cyberattacks.</p>
            </div>

            {/* 3rd card 1-col */}
            <div className="bg-white/10 border border-white/20 rounded-3xl p-8 group hover:bg-white/[0.15] transition-all" style={glassCardStyle}>
              <div className="w-14 h-14 bg-blue-500/20 rounded-2xl flex items-center justify-center mb-6 text-blue-300 group-hover:scale-110 transition-transform">
                <Server className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold mb-4">Infrastructure Sec</h3>
              <p className="text-white/70 leading-relaxed">Robust architectural reviews and hardening of your network and server environments.</p>
            </div>

            {/* 4th card 2-col wide */}
            <div className="bg-white/10 border border-white/20 rounded-3xl p-8 md:col-span-2 group hover:bg-white/[0.15] transition-all" style={glassCardStyle}>
              <div className="w-14 h-14 bg-purple-500/20 rounded-2xl flex items-center justify-center mb-6 text-purple-300 group-hover:scale-110 transition-transform">
                <Eye className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Compliance & Governance</h3>
              <p className="text-white/70 leading-relaxed text-lg">Align your organization with international standards including ISO 27001, NCA, and NIST frameworks. We guide you through the entire certification process and gap analysis.</p>
            </div>

            {/* 5th, 6th, 7th cards 1-col each */}
            <div className="bg-white/10 border border-white/20 rounded-3xl p-8 group hover:bg-white/[0.15] transition-all" style={glassCardStyle}>
              <div className="w-14 h-14 bg-pink-500/20 rounded-2xl flex items-center justify-center mb-6 text-pink-300 group-hover:scale-110 transition-transform">
                <Code className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold mb-3">Secure Dev</h3>
              <p className="text-white/70 text-sm leading-relaxed">Integrate security into your SDLC from day one.</p>
            </div>

            <div className="bg-white/10 border border-white/20 rounded-3xl p-8 group hover:bg-white/[0.15] transition-all" style={glassCardStyle}>
              <div className="w-14 h-14 bg-cyan-500/20 rounded-2xl flex items-center justify-center mb-6 text-cyan-300 group-hover:scale-110 transition-transform">
                <Cloud className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold mb-3">Cloud Security</h3>
              <p className="text-white/70 text-sm leading-relaxed">Protect your assets across AWS, Azure, and GCP environments.</p>
            </div>

            <div className="bg-white/10 border border-white/20 rounded-3xl p-8 group hover:bg-white/[0.15] transition-all" style={glassCardStyle}>
              <div className="w-14 h-14 bg-amber-500/20 rounded-2xl flex items-center justify-center mb-6 text-amber-300 group-hover:scale-110 transition-transform">
                <Shield className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold mb-3">vCISO</h3>
              <p className="text-white/70 text-sm leading-relaxed">Strategic executive guidance for your security program.</p>
            </div>
          </div>
        </section>

        {/* Awareness Content Section */}
        <section id="awareness" className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Security Awareness</h2>
            <p className="text-white/70 max-w-2xl mx-auto text-lg">Empower your team with the knowledge to recognize and prevent cyber threats.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white/10 border border-white/20 rounded-3xl p-8 flex flex-col items-center text-center" style={glassCardStyle}>
              <div className="w-20 h-20 rounded-full bg-blue-500/20 flex items-center justify-center mb-6">
                <FileText className="w-10 h-10 text-blue-400" />
              </div>
              <h3 className="text-2xl font-bold mb-3">Articles</h3>
              <p className="text-white/70 mb-8">In-depth guides on the latest threats and mitigation strategies.</p>
              <button className="mt-auto w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors font-semibold">
                Browse Articles
              </button>
            </div>

            <div className="bg-white/10 border border-white/20 rounded-3xl p-8 flex flex-col items-center text-center relative overflow-hidden" style={glassCardStyle}>
              <div className="absolute inset-0 bg-gradient-to-br from-teal-500/10 to-transparent"></div>
              <div className="w-20 h-20 rounded-full bg-teal-500/20 flex items-center justify-center mb-6 relative z-10">
                <Video className="w-10 h-10 text-teal-400" />
              </div>
              <h3 className="text-2xl font-bold mb-3 relative z-10">Videos</h3>
              <p className="text-white/70 mb-8 relative z-10">Engaging visual content for quick learning and team training.</p>
              <button className="mt-auto w-full py-3 rounded-xl bg-teal-500/20 hover:bg-teal-500/30 border border-teal-500/30 text-teal-100 transition-colors font-semibold relative z-10">
                Watch Library
              </button>
            </div>

            <div className="bg-white/10 border border-white/20 rounded-3xl p-8 flex flex-col items-center text-center" style={glassCardStyle}>
              <div className="w-20 h-20 rounded-full bg-purple-500/20 flex items-center justify-center mb-6">
                <PieChart className="w-10 h-10 text-purple-400" />
              </div>
              <h3 className="text-2xl font-bold mb-3">Infographics</h3>
              <p className="text-white/70 mb-8">Visual summaries of complex security concepts and data.</p>
              <button className="mt-auto w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors font-semibold">
                View Gallery
              </button>
            </div>
          </div>
        </section>

        {/* Knowledge Hub Featured */}
        <section className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-8">
            <BookOpen className="w-6 h-6 text-teal-400" />
            <h2 className="text-2xl font-bold">Latest from Knowledge Hub</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="group bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:bg-white/10 transition-all cursor-pointer" style={glassCardStyle}>
              <div className="h-48 bg-gradient-to-br from-indigo-900/50 to-blue-900/50 relative">
                <div className="absolute inset-0 flex items-center justify-center opacity-20 group-hover:opacity-40 transition-opacity">
                  <Shield className="w-24 h-24" />
                </div>
                <div className="absolute top-4 left-4">
                  <span className="bg-indigo-500/80 text-white text-xs font-bold px-3 py-1 rounded-full backdrop-blur-md">Phishing</span>
                </div>
              </div>
              <div className="p-6">
                <div className="text-sm text-white/50 mb-2">October 24, 2025 • 5 min read</div>
                <h3 className="text-xl font-bold mb-2 group-hover:text-teal-300 transition-colors">How to Spot Advanced Spear-Phishing Campaigns</h3>
                <p className="text-white/70 line-clamp-2">Attackers are using AI to craft highly personalized emails. Learn the subtle signs that give them away.</p>
              </div>
            </div>

            <div className="group bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:bg-white/10 transition-all cursor-pointer" style={glassCardStyle}>
              <div className="h-48 bg-gradient-to-br from-teal-900/50 to-emerald-900/50 relative">
                <div className="absolute inset-0 flex items-center justify-center opacity-20 group-hover:opacity-40 transition-opacity">
                  <Lock className="w-24 h-24" />
                </div>
                <div className="absolute top-4 left-4">
                  <span className="bg-teal-500/80 text-white text-xs font-bold px-3 py-1 rounded-full backdrop-blur-md">Zero Trust</span>
                </div>
              </div>
              <div className="p-6">
                <div className="text-sm text-white/50 mb-2">October 18, 2025 • 8 min read</div>
                <h3 className="text-xl font-bold mb-2 group-hover:text-teal-300 transition-colors">Implementing Zero Trust in a Hybrid Workspace</h3>
                <p className="text-white/70 line-clamp-2">A practical guide to transitioning from perimeter-based security to a modern Zero Trust architecture.</p>
              </div>
            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="max-w-7xl mx-auto px-6">
          <div className="bg-white/10 border border-white/20 rounded-3xl p-8 md:p-12" style={glassCardStyle}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-block px-4 py-1.5 rounded-full bg-white/10 border border-white/10 text-sm font-medium mb-6">
                  About BeAware
                </div>
                <h2 className="text-5xl md:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-blue-400 mb-6">
                  10+ Years
                </h2>
                <div className="text-2xl font-light text-white mb-6">of Excellence in Cybersecurity</div>
                <p className="text-white/70 text-lg leading-relaxed">
                  We are a dedicated team of security researchers, engineers, and analysts committed to defending organizations against the evolving threat landscape.
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="mt-1 bg-teal-500/20 p-2 rounded-full h-fit">
                    <CheckCircle2 className="w-5 h-5 text-teal-400" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold mb-2">Expert Team</h4>
                    <p className="text-white/70">Certified professionals holding OSCP, CISSP, CISM, and other premier industry credentials.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="mt-1 bg-blue-500/20 p-2 rounded-full h-fit">
                    <CheckCircle2 className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold mb-2">Tailored Approach</h4>
                    <p className="text-white/70">Custom security strategies designed specifically for your industry vertical and risk profile.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="mt-1 bg-indigo-500/20 p-2 rounded-full h-fit">
                    <CheckCircle2 className="w-5 h-5 text-indigo-400" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold mb-2">Local Knowledge</h4>
                    <p className="text-white/70">Deep understanding of regional compliance requirements and the specific threat actors targeting the area.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Regulatory Compliance */}
        <section className="max-w-5xl mx-auto px-6 text-center">
          <h2 className="text-2xl font-bold mb-8">Aligned with Leading Frameworks</h2>
          <div className="flex flex-wrap justify-center gap-4">
            {['NCA', 'SAMA', 'SDAIA', 'CST', 'ISO 27001', 'NIST CSF', 'CIS Controls'].map((framework) => (
              <div 
                key={framework} 
                className="px-6 py-3 rounded-full bg-white/5 border border-white/20 text-white font-medium shadow-[0_0_15px_rgba(45,212,191,0.1)] hover:border-teal-400/50 hover:bg-white/10 transition-all cursor-default"
                style={glassCardStyle}
              >
                {framework}
              </div>
            ))}
          </div>
        </section>

        {/* Contact Form */}
        <section id="contact" className="max-w-3xl mx-auto px-6 relative">
          <div className="absolute inset-0 bg-gradient-to-b from-teal-500/10 to-blue-500/10 blur-3xl -z-10 rounded-full"></div>
          
          <div className="bg-white/10 border border-white/20 rounded-3xl p-8 md:p-12" style={glassCardStyle}>
            <div className="text-center mb-10">
              <Mail className="w-12 h-12 text-teal-400 mx-auto mb-4" />
              <h2 className="text-3xl font-bold mb-3">Ready to secure your business?</h2>
              <p className="text-white/70">Contact our experts for a comprehensive security consultation.</p>
            </div>

            <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/90">First Name</label>
                  <input 
                    type="text" 
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-teal-400/50 focus:border-transparent transition-all"
                    placeholder="John"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/90">Last Name</label>
                  <input 
                    type="text" 
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-teal-400/50 focus:border-transparent transition-all"
                    placeholder="Doe"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-white/90">Work Email</label>
                <input 
                  type="email" 
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-teal-400/50 focus:border-transparent transition-all"
                  placeholder="john@company.com"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-white/90">How can we help?</label>
                <textarea 
                  rows={4}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-teal-400/50 focus:border-transparent transition-all resize-none"
                  placeholder="Tell us about your security needs..."
                ></textarea>
              </div>

              <button className="w-full bg-teal-500 hover:bg-teal-400 text-teal-950 font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 mt-4 shadow-[0_0_20px_rgba(45,212,191,0.4)]">
                Send Message
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="relative z-10 bg-black/20 border-t border-white/10" style={glassCardStyle}>
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-2 text-2xl font-bold tracking-tight mb-4">
                <Shield className="w-6 h-6 text-teal-400" />
                <span>BeAware</span>
              </div>
              <p className="text-white/50 max-w-sm mb-6">
                Next-generation cybersecurity solutions protecting modern enterprises against evolving digital threats.
              </p>
            </div>
            
            <div>
              <h4 className="font-bold mb-4 text-white">Platform</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-white/50 hover:text-white transition-colors text-sm">Services</a></li>
                <li><a href="#" className="text-white/50 hover:text-white transition-colors text-sm">Knowledge Hub</a></li>
                <li><a href="#" className="text-white/50 hover:text-white transition-colors text-sm">Awareness Training</a></li>
                <li><a href="#" className="text-white/50 hover:text-white transition-colors text-sm">Security Quiz</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4 text-white">Company</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-white/50 hover:text-white transition-colors text-sm">About Us</a></li>
                <li><a href="#" className="text-white/50 hover:text-white transition-colors text-sm">Careers</a></li>
                <li><a href="#" className="text-white/50 hover:text-white transition-colors text-sm">Contact</a></li>
                <li><a href="#" className="text-white/50 hover:text-white transition-colors text-sm">Privacy Policy</a></li>
              </ul>
            </div>
          </div>

          <div className="h-px w-full bg-gradient-to-r from-transparent via-white/20 to-transparent mb-8"></div>
          
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-white/40">
            <p>Nabeeh Cybersecurity © 2025. All rights reserved.</p>
            <div className="flex gap-4">
              <a href="#" className="hover:text-white transition-colors">Twitter</a>
              <a href="#" className="hover:text-white transition-colors">LinkedIn</a>
              <a href="#" className="hover:text-white transition-colors">GitHub</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
