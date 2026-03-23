import React, { useState } from "react";
import { 
  Shield, 
  Menu, 
  X, 
  ChevronRight, 
  Lock, 
  Users, 
  BookOpen, 
  Monitor, 
  Mail, 
  FileText, 
  PlayCircle, 
  Image as ImageIcon, 
  CheckCircle2,
  ArrowRight,
  ShieldAlert,
  Server,
  Code,
  Smartphone,
  Globe,
  Facebook,
  Twitter,
  Linkedin,
  Instagram
} from "lucide-react";

export function SoftSaaS() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white font-sans text-slate-800 overflow-x-hidden">
      {/* 1. Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-2 cursor-pointer">
              <div className="bg-blue-100 p-2 rounded-xl">
                <Shield className="h-6 w-6 text-[#0F4C81]" />
              </div>
              <span className="text-xl font-bold text-[#0F4C81]">BeAware</span>
            </div>
            
            <div className="hidden md:flex items-center space-x-8">
              <a href="#services" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">Services</a>
              <a href="#awareness" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">Awareness</a>
              <a href="#knowledge" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">Resources</a>
              <a href="#about" className="text-slate-600 hover:text-blue-600 font-medium transition-colors">About</a>
              <button className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-2.5 rounded-full font-medium hover:shadow-md hover:shadow-blue-500/20 transition-all transform hover:scale-105">
                Take the Quiz
              </button>
            </div>

            <div className="md:hidden flex items-center">
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-slate-600 p-2"
              >
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-100 py-4 px-4 shadow-xl absolute w-full">
            <div className="flex flex-col space-y-4">
              <a href="#services" className="text-slate-600 font-medium px-4 py-2 hover:bg-slate-50 rounded-xl">Services</a>
              <a href="#awareness" className="text-slate-600 font-medium px-4 py-2 hover:bg-slate-50 rounded-xl">Awareness</a>
              <a href="#knowledge" className="text-slate-600 font-medium px-4 py-2 hover:bg-slate-50 rounded-xl">Resources</a>
              <a href="#about" className="text-slate-600 font-medium px-4 py-2 hover:bg-slate-50 rounded-xl">About</a>
              <button className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl font-medium mx-4 mt-2">
                Take the Quiz
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* 2. Hero */}
      <section className="relative pt-24 pb-32 overflow-hidden bg-gradient-to-b from-blue-50 via-indigo-50/50 to-white">
        {/* Soft abstract blobs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-200/30 rounded-full blur-[80px] -z-10"></div>
        <div className="absolute top-40 right-0 w-[400px] h-[400px] bg-purple-200/30 rounded-full blur-[80px] -z-10"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 text-blue-700 font-medium text-sm mb-8">
            <span className="flex h-2 w-2 rounded-full bg-blue-600 mr-2"></span>
            Cybersecurity for the Modern Enterprise
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold text-[#0F4C81] tracking-tight mb-6 leading-tight max-w-4xl mx-auto">
            Protect Your Team, <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-[#7C3AED]">Empower Your Culture</span>
          </h1>
          
          <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            Human-centric cybersecurity solutions that build resilient teams. 
            We transform your weakest links into your strongest defense against modern digital threats.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4 mb-20">
            <button className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-full font-medium text-lg hover:shadow-lg hover:shadow-blue-500/30 transition-all transform hover:-translate-y-1 flex items-center justify-center">
              Start Free Trial
              <ArrowRight className="ml-2 h-5 w-5" />
            </button>
            <button className="w-full sm:w-auto px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-full font-medium text-lg hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center justify-center shadow-sm">
              Book a Demo
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {[
              { label: "Active Users", value: "100k+" },
              { label: "Threats Blocked", value: "5M+" },
              { label: "Training Hours", value: "50k+" },
              { label: "Uptime", value: "99.9%" }
            ].map((stat, i) => (
              <div key={i} className="bg-white/80 backdrop-blur-sm p-6 rounded-3xl shadow-sm border border-slate-100 hover:-translate-y-1 transition-transform duration-300">
                <div className="text-3xl font-bold text-[#0F4C81] mb-1">{stat.value}</div>
                <div className="text-sm font-medium text-slate-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Services */}
      <section id="services" className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-[#0F4C81] mb-4 relative inline-block">
              What We Offer
              <div className="absolute -bottom-2 left-1/4 right-1/4 h-1.5 bg-gradient-to-r from-blue-400 to-[#7C3AED] rounded-full opacity-70"></div>
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto mt-6 text-lg">
              Comprehensive security solutions designed for modern teams.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {[
              { icon: ShieldAlert, color: "blue", title: "Phishing Simulation", desc: "Realistic campaigns to train your team against modern social engineering." },
              { icon: BookOpen, color: "purple", title: "Security Awareness", desc: "Engaging modules that build a security-first culture in your organization." },
              { icon: Lock, color: "teal", title: "Access Management", desc: "Secure authentication workflows and zero-trust policy enforcement." },
              { icon: Server, color: "indigo", title: "Vulnerability Scanning", desc: "Continuous monitoring of your infrastructure for potential weaknesses." },
              { icon: Code, color: "orange", title: "Secure Coding", desc: "Training for developers to build security into the SDLC from day one." },
              { icon: Smartphone, color: "pink", title: "Mobile Security", desc: "Protecting company data on personal and corporate mobile devices." }
            ].map((service, i) => (
              <div key={i} className="bg-slate-50 rounded-3xl p-8 hover:bg-white hover:shadow-xl hover:shadow-blue-900/5 transition-all duration-300 transform hover:scale-[1.02] border border-slate-100 cursor-pointer group">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 bg-${service.color}-100 text-${service.color}-600 group-hover:scale-110 transition-transform duration-300`}>
                  <service.icon className="h-7 w-7" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-3">{service.title}</h3>
                <p className="text-slate-600 leading-relaxed">{service.desc}</p>
              </div>
            ))}
          </div>
          
          {/* The 7th featured card taking full width or centered */}
          <div className="bg-gradient-to-br from-[#0F4C81] to-indigo-900 rounded-3xl p-8 md:p-12 text-white relative overflow-hidden group cursor-pointer hover:shadow-2xl hover:shadow-indigo-900/20 transition-all duration-300 transform hover:scale-[1.01]">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between">
              <div className="mb-6 md:mb-0 md:mr-8 max-w-2xl">
                <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center mb-6 backdrop-blur-sm">
                  <Globe className="h-7 w-7 text-blue-200" />
                </div>
                <h3 className="text-2xl font-bold mb-3">Enterprise Compliance Suite</h3>
                <p className="text-blue-100 text-lg leading-relaxed">
                  A unified dashboard to manage risk, track training completion, and ensure continuous compliance with global frameworks.
                </p>
              </div>
              <button className="px-6 py-3 bg-white text-[#0F4C81] rounded-full font-medium hover:bg-blue-50 transition-colors whitespace-nowrap">
                Explore Enterprise
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Soft divider */}
      <div className="w-full h-16 bg-gradient-to-b from-white to-indigo-50"></div>

      {/* 4. Awareness Content */}
      <section id="awareness" className="py-24 bg-indigo-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16">
            <div>
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-indigo-100 text-indigo-700 font-medium text-sm mb-6">
                <span className="mr-2">📚</span> Learning Library
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-[#0F4C81]">Engaging Awareness Content</h2>
            </div>
            <button className="hidden md:flex items-center text-indigo-600 font-medium hover:text-indigo-800 transition-colors mt-6 md:mt-0">
              View All Content <ChevronRight className="ml-1 h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: "Articles & Guides", icon: FileText, emoji: "📝", color: "blue", desc: "In-depth reads on modern threat landscapes and best practices." },
              { title: "Bite-sized Videos", icon: PlayCircle, emoji: "🎬", color: "purple", desc: "Short, engaging visual content that sticks with your team." },
              { title: "Visual Infographics", icon: ImageIcon, emoji: "📊", color: "teal", desc: "Quick-reference materials perfect for internal communications." }
            ].map((item, i) => (
              <div key={i} className={`bg-white rounded-3xl p-8 border border-${item.color}-100 shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-1`}>
                <div className="text-5xl mb-6">{item.emoji}</div>
                <h3 className="text-xl font-bold text-slate-800 mb-3">{item.title}</h3>
                <p className="text-slate-600 mb-6">{item.desc}</p>
                <div className={`inline-flex items-center text-${item.color}-600 font-medium cursor-pointer hover:underline`}>
                  Explore {item.title.split(' ')[0]} <ArrowRight className="ml-2 h-4 w-4" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Knowledge Hub */}
      <section id="knowledge" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-[#0F4C81] mb-4">
              Knowledge Hub
              <span className="inline-block w-3 h-3 rounded-full bg-[#0891b2] ml-2"></span>
            </h2>
            <p className="text-slate-600 text-lg">Latest insights from our security experts.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {[
              { tag: "Threat Intel", date: "Oct 24, 2025", title: "The Rise of AI-Generated Phishing Campaigns", read: "5 min read" },
              { tag: "Best Practices", date: "Oct 18, 2025", title: "Implementing Zero Trust in a Remote-First Company", read: "8 min read" }
            ].map((article, i) => (
              <div key={i} className="group cursor-pointer">
                <div className="h-64 rounded-3xl bg-gradient-to-br from-blue-100 to-indigo-100 mb-6 relative overflow-hidden transition-transform duration-500 group-hover:scale-[1.02]">
                  <div className="absolute inset-0 bg-white/20 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  {/* Abstract placeholder shapes */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-white/40 rounded-full blur-xl"></div>
                </div>
                <div className="flex items-center space-x-4 mb-3">
                  <span className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-medium rounded-full">{article.tag}</span>
                  <span className="text-sm text-slate-500">{article.date}</span>
                </div>
                <h3 className="text-2xl font-bold text-slate-800 mb-3 group-hover:text-blue-600 transition-colors">
                  {article.title}
                </h3>
                <div className="text-sm text-slate-500 font-medium">{article.read}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. About */}
      <section id="about" className="py-24 bg-gradient-to-br from-[#0F4C81] to-indigo-800 text-white relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-3xl -z-0"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-3xl -z-0"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/10 text-blue-100 font-medium text-sm mb-6 border border-white/20">
                Our Mission
              </div>
              <h2 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
                Making Security <br/> Everyone's Business
              </h2>
              <p className="text-xl text-blue-100 mb-8 leading-relaxed">
                Founded by security veterans, BeAware was built on a simple premise: technology alone can't stop cyber attacks. 
                Your people are your first line of defense, and they deserve better tools to succeed.
              </p>
              <button className="px-8 py-4 bg-white text-[#0F4C81] rounded-full font-bold hover:bg-blue-50 transition-colors">
                Meet the Team
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {[
                { title: "Empathetic Design", desc: "Security tools that people actually want to use." },
                { title: "Data-Driven Insights", desc: "Actionable metrics that prove ROI to leadership." },
                { title: "Continuous Innovation", desc: "Always updating to counter tomorrow's threats." }
              ].map((feature, i) => (
                <div key={i} className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 hover:bg-white/15 transition-colors">
                  <div className="flex items-start space-x-4">
                    <div className="bg-blue-400/20 p-3 rounded-2xl">
                      <CheckCircle2 className="h-6 w-6 text-blue-200" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold mb-2">{feature.title}</h4>
                      <p className="text-blue-100/80">{feature.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Regulatory Compliance */}
      <section className="py-24 bg-white text-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-10 flex items-center justify-center">
            Trusted & Compliant <CheckCircle2 className="ml-3 h-8 w-8 text-green-500" />
          </h2>
          
          <div className="flex flex-wrap justify-center gap-4 max-w-4xl mx-auto">
            {[
              { name: "NCA", color: "blue" },
              { name: "SAMA", color: "purple" },
              { name: "SDAIA", color: "teal" },
              { name: "CST", color: "green" },
              { name: "ISO 27001", color: "yellow" },
              { name: "NIST CSF", color: "orange" },
              { name: "CIS Controls", color: "red" }
            ].map((badge, i) => (
              <div 
                key={i} 
                className={`px-6 py-3 rounded-full bg-${badge.color}-100 text-${badge.color}-700 font-semibold text-sm shadow-sm hover:shadow-md transition-shadow cursor-default`}
              >
                {badge.name}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Contact */}
      <section className="py-24 bg-blue-50 relative">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="bg-white rounded-3xl shadow-xl shadow-blue-900/5 p-8 md:p-12 border border-slate-100">
            <div className="text-center mb-10">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Mail className="h-8 w-8 text-blue-600" />
              </div>
              <h2 className="text-3xl font-bold text-[#0F4C81] mb-4">Ready to secure your team?</h2>
              <p className="text-slate-600">Get in touch with our experts for a personalized demo.</p>
            </div>

            <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 ml-1">First Name</label>
                  <input type="text" className="w-full px-4 py-3 rounded-xl border-slate-200 border bg-slate-50 focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100 outline-none transition-all" placeholder="Jane" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 ml-1">Last Name</label>
                  <input type="text" className="w-full px-4 py-3 rounded-xl border-slate-200 border bg-slate-50 focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100 outline-none transition-all" placeholder="Doe" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">Work Email</label>
                <input type="email" className="w-full px-4 py-3 rounded-xl border-slate-200 border bg-slate-50 focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100 outline-none transition-all" placeholder="jane@company.com" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 ml-1">Message</label>
                <textarea rows={4} className="w-full px-4 py-3 rounded-xl border-slate-200 border bg-slate-50 focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100 outline-none transition-all resize-none" placeholder="Tell us about your security needs..."></textarea>
              </div>
              <button type="submit" className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold text-lg hover:shadow-lg hover:shadow-blue-500/30 transition-all transform hover:-translate-y-0.5">
                Send Message
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* 9. Footer */}
      <footer className="bg-white border-t border-slate-100 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-1 md:col-span-1">
              <div className="flex items-center space-x-2 mb-6">
                <div className="bg-blue-100 p-2 rounded-xl">
                  <Shield className="h-6 w-6 text-[#0F4C81]" />
                </div>
                <span className="text-xl font-bold text-[#0F4C81]">BeAware</span>
              </div>
              <p className="text-slate-500 text-sm leading-relaxed mb-6">
                Empowering organizations to build a resilient security culture through engaging, human-centric training.
              </p>
              <div className="flex space-x-4 text-blue-400">
                <a href="#" className="hover:text-blue-600 transition-colors"><Twitter className="h-5 w-5" /></a>
                <a href="#" className="hover:text-blue-600 transition-colors"><Linkedin className="h-5 w-5" /></a>
                <a href="#" className="hover:text-blue-600 transition-colors"><Facebook className="h-5 w-5" /></a>
                <a href="#" className="hover:text-blue-600 transition-colors"><Instagram className="h-5 w-5" /></a>
              </div>
            </div>
            
            <div>
              <h4 className="font-bold text-slate-800 mb-6">Product</h4>
              <ul className="space-y-4 text-sm text-slate-500">
                <li><a href="#" className="hover:text-blue-600 transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-blue-600 transition-colors">Integrations</a></li>
                <li><a href="#" className="hover:text-blue-600 transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-blue-600 transition-colors">Changelog</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-slate-800 mb-6">Resources</h4>
              <ul className="space-y-4 text-sm text-slate-500">
                <li><a href="#" className="hover:text-blue-600 transition-colors">Knowledge Hub</a></li>
                <li><a href="#" className="hover:text-blue-600 transition-colors">Customer Stories</a></li>
                <li><a href="#" className="hover:text-blue-600 transition-colors">Security Glossary</a></li>
                <li><a href="#" className="hover:text-blue-600 transition-colors">Help Center</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-slate-800 mb-6">Company</h4>
              <ul className="space-y-4 text-sm text-slate-500">
                <li><a href="#" className="hover:text-blue-600 transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-blue-600 transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-blue-600 transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-blue-600 transition-colors">Partners</a></li>
              </ul>
            </div>
          </div>
          
          <div className="pt-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center text-sm text-slate-500">
            <p>Nabeeh Cybersecurity © 2025. All rights reserved.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="hover:text-blue-600 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-blue-600 transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
