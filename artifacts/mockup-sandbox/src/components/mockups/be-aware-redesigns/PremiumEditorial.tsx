import React, { useState } from "react";
import { ArrowRight, Shield, BookOpen, GraduationCap, ArrowUpRight, Check, Menu, X, Mail } from "lucide-react";

export function PremiumEditorial() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-gray-900 font-sans selection:bg-[#0F4C81] selection:text-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-16">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center">
              <span className="text-[#0F4C81] font-bold text-2xl tracking-tight">BeAware.</span>
            </div>
            
            {/* Desktop Nav */}
            <div className="hidden md:flex items-center space-x-10">
              <a href="#services" className="text-gray-500 hover:text-[#0F4C81] text-sm font-medium transition-colors">Services</a>
              <a href="#awareness" className="text-gray-500 hover:text-[#0F4C81] text-sm font-medium transition-colors">Awareness</a>
              <a href="#knowledge" className="text-gray-500 hover:text-[#0F4C81] text-sm font-medium transition-colors">Knowledge Hub</a>
              <a href="#about" className="text-gray-500 hover:text-[#0F4C81] text-sm font-medium transition-colors">About</a>
              <a href="#quiz" className="text-[#0F4C81] font-medium text-sm border-b border-[#0F4C81] pb-0.5 hover:text-blue-900 flex items-center gap-1 group">
                Take the Quiz <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </a>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center">
              <button 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-gray-900 focus:outline-none"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-gray-200 px-6 py-4 space-y-4">
            <a href="#services" className="block text-gray-600 font-medium">Services</a>
            <a href="#awareness" className="block text-gray-600 font-medium">Awareness</a>
            <a href="#knowledge" className="block text-gray-600 font-medium">Knowledge Hub</a>
            <a href="#about" className="block text-gray-600 font-medium">About</a>
            <a href="#quiz" className="block text-[#0F4C81] font-medium">Take the Quiz →</a>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-32 px-6 lg:px-16 max-w-7xl mx-auto bg-white overflow-hidden border-b border-gray-200">
        <div className="absolute top-10 left-0 text-[18rem] font-black text-gray-50 opacity-50 select-none pointer-events-none tracking-tighter leading-none -z-10">
          CYBER
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10">
          <div className="lg:col-span-10">
            <h1 className="text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-[1.1] text-gray-900 mb-8">
              Protecting What <br />
              <span className="text-[#0F4C81] font-serif italic">Matters Most</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-500 max-w-2xl mb-12 leading-relaxed">
              We empower organizations through authoritative cybersecurity consulting, robust compliance frameworks, and comprehensive human awareness training.
            </p>
            
            <div className="flex flex-wrap items-center gap-6">
              <button className="bg-[#0F4C81] text-white px-8 py-4 rounded-none font-medium hover:bg-blue-900 transition-colors flex items-center gap-2 group text-sm tracking-wide uppercase">
                Partner with us
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <button className="bg-transparent border border-gray-300 text-gray-900 px-8 py-4 rounded-none font-medium hover:border-[#0F4C81] hover:text-[#0F4C81] transition-colors text-sm tracking-wide uppercase">
                Explore Services
              </button>
            </div>
          </div>
        </div>

        <div className="mt-32 pt-16 border-t border-gray-200 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <div className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 font-serif">150+</div>
            <div className="text-sm text-gray-500 uppercase tracking-wider font-medium">Enterprise Clients</div>
          </div>
          <div>
            <div className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 font-serif">10M+</div>
            <div className="text-sm text-gray-500 uppercase tracking-wider font-medium">Threats Mitigated</div>
          </div>
          <div>
            <div className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 font-serif">99%</div>
            <div className="text-sm text-gray-500 uppercase tracking-wider font-medium">Compliance Rate</div>
          </div>
          <div>
            <div className="text-4xl md:text-5xl font-bold text-gray-900 mb-2 font-serif">24/7</div>
            <div className="text-sm text-gray-500 uppercase tracking-wider font-medium">Active Monitoring</div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-32 px-6 lg:px-16 max-w-7xl mx-auto relative border-b border-gray-200">
        <div className="absolute top-20 right-10 text-9xl font-black text-gray-100 select-none pointer-events-none -z-10">
          01
        </div>
        
        <div className="mb-20">
          <h2 className="text-sm text-gray-500 uppercase tracking-widest font-bold mb-4">Our Expertise</h2>
          <h3 className="text-4xl md:text-5xl font-bold text-gray-900 font-serif">Consulting & Strategy</h3>
        </div>

        <div className="flex flex-col border-t border-gray-200">
          {[
            { num: "01", title: "GRC Consulting", desc: "Governance, Risk, and Compliance frameworks tailored to your industry's specific regulatory demands." },
            { num: "02", title: "ISMS Implementation", desc: "End-to-end implementation of Information Security Management Systems aligned with ISO 27001." },
            { num: "03", title: "Vulnerability Assessment", desc: "Comprehensive scanning and penetration testing to identify and remediate security weaknesses." },
            { num: "04", title: "Incident Response", desc: "Rapid deployment protocols and strategies to mitigate damage during active security breaches." },
          ].map((service, idx) => (
            <div key={idx} className="group border-b border-gray-200 py-12 flex flex-col md:flex-row gap-8 items-start md:items-center hover:bg-white transition-colors relative">
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#0F4C81] scale-y-0 group-hover:scale-y-100 transition-transform origin-top"></div>
              <div className="text-2xl font-serif text-gray-300 w-16 md:pl-8">{service.num}.</div>
              <div className="text-2xl md:text-3xl font-bold text-gray-900 md:w-1/3">{service.title}</div>
              <div className="text-lg text-gray-500 md:w-1/2 leading-relaxed">{service.desc}</div>
              <div className="md:ml-auto">
                <button className="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center group-hover:border-[#0F4C81] group-hover:bg-[#0F4C81] group-hover:text-white transition-all">
                  <ArrowUpRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Awareness Content Section */}
      <section id="awareness" className="py-32 px-6 lg:px-16 max-w-7xl mx-auto relative border-b border-gray-200">
        <div className="absolute top-20 right-10 text-9xl font-black text-gray-100 select-none pointer-events-none -z-10">
          02
        </div>
        
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
          <div>
            <h2 className="text-sm text-gray-500 uppercase tracking-widest font-bold mb-4">Human Firewall</h2>
            <h3 className="text-4xl md:text-5xl font-bold text-gray-900 font-serif">Awareness Materials</h3>
          </div>
          <button className="text-[#0F4C81] font-medium border-b border-[#0F4C81] pb-1 hover:text-blue-900 flex items-center gap-2 group self-start md:self-auto">
            View All Materials <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { tag: "Phishing", title: "Identifying Sophisticated Email Threats", type: "Poster" },
            { tag: "Social Engineering", title: "The Psychology of Cyber Manipulation", type: "Video" },
            { tag: "Password Security", title: "Beyond Length: Modern Authentication", type: "Guide" },
          ].map((item, idx) => (
            <div key={idx} className="group cursor-pointer">
              <div className="aspect-[4/5] bg-gray-200 mb-6 relative overflow-hidden flex items-center justify-center border border-gray-200">
                <div className="absolute inset-0 bg-gray-100 group-hover:scale-105 transition-transform duration-700 ease-in-out"></div>
                <div className="relative z-10 text-gray-400 font-serif italic text-lg">{item.type} Placeholder</div>
              </div>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0F4C81]">{item.tag}</span>
                <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                <span className="text-xs text-gray-500 uppercase">{item.type}</span>
              </div>
              <h4 className="text-2xl font-bold text-gray-900 leading-snug group-hover:text-[#0F4C81] transition-colors">
                {item.title}
              </h4>
            </div>
          ))}
        </div>
      </section>

      {/* Knowledge Hub Section */}
      <section id="knowledge" className="py-32 px-6 lg:px-16 max-w-7xl mx-auto relative border-b border-gray-200 bg-white">
        <div className="absolute top-20 right-10 text-9xl font-black text-gray-50 select-none pointer-events-none -z-10">
          03
        </div>
        
        <div className="mb-20">
          <h2 className="text-sm text-gray-500 uppercase tracking-widest font-bold mb-4">Insights</h2>
          <h3 className="text-4xl md:text-5xl font-bold text-gray-900 font-serif">Knowledge Hub</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="group cursor-pointer">
            <div className="aspect-video bg-gray-100 mb-8 border border-gray-200 overflow-hidden relative">
              <div className="absolute inset-0 bg-gray-200 group-hover:scale-105 transition-transform duration-700 ease-in-out"></div>
              <div className="absolute inset-0 flex items-center justify-center text-gray-400 font-serif italic">Article Image Placeholder</div>
            </div>
            <div className="text-sm text-gray-500 mb-4 font-medium">OCTOBER 15, 2024 · 8 MIN READ</div>
            <h4 className="text-3xl font-bold text-gray-900 mb-4 leading-tight group-hover:text-[#0F4C81] transition-colors">
              The Evolution of Zero Trust Architecture in Enterprise Environments
            </h4>
            <p className="text-lg text-gray-600 mb-6 leading-relaxed">
              Analyzing the shift from perimeter-based security to identity-centric access controls, and how leading organizations are adapting their infrastructure.
            </p>
            <div className="text-[#0F4C81] font-medium flex items-center gap-2">
              Read Article <ArrowRight className="w-4 h-4" />
            </div>
          </div>
          
          <div className="group cursor-pointer">
            <div className="aspect-video bg-gray-100 mb-8 border border-gray-200 overflow-hidden relative">
              <div className="absolute inset-0 bg-gray-200 group-hover:scale-105 transition-transform duration-700 ease-in-out"></div>
              <div className="absolute inset-0 flex items-center justify-center text-gray-400 font-serif italic">Article Image Placeholder</div>
            </div>
            <div className="text-sm text-gray-500 mb-4 font-medium">SEPTEMBER 28, 2024 · 12 MIN READ</div>
            <h4 className="text-3xl font-bold text-gray-900 mb-4 leading-tight group-hover:text-[#0F4C81] transition-colors">
              Regulatory Compliance Readiness: Preparing for the New NCA Guidelines
            </h4>
            <p className="text-lg text-gray-600 mb-6 leading-relaxed">
              A comprehensive breakdown of the latest regulatory requirements and actionable steps to ensure your organization remains compliant and secure.
            </p>
            <div className="text-[#0F4C81] font-medium flex items-center gap-2">
              Read Article <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-32 px-6 lg:px-16 max-w-7xl mx-auto relative border-b border-gray-200">
        <div className="absolute top-20 right-10 text-9xl font-black text-gray-100 select-none pointer-events-none -z-10">
          04
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div>
            <h2 className="text-sm text-gray-500 uppercase tracking-widest font-bold mb-10">Philosophy</h2>
            <blockquote className="text-4xl md:text-5xl font-serif text-[#0F4C81] leading-[1.2] font-bold">
              "Cybersecurity begins with human awareness. Technology alone cannot protect an organization if its people remain vulnerable."
            </blockquote>
          </div>
          <div className="space-y-8">
            <p className="text-xl text-gray-600 leading-relaxed pb-8 border-b border-gray-200">
              We approach security holistically, understanding that the strongest defense combines rigorous technical controls with an empowered, educated workforce.
            </p>
            <ul className="space-y-6">
              {[
                "Evidence-based risk methodologies",
                "Culturally-tailored awareness campaigns",
                "Board-level strategic advisory",
                "Measurable compliance outcomes"
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-4">
                  <div className="mt-1 bg-[#0F4C81] rounded-full p-1">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                  <span className="text-lg font-medium text-gray-800">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Regulatory Compliance Section */}
      <section className="py-32 px-6 lg:px-16 max-w-7xl mx-auto relative border-b border-gray-200 bg-white">
        <div className="absolute top-20 right-10 text-9xl font-black text-gray-50 select-none pointer-events-none -z-10">
          05
        </div>
        
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 font-serif">Trusted by industry regulators</h2>
          <p className="text-lg text-gray-500">We ensure compliance with the most rigorous national and international standards.</p>
        </div>

        <div className="flex flex-wrap justify-center gap-4 md:gap-6">
          {["NCA", "SAMA", "SDAIA", "CST", "ISO 27001", "NIST CSF", "CIS Controls"].map((body, i) => (
            <div key={i} className="px-6 py-3 border border-gray-200 rounded-full text-gray-700 font-medium text-sm md:text-base hover:border-[#0F4C81] hover:text-[#0F4C81] transition-colors cursor-default bg-[#FAFAF8]">
              {body}
            </div>
          ))}
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-32 px-6 lg:px-16 max-w-7xl mx-auto relative">
        <div className="absolute top-20 right-10 text-9xl font-black text-gray-100 select-none pointer-events-none -z-10">
          06
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          <div>
            <h2 className="text-sm text-gray-500 uppercase tracking-widest font-bold mb-4">Engage</h2>
            <h3 className="text-4xl md:text-5xl font-bold text-gray-900 font-serif mb-8">Secure Your Future.</h3>
            <p className="text-xl text-gray-600 mb-12">
              Contact our advisory team to discuss your organization's security posture and compliance requirements.
            </p>
            
            <div className="space-y-6">
              <div className="flex items-center gap-4 text-gray-700">
                <Mail className="w-5 h-5 text-[#0F4C81]" />
                <span className="text-lg">advisory@beaware.com</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-10 border border-gray-200 shadow-sm">
            <form className="space-y-8" onSubmit={(e) => e.preventDefault()}>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Organization Name</label>
                <input 
                  type="text" 
                  className="w-full bg-transparent border-0 border-b border-gray-300 py-3 text-lg focus:ring-0 focus:border-[#0F4C81] transition-colors outline-none"
                  placeholder="Enter company name"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Contact Person</label>
                <input 
                  type="text" 
                  className="w-full bg-transparent border-0 border-b border-gray-300 py-3 text-lg focus:ring-0 focus:border-[#0F4C81] transition-colors outline-none"
                  placeholder="Full name"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Email Address</label>
                <input 
                  type="email" 
                  className="w-full bg-transparent border-0 border-b border-gray-300 py-3 text-lg focus:ring-0 focus:border-[#0F4C81] transition-colors outline-none"
                  placeholder="Corporate email"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Inquiry Details</label>
                <textarea 
                  rows={3}
                  className="w-full bg-transparent border-0 border-b border-gray-300 py-3 text-lg focus:ring-0 focus:border-[#0F4C81] transition-colors outline-none resize-none"
                  placeholder="How can we assist you?"
                ></textarea>
              </div>
              <button className="w-full bg-[#0F4C81] text-white px-8 py-5 text-sm font-bold uppercase tracking-widest hover:bg-blue-900 transition-colors mt-4">
                Submit Inquiry
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white pt-16 pb-8 px-6 lg:px-16">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center mb-12">
            <div className="text-[#0F4C81] font-bold text-3xl tracking-tight mb-6 md:mb-0">
              BeAware.
            </div>
            <div className="flex gap-8 text-sm font-medium text-gray-500">
              <a href="#" className="hover:text-[#0F4C81]">Privacy Policy</a>
              <a href="#" className="hover:text-[#0F4C81]">Terms of Service</a>
              <a href="#" className="hover:text-[#0F4C81]">Client Portal</a>
            </div>
          </div>
          <div className="border-t border-gray-200 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
            <p>Nabeeh Cybersecurity © 2025. All rights reserved.</p>
            <p className="mt-4 md:mt-0">Designed for excellence.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
