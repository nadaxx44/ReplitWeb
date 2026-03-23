import React, { useState } from "react";
import { ArrowRight, Terminal, ShieldAlert, FileWarning, Eye, AlertTriangle, Fingerprint, Lock, Shield, Mail, ArrowUpRight } from "lucide-react";

export function BrutalistBold() {
  const [hoveredService, setHoveredService] = useState<number | null>(null);

  const services = [
    { num: "01", title: "PENETRATION TESTING", desc: "WE BREAK IN BEFORE THEY DO. RELENTLESS ASSAULT ON YOUR SYSTEMS TO FIND THE CRACKS." },
    { num: "02", title: "COMPLIANCE & AUDIT", desc: "NCA, SAMA, ISO 27001. NO EXCUSES. RIGOROUS CHECKLISTS AND MERCILESS OVERSIGHT." },
    { num: "03", title: "INCIDENT RESPONSE", desc: "WHEN THE WORST HAPPENS, WE STOP THE BLEEDING. RAPID DEPLOYMENT. ZERO HESITATION." },
    { num: "04", title: "SECURITY ARCHITECTURE", desc: "BUILDING FORTRESSES. DESIGNING INFRASTRUCTURE THAT WITHSTANDS HOSTILE ENVIRONMENTS." },
    { num: "05", title: "RISK ASSESSMENT", desc: "IDENTIFYING YOUR WEAKEST LINKS. QUANTIFYING THREATS. ELIMINATING BLIND SPOTS." },
    { num: "06", title: "MANAGED SOC", desc: "24/7/365 SURVEILLANCE. WE NEVER SLEEP. ALWAYS WATCHING YOUR PERIMETER." },
    { num: "07", title: "RED TEAMING", desc: "FULL-SCALE SIMULATED ATTACKS. TESTING YOUR DEFENSES AGAINST ADVANCED PERSISTENT THREATS." },
  ];

  const complianceBadges = [
    "NCA", "SAMA", "SDAIA", "CST", "ISO 27001", "NIST CSF", "CIS CONTROLS"
  ];

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-[#FFE500] selection:text-black w-full overflow-x-hidden">
      {/* NAVBAR */}
      <nav className="fixed top-0 w-full z-50 bg-black border-b-[3px] border-white px-4 py-4 flex flex-col md:flex-row justify-between items-center gap-4 uppercase font-bold tracking-widest text-sm">
        <div className="flex items-center gap-2">
          <Terminal className="w-8 h-8 text-[#FFE500]" />
          <span className="text-2xl font-black tracking-tighter">BEAWARE.</span>
        </div>
        <div className="hidden md:flex gap-8 font-mono">
          <a href="#services" className="hover:text-[#FFE500] hover:bg-white px-2 py-1 transition-colors">SERVICES</a>
          <a href="#hub" className="hover:text-[#FFE500] hover:bg-white px-2 py-1 transition-colors">HUB</a>
          <a href="#about" className="hover:text-[#FFE500] hover:bg-white px-2 py-1 transition-colors">ABOUT</a>
        </div>
        <button className="border-[3px] border-[#FFE500] bg-[#FFE500] text-black px-6 py-2 font-black hover:bg-black hover:text-[#FFE500] transition-colors rounded-none">
          TAKE THE QUIZ
        </button>
      </nav>

      {/* HERO */}
      <header className="pt-32 pb-16 px-4 md:px-12 border-b-[6px] border-[#FFE500] relative overflow-hidden">
        <div className="absolute top-20 right-[-10%] opacity-10 pointer-events-none">
          <ShieldAlert className="w-[800px] h-[800px] text-[#FFE500]" />
        </div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <p className="font-mono text-[#FFE500] text-xl md:text-2xl mb-4 font-bold uppercase tracking-[0.5em]">&gt; SYSTEM BREACH IMMINENT_</p>
          <h1 className="text-7xl md:text-[10rem] font-black leading-[0.85] tracking-tighter uppercase mb-12">
            <span className="block">BE</span>
            <span className="block text-[#FFE500]">AWARE.</span>
            <span className="block text-3xl md:text-5xl mt-6 tracking-normal">OR BE A VICTIM.</span>
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-3 border-[3px] border-white mt-24">
            <div className="p-8 border-b-[3px] md:border-b-0 md:border-r-[3px] border-white hover:bg-white hover:text-black transition-colors group">
              <p className="font-mono text-sm uppercase tracking-widest mb-4 opacity-70 group-hover:opacity-100 group-hover:font-bold">THREATS BLOCKED</p>
              <p className="text-5xl md:text-7xl font-black">2.4M+</p>
            </div>
            <div className="p-8 border-b-[3px] md:border-b-0 md:border-r-[3px] border-white hover:bg-[#FFE500] hover:text-black transition-colors group">
              <p className="font-mono text-sm uppercase tracking-widest mb-4 opacity-70 group-hover:opacity-100 group-hover:font-bold">RESPONSE TIME</p>
              <p className="text-5xl md:text-7xl font-black">&lt;15m</p>
            </div>
            <div className="p-8 hover:bg-[#FF3131] transition-colors group">
              <p className="font-mono text-sm uppercase tracking-widest mb-4 opacity-70 group-hover:opacity-100 group-hover:font-bold">COMPROMISE RATE</p>
              <p className="text-5xl md:text-7xl font-black">0.0%</p>
            </div>
          </div>
        </div>
      </header>

      {/* SERVICES */}
      <section id="services" className="bg-white text-black py-24 px-4 md:px-12 border-b-[6px] border-black">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-6xl md:text-9xl font-black uppercase tracking-tighter mb-16">SERVICES.</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t-[4px] border-l-[4px] border-black">
            {services.map((service, idx) => (
              <div 
                key={service.num}
                className={`
                  p-8 border-b-[4px] border-r-[4px] border-black 
                  transition-all duration-0 cursor-crosshair relative overflow-hidden
                  ${hoveredService === idx ? 'bg-black text-white' : 'bg-white text-black'}
                  ${idx === 6 ? 'md:col-span-2 lg:col-span-3 bg-[#FFE500] hover:bg-[#FF3131]' : ''}
                `}
                onMouseEnter={() => setHoveredService(idx)}
                onMouseLeave={() => setHoveredService(null)}
              >
                <div className="flex justify-between items-start mb-16">
                  <span className="text-4xl font-black font-mono">{service.num}</span>
                  <ArrowUpRight className={`w-12 h-12 ${hoveredService === idx ? 'text-[#FFE500]' : 'text-black'}`} />
                </div>
                <h3 className="text-3xl md:text-4xl font-black uppercase leading-none mb-4">{service.title}</h3>
                <p className="font-mono text-sm uppercase tracking-wider font-bold">{service.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AWARENESS CONTENT */}
      <section className="bg-black text-white py-24 px-4 md:px-12 border-b-[6px] border-[#FFE500]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
            <h2 className="text-5xl md:text-8xl font-black uppercase tracking-tighter leading-none">AWARENESS<br/><span className="text-[#FFE500]">CONTENT.</span></h2>
            <button className="border-[3px] border-white px-8 py-4 font-black uppercase hover:bg-white hover:text-black transition-colors rounded-none flex items-center gap-2">
              VIEW ALL MEDIA <ArrowRight />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: "PHISHING SECRETS", type: "VIDEO", icon: <Eye className="w-16 h-16" /> },
              { title: "SOCIAL ENGINEERING", type: "INFOGRAPHIC", icon: <FileWarning className="w-16 h-16" /> },
              { title: "PASSWORD BREACHES", type: "INTERACTIVE", icon: <Lock className="w-16 h-16" /> }
            ].map((item, i) => (
              <div key={i} className="border-[4px] border-[#FFE500] p-8 hover:bg-[#FFE500] hover:text-black transition-colors group relative cursor-pointer min-h-[400px] flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  {item.icon}
                  <span className="font-mono text-sm border-[2px] border-current px-2 py-1 font-bold">{item.type}</span>
                </div>
                <div>
                  <h3 className="text-4xl font-black uppercase leading-none">{item.title}</h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* KNOWLEDGE HUB */}
      <section id="hub" className="bg-white text-black py-24 px-4 md:px-12 border-b-[6px] border-black">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-4">
              <h2 className="text-6xl md:text-8xl font-black uppercase tracking-tighter leading-none mb-8">HUB.</h2>
              <p className="font-mono font-bold text-lg uppercase mb-8 border-l-[4px] border-black pl-4">INTEL, REPORTS, AND TACTICS TO STAY AHEAD OF THE ADVERSARY.</p>
              <button className="w-full border-[4px] border-black bg-black text-white px-8 py-6 font-black text-2xl uppercase hover:bg-[#FFE500] hover:text-black hover:border-[#FFE500] transition-colors rounded-none flex items-center justify-between">
                READ MORE <Terminal />
              </button>
            </div>

            <div className="lg:col-span-8 flex flex-col gap-8">
              {[
                { date: "OCT 24, 2025", title: "THE RISE OF AI-DRIVEN RANSOMWARE MULTIPLIERS", tag: "THREAT INTEL" },
                { date: "SEP 12, 2025", title: "ZERO-TRUST IS DEAD. WHAT COMES NEXT?", tag: "ARCHITECTURE" }
              ].map((article, i) => (
                <div key={i} className="border-[4px] border-black p-8 hover:bg-black hover:text-white transition-colors cursor-pointer group flex flex-col md:flex-row gap-8 items-start md:items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-4">
                      <span className="font-mono font-bold bg-[#FFE500] text-black px-2 py-1 text-sm group-hover:border-[2px] group-hover:border-[#FFE500]">{article.tag}</span>
                      <span className="font-mono text-sm font-bold opacity-60 group-hover:opacity-100">{article.date}</span>
                    </div>
                    <h3 className="text-3xl md:text-5xl font-black uppercase leading-tight">{article.title}</h3>
                  </div>
                  <div className="border-[3px] border-black group-hover:border-white p-4 rounded-full group-hover:bg-[#FFE500] group-hover:text-black transition-colors shrink-0">
                    <ArrowRight className="w-8 h-8" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="bg-black text-white py-32 px-4 md:px-12 overflow-hidden relative">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="relative">
            <div className="text-[12rem] md:text-[20rem] font-black text-[#FFE500] leading-none tracking-tighter relative z-10 -ml-4 md:-ml-12">10+</div>
            <div className="absolute top-1/2 left-0 transform -translate-y-1/2 text-5xl md:text-8xl font-black uppercase tracking-widest mix-blend-difference pointer-events-none w-[200%]">YEARS OF<br/>DEFENSE</div>
          </div>
          <div className="border-l-[6px] border-[#FFE500] pl-8 md:pl-16 space-y-8">
            <h2 className="text-5xl font-black uppercase leading-none">SINCE 2014, WE HAVE STOOD BETWEEN OUR CLIENTS AND TOTAL RUIN.</h2>
            <p className="font-mono text-xl uppercase font-bold text-gray-400">NABEEH CYBERSECURITY IS NOT A CONSULTANCY. WE ARE A SHIELD. WE DO NOT OFFER SUGGESTIONS. WE ENFORCE PROTOCOLS.</p>
            <div className="flex gap-4">
              <Shield className="w-16 h-16 text-[#FFE500]" />
              <Fingerprint className="w-16 h-16 text-[#FF3131]" />
            </div>
          </div>
        </div>
      </section>

      {/* COMPLIANCE */}
      <section className="bg-white text-black py-24 px-4 md:px-12 border-y-[6px] border-black">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-6xl md:text-8xl font-black uppercase tracking-tighter text-center mb-16">COMPLIANCE.</h2>
          <div className="flex flex-wrap justify-center gap-4 md:gap-8">
            {complianceBadges.map((badge, i) => (
              <div key={i} className="border-[4px] border-black bg-white px-6 py-4 md:px-10 md:py-6 text-2xl md:text-4xl font-black uppercase hover:bg-[#FFE500] transition-colors cursor-crosshair text-center">
                {badge}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section className="bg-black text-white py-24 px-4 md:px-12">
        <div className="max-w-4xl mx-auto">
          <div className="border-[6px] border-[#FFE500] p-8 md:p-16 relative bg-black">
            <div className="absolute -top-10 -left-10 bg-[#FF3131] border-[4px] border-black p-4 rotate-[-10deg]">
              <AlertTriangle className="w-12 h-12 text-black" />
            </div>
            
            <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tighter mb-12">INITIATE CONTACT.</h2>
            
            <form className="space-y-8" onSubmit={(e) => e.preventDefault()}>
              <div className="space-y-2">
                <label className="font-mono text-sm uppercase font-bold text-[#FFE500] tracking-widest block">IDENTIFICATION // NAME</label>
                <input 
                  type="text" 
                  className="w-full bg-black border-[3px] border-white text-white p-4 font-mono text-xl focus:outline-none focus:border-[#FFE500] focus:bg-white focus:text-black transition-colors rounded-none"
                  placeholder="ENTER FULL NAME"
                />
              </div>
              <div className="space-y-2">
                <label className="font-mono text-sm uppercase font-bold text-[#FFE500] tracking-widest block">COMMUNICATIONS // EMAIL</label>
                <input 
                  type="email" 
                  className="w-full bg-black border-[3px] border-white text-white p-4 font-mono text-xl focus:outline-none focus:border-[#FFE500] focus:bg-white focus:text-black transition-colors rounded-none"
                  placeholder="ENTER SECURE EMAIL"
                />
              </div>
              <div className="space-y-2">
                <label className="font-mono text-sm uppercase font-bold text-[#FFE500] tracking-widest block">TRANSMISSION // MESSAGE</label>
                <textarea 
                  className="w-full bg-black border-[3px] border-white text-white p-4 font-mono text-xl focus:outline-none focus:border-[#FFE500] focus:bg-white focus:text-black transition-colors rounded-none min-h-[200px]"
                  placeholder="STATE YOUR REQUIREMENTS"
                ></textarea>
              </div>
              
              <button className="w-full bg-[#FFE500] text-black border-[4px] border-[#FFE500] p-6 text-3xl font-black uppercase hover:bg-black hover:text-[#FFE500] transition-colors rounded-none flex justify-center items-center gap-4">
                TRANSMIT SECURELY <Mail className="w-8 h-8" />
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#FFE500] text-black py-16 px-4 md:px-12 border-t-[8px] border-black">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-4xl md:text-6xl font-black uppercase tracking-tighter">
            NABEEH CYBERSECURITY © 2025
          </div>
          <div className="flex gap-8 font-mono font-bold uppercase text-lg">
            <a href="#" className="hover:bg-black hover:text-[#FFE500] px-2 py-1 transition-colors border-[2px] border-transparent hover:border-black">TERMS</a>
            <a href="#" className="hover:bg-black hover:text-[#FFE500] px-2 py-1 transition-colors border-[2px] border-transparent hover:border-black">PRIVACY</a>
            <a href="#" className="hover:bg-black hover:text-[#FFE500] px-2 py-1 transition-colors border-[2px] border-transparent hover:border-black">SYSTEM STATUS</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
