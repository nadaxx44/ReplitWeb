import React, { useState } from "react";
import {
  Shield,
  Lock,
  Search,
  BookOpen,
  PlayCircle,
  FileText,
  ChevronRight,
  Menu,
  X,
  CheckCircle,
  Mail,
  Phone,
  ArrowRight,
  Globe,
  Award
} from "lucide-react";

export function WarmCultural() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Reusable background pattern
  const IslamicPattern = () => (
    <svg
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.06, zIndex: 0 }}
      viewBox="0 0 200 200"
    >
      <defs>
        <pattern id="islamic" x="0" y="0" width="50" height="50" patternUnits="userSpaceOnUse">
          <polygon
            points="25,2 32,18 48,18 35,28 40,44 25,34 10,44 15,28 2,18 18,18"
            fill="none"
            stroke="#C4622D"
            strokeWidth="0.8"
          />
          <rect
            x="10"
            y="10"
            width="30"
            height="30"
            fill="none"
            stroke="#D4A017"
            strokeWidth="0.5"
            transform="rotate(45 25 25)"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#islamic)" />
    </svg>
  );

  return (
    <div className="min-h-screen bg-[#FEFAF4] font-sans text-slate-800 selection:bg-[#F5E6C8] selection:text-[#0F4C81]">
      {/* 1. Navbar */}
      <nav className="sticky top-0 z-50 bg-[#FEFAF4]/95 backdrop-blur-sm border-b-2 border-[#D4A017]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-2">
              <Shield className="h-8 w-8 text-[#0F4C81]" />
              <span className="text-3xl font-bold text-[#0F4C81] tracking-tight" style={{ fontFamily: "Georgia, serif" }}>
                BeAware
              </span>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center space-x-8">
              {["Services", "Awareness", "Knowledge Hub", "About"].map((item) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase().replace(" ", "-")}`}
                  className="text-[#4A3B32] hover:text-[#C4622D] font-medium transition-colors"
                >
                  {item}
                </a>
              ))}
              <button className="bg-[#C4622D] text-white px-6 py-2.5 rounded-md font-medium hover:bg-[#A95123] transition-colors shadow-sm">
                Take the Quiz
              </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-[#0F4C81] hover:text-[#C4622D]"
              >
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-[#FAF0DC] border-t border-[#F5E6C8]">
            <div className="px-2 pt-2 pb-4 space-y-1">
              {["Services", "Awareness", "Knowledge Hub", "About"].map((item) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase().replace(" ", "-")}`}
                  className="block px-3 py-2 text-base font-medium text-[#4A3B32] hover:bg-[#F5E6C8] hover:text-[#C4622D] rounded-md"
                >
                  {item}
                </a>
              ))}
              <div className="px-3 pt-2">
                <button className="w-full bg-[#C4622D] text-white px-4 py-2 rounded-md font-medium">
                  Take the Quiz
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* 2. Hero */}
      <section className="relative pt-24 pb-16 lg:pt-32 lg:pb-24 overflow-hidden">
        <IslamicPattern />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-2 lg:gap-12 items-center">
            <div className="mb-12 lg:mb-0 text-center lg:text-left">
              <h1 className="text-5xl lg:text-6xl font-bold text-[#0F4C81] leading-tight mb-6" style={{ fontFamily: "Georgia, serif" }}>
                Cybersecurity <br /> Built on Trust
              </h1>
              <p className="text-xl text-[#4A3B32] mb-8 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Protecting your digital assets with world-class security solutions and cultural awareness tailored for the region.
              </p>
              <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4">
                <button className="bg-[#0F4C81] text-white px-8 py-3.5 rounded-md font-medium hover:bg-[#0A365C] transition-colors shadow-md text-lg">
                  Explore Services
                </button>
                <button className="border-2 border-[#C4622D] text-[#C4622D] px-8 py-3.5 rounded-md font-medium hover:bg-[#C4622D] hover:text-white transition-colors text-lg">
                  Contact Us
                </button>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              {/* Hexagonal Decorative Element */}
              <div className="aspect-square relative flex items-center justify-center">
                <div className="absolute inset-0 bg-[#F5E6C8] rounded-full opacity-30 animate-pulse" style={{ transform: "scale(1.1)" }}></div>
                <div className="absolute inset-4 bg-[#FAF0DC] rounded-3xl rotate-45 border-4 border-[#D4A017] opacity-50"></div>
                <div className="absolute inset-8 bg-[#0F4C81] rounded-3xl -rotate-12 flex items-center justify-center overflow-hidden shadow-2xl border-4 border-[#C4622D]">
                  <div className="relative w-full h-full flex flex-col items-center justify-center p-8 text-center text-white">
                    <Shield className="h-24 w-24 mb-6 text-[#D4A017]" strokeWidth={1.5} />
                    <h3 className="text-2xl font-serif text-[#F5E6C8]">Secure. Vigilant. Resilient.</h3>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <div className="bg-[#FAF0DC] border-y border-[#F5E6C8]">
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: "500+", label: "Clients Protected" },
              { value: "99.9%", label: "Uptime Guaranteed" },
              { value: "24/7", label: "Security Monitoring" },
              { value: "100%", label: "Compliance Ready" }
            ].map((stat, i) => (
              <div key={i}>
                <div className="text-3xl md:text-4xl font-bold text-[#0F4C81] mb-2">{stat.value}</div>
                <div className="text-sm md:text-base text-[#C4622D] font-medium uppercase tracking-wider">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Services */}
      <section id="services" className="py-20 bg-[#F5E6C8]/40 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-[#0F4C81] inline-block pb-3 border-b-4 border-[#D4A017]" style={{ fontFamily: "Georgia, serif" }}>
              Our Services
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
            {[
              { title: "Phishing Simulations", icon: Mail, desc: "Test and train your workforce against sophisticated email attacks." },
              { title: "Security Audits", icon: Search, desc: "Comprehensive review of your IT infrastructure and security posture." },
              { title: "Data Protection", icon: Lock, desc: "Safeguard sensitive information from unauthorized access and breaches." }
            ].map((service, i) => (
              <div key={i} className="group bg-[#FEFAF4] border border-[#E5D5B5] p-8 rounded-lg shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#C4622D] transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300"></div>
                <div className="bg-[#FAF0DC] w-14 h-14 rounded-full flex items-center justify-center mb-6 border border-[#F5E6C8]">
                  <service.icon className="h-7 w-7 text-[#C4622D]" />
                </div>
                <h3 className="text-xl font-bold text-[#0F4C81] mb-3">{service.title}</h3>
                <p className="text-[#4A3B32] leading-relaxed">{service.desc}</p>
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:px-32">
             {[
              { title: "Incident Response", icon: Shield, desc: "Rapid action to mitigate damage during security events." },
              { title: "Compliance Readiness", icon: Award, desc: "Prepare your organization for national and international standards." }
            ].map((service, i) => (
              <div key={i} className="group bg-[#FEFAF4] border border-[#E5D5B5] p-8 rounded-lg shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#C4622D] transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300"></div>
                <div className="bg-[#FAF0DC] w-14 h-14 rounded-full flex items-center justify-center mb-6 border border-[#F5E6C8]">
                  <service.icon className="h-7 w-7 text-[#C4622D]" />
                </div>
                <h3 className="text-xl font-bold text-[#0F4C81] mb-3">{service.title}</h3>
                <p className="text-[#4A3B32] leading-relaxed">{service.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Awareness Content */}
      <section id="awareness" className="py-20 relative bg-[#FAF7F0] overflow-hidden">
        <IslamicPattern />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-[#0F4C81] inline-block pb-3 border-b-4 border-[#C4622D]" style={{ fontFamily: "Georgia, serif" }}>
              Awareness Content
            </h2>
            <p className="mt-4 text-[#4A3B32] max-w-2xl mx-auto text-lg">Educational resources tailored for the modern workforce.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Articles */}
            <div className="bg-white rounded-xl shadow-sm border border-[#F0E6D2] overflow-hidden">
              <div className="h-48 bg-[#F5E6C8] flex items-center justify-center relative">
                <BookOpen className="h-16 w-16 text-[#C4622D] opacity-80" />
                <span className="absolute top-4 right-4 bg-[#D4A017] text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">Articles</span>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-[#0F4C81] mb-3">Understanding Social Engineering</h3>
                <p className="text-[#4A3B32] mb-4 text-sm leading-relaxed">Learn how attackers manipulate human psychology to gain unauthorized access.</p>
                <button className="text-[#C4622D] font-medium flex items-center hover:text-[#0F4C81] transition-colors">
                  Read Article <ArrowRight className="ml-2 h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Videos */}
            <div className="bg-white rounded-xl shadow-sm border border-[#F0E6D2] overflow-hidden">
              <div className="h-48 bg-[#0F4C81] flex items-center justify-center relative">
                <PlayCircle className="h-16 w-16 text-[#FAF0DC] opacity-80" />
                <span className="absolute top-4 right-4 bg-[#C4622D] text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">Videos</span>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-[#0F4C81] mb-3">Safe Browsing Habits</h3>
                <p className="text-[#4A3B32] mb-4 text-sm leading-relaxed">A quick visual guide on how to spot malicious websites and protect your data online.</p>
                <button className="text-[#C4622D] font-medium flex items-center hover:text-[#0F4C81] transition-colors">
                  Watch Video <ArrowRight className="ml-2 h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Infographics */}
            <div className="bg-white rounded-xl shadow-sm border border-[#F0E6D2] overflow-hidden">
              <div className="h-48 bg-[#E07B54] flex items-center justify-center relative">
                <FileText className="h-16 w-16 text-[#FEFAF4] opacity-80" />
                <span className="absolute top-4 right-4 bg-[#0F4C81] text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">Infographics</span>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-[#0F4C81] mb-3">Password Security Checklist</h3>
                <p className="text-[#4A3B32] mb-4 text-sm leading-relaxed">Download our easy-to-follow guide for creating and managing strong passwords.</p>
                <button className="text-[#C4622D] font-medium flex items-center hover:text-[#0F4C81] transition-colors">
                  View Infographic <ArrowRight className="ml-2 h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Knowledge Hub */}
      <section id="knowledge-hub" className="py-20 bg-[#FEFAF4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-4xl font-bold text-[#0F4C81] inline-block pb-3 border-b-4 border-[#D4A017]" style={{ fontFamily: "Georgia, serif" }}>
                Knowledge Hub
              </h2>
            </div>
            <button className="hidden sm:flex text-[#0F4C81] font-medium items-center hover:text-[#C4622D] transition-colors">
              View All <ArrowRight className="ml-2 h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {[
              { title: "The Rise of AI in Cyber Threats", date: "Oct 12, 2025", category: "Threat Intelligence" },
              { title: "Building a Security-First Culture", date: "Sep 28, 2025", category: "Corporate Strategy" }
            ].map((article, i) => (
              <div key={i} className="flex flex-col sm:flex-row gap-6 group cursor-pointer">
                <div className="w-full sm:w-1/3 aspect-video sm:aspect-square bg-[#FAF0DC] rounded-lg overflow-hidden relative">
                  <div className="absolute inset-0 bg-[#C4622D]/10 group-hover:bg-[#C4622D]/20 transition-colors"></div>
                  <BookOpen className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-10 w-10 text-[#0F4C81] opacity-50" />
                </div>
                <div className="flex-1 flex flex-col justify-center">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xs font-bold text-[#C4622D] uppercase tracking-wider">{article.category}</span>
                    <span className="text-xs text-slate-500">• {article.date}</span>
                  </div>
                  <h3 className="text-2xl font-bold text-[#0F4C81] mb-3 group-hover:text-[#C4622D] transition-colors">{article.title}</h3>
                  <p className="text-[#4A3B32] mb-4 line-clamp-2">Discover the latest trends and essential strategies to keep your organization ahead of emerging vulnerabilities.</p>
                  <span className="text-[#0F4C81] font-medium flex items-center text-sm group-hover:underline">
                    Read More <ChevronRight className="ml-1 h-4 w-4" />
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center sm:hidden">
            <button className="text-[#0F4C81] font-medium inline-flex items-center hover:text-[#C4622D] transition-colors">
              View All Articles <ArrowRight className="ml-2 h-5 w-5" />
            </button>
          </div>
        </div>
      </section>

      {/* 6. About */}
      <section id="about" className="py-0 relative">
        <div className="flex flex-col lg:flex-row w-full min-h-[500px]">
          {/* Left panel */}
          <div className="lg:w-1/2 bg-[#F5E6C8] relative p-12 lg:p-24 flex items-center justify-center overflow-hidden">
            <IslamicPattern />
            <div className="relative z-10 text-center lg:text-left">
              <Shield className="h-16 w-16 text-[#D4A017] mb-8 mx-auto lg:mx-0" />
              <blockquote className="text-3xl lg:text-4xl font-serif italic text-[#0F4C81] leading-relaxed mb-6">
                "We believe that true security is rooted in awareness, trust, and local understanding."
              </blockquote>
              <div className="w-20 h-1 bg-[#C4622D] mx-auto lg:mx-0 mb-4"></div>
              <p className="text-lg text-[#4A3B32] font-medium uppercase tracking-widest">Our Mission</p>
            </div>
          </div>
          
          {/* Right panel */}
          <div className="lg:w-1/2 bg-[#0F4C81] p-12 lg:p-24 flex items-center">
            <div className="max-w-xl text-white">
              <h2 className="text-4xl font-bold mb-8 text-[#FAF0DC]" style={{ fontFamily: "Georgia, serif" }}>About BeAware</h2>
              <p className="text-[#F5E6C8] text-lg mb-8 leading-relaxed opacity-90">
                Founded with a deep understanding of the region's unique digital landscape, we provide localized cybersecurity solutions that resonate with your workforce.
              </p>
              <ul className="space-y-6">
                {[
                  "Culturally resonant training modules",
                  "Expert team with regional experience",
                  "Continuous threat monitoring",
                  "Adaptive learning pathways"
                ].map((item, i) => (
                  <li key={i} className="flex items-start">
                    <CheckCircle className="h-6 w-6 text-[#D4A017] mr-4 flex-shrink-0" />
                    <span className="text-[#FEFAF4] text-lg">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Regulatory Compliance */}
      <section className="py-20 bg-[#FEFAF4] border-b border-[#F5E6C8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-[#0F4C81] mb-12 inline-block pb-3 border-b-2 border-[#D4A017]" style={{ fontFamily: "Georgia, serif" }}>
            Trusted by Regulatory Authorities
          </h2>
          
          <div className="flex flex-wrap justify-center gap-4 md:gap-6">
            {["NCA", "SAMA", "SDAIA", "CST", "ISO 27001", "NIST CSF", "CIS Controls"].map((badge) => (
              <div key={badge} className="bg-[#FAF0DC] border border-[#C4622D]/30 px-6 py-3 rounded-full shadow-sm hover:shadow-md hover:border-[#C4622D] transition-all cursor-default flex items-center space-x-2">
                <Shield className="h-4 w-4 text-[#C4622D]" />
                <span className="font-bold text-[#0F4C81]">{badge}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Contact */}
      <section className="py-24 relative bg-[#FAF7F0] overflow-hidden">
        <IslamicPattern />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 border border-[#F5E6C8]">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-[#0F4C81] mb-4" style={{ fontFamily: "Georgia, serif" }}>Get in Touch</h2>
              <p className="text-[#4A3B32]">Ready to secure your organization? Contact our team today.</p>
            </div>
            
            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-[#0F4C81] mb-2">First Name</label>
                  <input type="text" className="w-full bg-[#FEFAF4] border border-[#E5D5B5] rounded-md px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#C4622D] focus:border-transparent transition-all" placeholder="Enter your name" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0F4C81] mb-2">Email Address</label>
                  <input type="email" className="w-full bg-[#FEFAF4] border border-[#E5D5B5] rounded-md px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#C4622D] focus:border-transparent transition-all" placeholder="you@company.com" />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#0F4C81] mb-2">Message</label>
                <textarea rows={4} className="w-full bg-[#FEFAF4] border border-[#E5D5B5] rounded-md px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#C4622D] focus:border-transparent transition-all" placeholder="How can we help you?"></textarea>
              </div>
              
              <button type="button" className="w-full bg-[#0F4C81] text-white font-bold py-4 rounded-md hover:bg-[#0A365C] transition-colors shadow-md text-lg flex justify-center items-center">
                Send Message <ArrowRight className="ml-2 h-5 w-5" />
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* 9. Footer */}
      <footer className="bg-[#0F4C81] text-[#FEFAF4] relative overflow-hidden pt-16">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#D4A017] via-[#C4622D] to-[#D4A017]"></div>
        
        {/* Abstract geometric background decoration */}
        <div className="absolute -bottom-40 -right-40 w-96 h-96 border-[40px] border-[#135A96] rounded-full opacity-50"></div>
        <div className="absolute top-10 -left-20 w-64 h-64 border-[20px] border-[#135A96] rounded-full opacity-50"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pb-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="md:col-span-1">
              <div className="flex items-center space-x-2 mb-6">
                <Shield className="h-8 w-8 text-[#D4A017]" />
                <span className="text-2xl font-bold tracking-tight" style={{ fontFamily: "Georgia, serif" }}>
                  BeAware
                </span>
              </div>
              <p className="text-[#FAF0DC] mb-6 text-sm leading-relaxed opacity-80">
                Empowering organizations across the region with culturally resonant cybersecurity awareness and robust defense solutions.
              </p>
              <div className="flex space-x-4">
                {/* Social placeholders */}
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="w-8 h-8 rounded-full bg-[#135A96] flex items-center justify-center hover:bg-[#C4622D] transition-colors cursor-pointer">
                    <Globe className="h-4 w-4" />
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="text-lg font-bold mb-6 text-[#D4A017] uppercase tracking-wider text-sm">Solutions</h4>
              <ul className="space-y-3 text-sm text-[#FAF0DC] opacity-80">
                <li className="hover:text-white hover:translate-x-1 transition-all cursor-pointer">Phishing Simulations</li>
                <li className="hover:text-white hover:translate-x-1 transition-all cursor-pointer">Security Audits</li>
                <li className="hover:text-white hover:translate-x-1 transition-all cursor-pointer">Compliance Readiness</li>
                <li className="hover:text-white hover:translate-x-1 transition-all cursor-pointer">Incident Response</li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-bold mb-6 text-[#D4A017] uppercase tracking-wider text-sm">Company</h4>
              <ul className="space-y-3 text-sm text-[#FAF0DC] opacity-80">
                <li className="hover:text-white hover:translate-x-1 transition-all cursor-pointer">About Us</li>
                <li className="hover:text-white hover:translate-x-1 transition-all cursor-pointer">Careers</li>
                <li className="hover:text-white hover:translate-x-1 transition-all cursor-pointer">News & Press</li>
                <li className="hover:text-white hover:translate-x-1 transition-all cursor-pointer">Contact</li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-bold mb-6 text-[#D4A017] uppercase tracking-wider text-sm">Contact Us</h4>
              <ul className="space-y-4 text-sm text-[#FAF0DC] opacity-80">
                <li className="flex items-start">
                  <Globe className="h-5 w-5 mr-3 text-[#C4622D] flex-shrink-0" />
                  <span>Riyadh, Kingdom of Saudi Arabia</span>
                </li>
                <li className="flex items-center">
                  <Phone className="h-5 w-5 mr-3 text-[#C4622D] flex-shrink-0" />
                  <span>+966 11 123 4567</span>
                </li>
                <li className="flex items-center">
                  <Mail className="h-5 w-5 mr-3 text-[#C4622D] flex-shrink-0" />
                  <span>info@example.com</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
        
        <div className="border-t border-[#135A96] bg-[#0A365C]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm text-[#FAF0DC] opacity-60 mb-4 md:mb-0">
              Nabeeh Cybersecurity © 2025. All rights reserved.
            </p>
            <div className="flex space-x-6 text-sm text-[#FAF0DC] opacity-60">
              <span className="hover:text-white cursor-pointer">Privacy Policy</span>
              <span className="hover:text-white cursor-pointer">Terms of Service</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
