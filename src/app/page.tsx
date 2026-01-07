'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { s } from 'framer-motion/client';
import { Anybody } from 'next/font/google';

const SECTIONS = [
  { id: 1, title: 'Vehicle Specs', sub: 'VIN & MILEAGE' },
  { id: 2, title: 'Ownership', sub: 'TITLE STATUS' },
  { id: 3, title: 'Mechanical', sub: 'ENGINE & KEYS' },
  { id: 4, title: 'Exterior', sub: 'BODY & GLASS' },
  { id: 5, title: 'Core Inspection', sub: 'CRITICAL PARTS' },
  { id: 6, title: 'Contact', sub: 'GET OFFER' },
];

export default function BMWAppraisalApp() {
  const [isStarted, setIsStarted] = useState(false);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [quote, setQuote] = useState<number | null>(null);
  const [error, setError] = useState('');

  const formatPhoneNumber = (value: string) => {
  if (!value) return value;
  const phoneNumber = value.replace(/[^\d]/g, ''); // Remove all non-digits
  const phoneNumberLength = phoneNumber.length;
  if (phoneNumberLength < 4) return phoneNumber;
  if (phoneNumberLength < 7) {
    return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3)}`;
  }
  return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3, 6)}-${phoneNumber.slice(6, 10)}`;
};

const [emailTouched, setEmailTouched] = useState(false);
const validateEmail = (email: string) => {
  return String(email)
    .toLowerCase()
    .match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
};

  const [formData, setFormData] = useState({
    vin: '', mileage: '', ownership: '', titleStatus: '',
    driveStatus: '', hasKey: '', workingBattery: '',
    exteriorDamage: '', panelsAttached: '', glassDamage: '',
    catalyticConverter: '', airbagsDeployed: '', interiorDamage: '', 
    floodFire: '', tiresAttached: '',
    name: '', phone: '', email: '', zipCode: '', notes: '', exteriorDamageDetails: '', glassDamageDetails: '', panelsAttachedDetails: '', interiorDamageDetails: '', airbagsDeployedDetails: '', vinData: null as any
  });

  const formatMileage = (value: string) => {
    if (!value) return value;
    // Remove everything that isn't a digit
    const digits = value.replace(/\D/g, '');
    // Add commas every 3 digits
    return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  const updateField = (field: string, value: any) => setFormData(prev => ({ ...prev, [field]: value }));
  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const [isValidating, setIsValidating] = useState(false);
  const [vinError, setVinError] = useState(false);

  const handleVinCheck = async () => {
    setIsValidating(true);
    setVinError(false);

    try {
      const response = await fetch(`https://vpic.nhtsa.dot.gov/api/vehicles/decodevin/${formData.vin}?format=json`);
      const data = await response.json();
      
      // Look for the "Make" in the API results
      const makeResult = (data.Results || []).find((item: any) => {
        return item && item.Variable === "Make";
      });
      const makeName = makeResult?.Value?.toUpperCase();

      if (makeName === "BMW") {
        nextStep();
      } else {
        setVinError(true);
      }
    } catch (error) {
      console.error("VIN validation failed", error);
      // If API is down, maybe let them pass or show an error
    } finally {
      setIsValidating(false);
    }
  };

  const submitAppraisal = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Check details and try again.');

      setQuote(data.offer);
      if (data.vehicle) {
        updateField('vinData', {
          fullTitle: `${data.vehicle.year} ${data.vehicle.make} ${data.vehicle.model}`
        });
      }
      setStep(7);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#050505] text-white selection:bg-blue-600 overflow-x-hidden">
      
      {!isStarted ? (
        /* --- LANDING PAGE SECTION --- */
        <div className="relative isolate min-h-screen animate-in fade-in duration-1000">
          
          {/* 1. THE BOLD M-COLOR SOURCE & SMOOTH BLEED */}
          <div className="absolute top-0 left-0 w-full h-[70vh] flex -z-10 pointer-events-none">

            {/* Light Blue Column */}
            <div className="flex-1 bg-gradient-to-b from-[#50aced] from-0% via-[#50aced] via-[10px] via-[#50aced]/60 via-[15%] to-transparent to-90%" />
            
            {/* Dark Blue Column */}
            <div className="flex-1 bg-gradient-to-b from-[#001489] from-0% via-[#001489] via-[10px] via-[#001489]/60 via-[15%] to-transparent to-90%" />
            
            {/* M Red Column */}
            <div className="flex-1 bg-gradient-to-b from-[#ff0000] from-0% via-[#ff0000] via-[10px] via-[#ff0000]/60 via-[15%] to-transparent to-90%" />
            
          </div>

          {/* 2. NAVIGATION */}
          <nav className="flex justify-between items-center px-10 pt-5 pb-6 max-w-7xl mx-auto relative z-50">
            {/* Logo Area */}
            <div className="cursor-pointer hover:opacity-80 transition-opacity translate-y-0 ">
              <img 
                src="/Beemer Logo_01.png" 
                alt="Sell My Beemer Logo" 
                className="h-12 md:h-30 w-auto object-contain" 
              />
            </div>

            {/* NEW: Desktop Menu Links */}
            <div className="hidden md:flex items-center gap-10">
              {[
                { name: 'How It Works', href: '#process', color: 'hover:text-[#50aced]' },
                { name: 'Why Us', href: '#why', color: 'hover:text-[#001489]' },
                { name: 'FAQ', href: '#faq', color: 'hover:text-[#ff0000]' }
              ].map((link) => (
                <a 
                  key={link.name}
                  href={link.href}
                  className={`text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400 ${link.color} transition-colors duration-300 relative group`}
                >
                  {link.name}
                  {/* Animated underline that appears on hover */}
                  <span className="absolute -bottom-2 left-0 w-0 h-0.5 bg-current transition-all duration-300 group-hover:w-full" />
                </a>
              ))}
            </div>

            {/* CTA Button */}
            <button 
              onClick={() => setIsStarted(true)} 
              className="uppercase font-black tracking-[0.2em] text-[10px] bg-white text-black px-8 py-3 rounded-full hover:bg-blue-600 hover:text-white transition-all shadow-xl active:scale-95"
            >
              Get Offer
            </button>
          </nav>

          {/* 3. HERO SECTION */}
          <section className="max-w-7xl mx-auto px-10 pt-8 pb-15 md:pb-32 grid lg:grid-cols-[1fr_1.5fr] gap-10 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-block px-4 py-1.5 bg-zinc-900 border border-zinc-800 rounded-full text-blue-500 text-[10px] font-black tracking-[0.3em] uppercase mb-8">
                Official BMW Specialist
              </div>
              <div className='md:text-left'>
                <h1 className="text-6xl md:text-[65px] font-black leading-[0.85] tracking-tighter mb-10 italic">
                  THE SMARTER WAY TO <br/> <span className="text-blue-600">SELL YOUR BMW</span>
                </h1>
              </div>
              <p className="text-zinc-500 text-xl max-w-md leading-relaxed mb-12 font-medium">
                From daily drivers to M-Performance builds, we provide transparent purchase offers. Provide your details, get an instant digital quote, and finalize your payment after a 15-minute inspection.
              </p>
              <div className='flex justify-center md:justify-start'>
                <button
                  onClick={() => setIsStarted(true)}
                  className="bg-blue-600 px-10 py-5 md:px-14 md:py-7 rounded-full font-black text-xl hover:scale-105 transition-all duration-300 shadow-2xl shadow-blue-600/40 uppercase tracking-tighter italic"
                >
                  Get Instant Offer
                </button>
              </div>
            </motion.div>

            {/* FLOATING BMW CONTAINER */}
            <div className="relative flex flex-col items-center justify-center pt-0 md:pt-20 lg:pt-0">
              <motion.div 
                className="relative z-10 w-full flex flex-col items-center"
                animate={{ y: [0, -25, 0] }}
                transition={{ 
                  duration: 5, 
                  repeat: Infinity, 
                  repeatType: "reverse", 
                  ease: "easeInOut" 
                }}
              >
                {/* YOUR IMAGE */}
                <img 
                  src="/bmw-car.png" 
                  alt="BMW Specialist" 
                  className="w-full h-auto drop-shadow-[0_20px_50px_rgba(59,130,246,0.3)] lg:translate-x-24"
                />

                {/* GROUND SHADOW SYNCED TO FLOAT */}
                <motion.div 
                  className="w-[75%] h-6 bg-black/60 blur-2xl rounded-[100%] mt-[-40px] z-0"
                  animate={{ 
                    scale: [1, 0.75, 1], 
                    opacity: [0.6, 0.2, 0.6] 
                  }}
                  transition={{ 
                    duration: 5, 
                    repeat: Infinity, 
                    repeatType: "reverse", 
                    ease: "easeInOut" 
                  }}
                />
              </motion.div>
              
              {/* Back Glow */}
              <div className="absolute w-[400px] h-[400px] bg-blue-600/10 blur-[120px] rounded-full -z-10" />
            </div>
          </section>

          {/* 4. How it works section */}
          <section id="process" className="max-w-7xl mx-auto px-10 py-15 md:py-32 border-t border-zinc-900">
            <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-6">
              <div>
                <h3 className="text-5xl font-black italic tracking-tighter uppercase">How It Works</h3>
              </div>
              <p className="text-zinc-500 max-w-xs text-sm font-medium italic">Three steps between you and a premium payout for your BMW.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-12">
              {[
                { 
                  step: '01', 
                  color: 'text-[#50aced]', // M Light Blue
                  title: 'Preliminary Valuation', 
                  desc: 'Submit your build details and condition. Our specialist engine analyzes your VIN and options to provide a high-accuracy quote based on current BMW market data.' 
                },
                { 
                  step: '02', 
                  color: 'text-[#001489]', // M Dark Blue
                  title: 'Expert Consultation', 
                  desc: 'A BMW expert will call you to review the specifics of your car and discuss our final target offer. Once the numbers are aligned, we’ll coordinate a convenient time for pickup.' 
                },
                { 
                  step: '03', 
                  color: 'text-[#ff0000]', // M Red
                  title: 'Verification & Payment', 
                  desc: 'Our team arrives for a final 15-minute physical inspection. Once we verify the condition matches your report, we handle the paperwork and hand you a check on the spot.' 
                }
              ].map((item, i) => (
                <div key={i} className="relative group p-8 rounded-[40px] bg-zinc-900/10 hover:bg-zinc-900/30 transition-all duration-500 border border-transparent hover:border-zinc-800">
                  
                  {/* WATERMARK NUMBER: 5% opacity by default, 15% on hover */}
                  <div className={`text-[160px] font-black ${item.color} absolute -top-12 -left-4 opacity-50 group-hover:opacity-15 transition-opacity duration-700 italic select-none pointer-events-none`}>
                    {item.step}
                  </div>

                  <div className="relative z-10 pt-10">
                    <h4 className="text-2xl font-black mb-4 italic uppercase tracking-tighter">{item.title}</h4>
                    <p className="text-zinc-400 text-sm leading-relaxed font-medium">{item.desc}</p>
                    
                    {/* Subtle M-Color accent bar below the title */}
                    <div className={`h-1 w-12 ${item.color.replace('text', 'bg')} mt-6 opacity-50 group-hover:w-20 transition-all duration-500`} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 5. Why Sell to Us Section */}
          <section id="why" className="relative py-32 border-y border-zinc-900 overflow-hidden bg-black">
            <div className="max-w-7xl mx-auto px-10">
              <div className="flex flex-col items-center text-center mb-24">
                <div className="flex gap-1 mb-6">
                  <div className="w-10 h-1 bg-[#50aced]" />
                  <div className="w-10 h-1 bg-[#001489]" />
                  <div className="w-10 h-1 bg-[#ff0000]" />
                </div>
                <h3 className="text-6xl font-black italic uppercase tracking-tighter">
                  The <span className="text-blue-600">Specialist</span> Advantage
                </h3>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { t: 'Build-Sheet Valuation', d: 'Generic buyers don\'t know the difference between a base model and a fully-optioned M-Sport. We analyze your specific BMW build sheet to ensure every premium factory option is factored into your quote.', color: '#50aced', num: '01' },
                  { t: 'Physical Check on Site', d: 'No waiting for bank processing or "pending" transfers. Once we complete our 15-minute verification at your driveway, we hand you a physical check before we even load the car.', color: '#001489', num: '02' },
                  { t: 'Zero-Cost Acquisition', d: 'The price we agree on is the exact amount written on your check. We cover all transport, title processing, and administrative fees. No deductions, no hidden "auction fees," no surprises.', color: '#ff0000', num: '03' },
                  { t: 'Mechanical Intelligence', d: 'We speak BMW. We won\'t devalue your car over common enthusiast quirks or specialized maintenance needs that "scare off" local used car dealers. We know the true value of a well-kept machine.', color: '#ffffff', num: '04' }
                ].map((item, i) => (
                  <div 
                    key={i} 
                    style={{ '--hover-color': item.color } as any}
                    className="group relative p-10 bg-zinc-950 border border-zinc-900 rounded-[40px] transition-colors duration-300 hover:border-[var(--hover-color)] overflow-hidden"
                  >
                    {/* THE FIX: Radial Gradient instead of blurred div for zero-lag */}
                    <div 
                      className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300 pointer-events-none will-change-opacity"
                      style={{
                        background: `radial-gradient(circle at center, ${item.color} 0%, transparent 70%)`
                      }}
                    />
                    
                    <div className="relative z-10">
                      <span className="text-[10px] font-black tracking-[0.3em] text-zinc-700 group-hover:text-white transition-colors uppercase">
                        MOD //  {item.num}
                      </span>
                      <h4 className="text-xl font-black mt-6 mb-4 italic uppercase tracking-tighter transition-transform duration-300 group-hover:-translate-y-1">
                        {item.t}
                      </h4>
                      <p className="text-zinc-500 text-sm leading-relaxed font-medium transition-colors duration-300 group-hover:text-zinc-200">
                        {item.d}
                      </p>
                    </div>

                    {/* Bottom Accent Line */}
                    <div 
                      className="absolute bottom-0 left-0 h-1 w-0 transition-all duration-500 group-hover:w-full"
                      style={{ backgroundColor: item.color }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 6. Instant Quote Button Section */}
          <section className="flex flex-col items-center py-20 px-10">
            {/* Simple, Bold Header for the Button Area */}
            <h3 className="text-2xl font-black italic uppercase tracking-tighter mb-8 text-zinc-400">
              Ready for an expert appraisal?
            </h3>

            <button 
              onClick={() => setIsStarted(true)}
              className="group relative bg-blue-600 px-12 py-6 rounded-full font-black text-xl uppercase italic tracking-tighter transition-all hover:bg-white hover:text-black hover:scale-105 active:scale-95 shadow-xl shadow-blue-600/20 flex items-center gap-4"
            >
              Get My Instant Quote
              <span className="text-sm not-italic group-hover:translate-x-2 transition-transform">→</span>
            </button>
            
            <p className="mt-6 text-[10px] font-black uppercase tracking-[0.3em] text-zinc-700">
              No obligation • 100% Digital
            </p>
          </section>

          {/* 7. FAQ Section */}
          <section id="faq" className="max-w-7xl mx-auto px-10 pt-32 pb-10 relative">
            {/* Background Watermark - High-end Designer Look */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 font-black text-[12rem] text-zinc-900/10 italic select-none -z-10 tracking-tighter uppercase">
              FAQ
            </div>

            <div className="text-center mb-16">
              <h2 className="text-[10px] font-black tracking-[0.4em] text-blue-600 uppercase mb-4">Inquiry Database</h2>
              <h3 className="text-5xl font-black italic uppercase tracking-tighter mb-4">
                Common <span className="text-blue-600">Questions</span>
              </h3>
            </div>

            {/* THE GRID: 2 columns on desktop, 1 on mobile */}
            <div className="grid md:grid-cols-2 gap-4">
              {[
                // ROW 1: Light Blue
                { q: "What BMW models do you buy?", a: "We purchase all models from 2000 to present, including M-Series, X-Series, and standard sedans. We have a particular interest in well-maintained enthusiast builds.", color: "#50aced" },
                { q: "What if my BMW is modified?", a: "We value quality mods like Dinan, Burger Tuning, or OEM M-Performance parts. Ensure you list them for a higher valuation.", color: "#50aced" },
                
                // ROW 2: Dark Blue
                { q: "Do you charge for pickup?", a: "No. Our pickup service is 100% free. The amount on your check is the full amount of our offer—no hidden deductions.", color: "#001489" },
                { q: "Can you buy a car with a loan?", a: "Yes. We handle the payoff directly with your lender. Any remaining equity is paid to you via a physical check on-site.", color: "#001489" },
                
                // ROW 3: Red
                { q: "Do I need the title to sell?", a: "Yes, a physical title is required. If you’ve lost it or it’s in someone else’s name, contact us—we can usually help you resolve it.", color: "#ff0000" },
                { q: "Do you buy salvage titles?", a: "Yes. While salvage titles impact value, our specialist knowledge ensures you get the most competitive price for your specific build.", color: "#ff0000" },
                
                // ROW 4: White
                { q: "How and when do I get paid?", a: "Immediately upon inspection. We hand you a physical check on-site before we take possession of the car.", color: "#ffffff" },
                { q: "What if it has a check engine light?", a: "We buy BMWs in any condition, including those with mechanical issues, active warning lights, or cosmetic damage.", color: "#ffffff" }
              ].map((faq, i) => (
                <details 
                  key={i} 
                  style={{ '--faq-color': faq.color } as any}
                  className="group bg-zinc-900/20 border border-zinc-800/50 rounded-[24px] cursor-pointer hover:border-[var(--faq-color)] transition-colors duration-200 relative overflow-hidden"
                >
                  {/* SUMMARY: Clickable area covers the entire box top */}
                  <summary className="flex items-center justify-between gap-4 p-7 relative z-10 list-none outline-none select-none [&::-webkit-details-marker]:hidden">
                    <h5 className="font-bold italic text-sm uppercase tracking-tight group-hover:text-white transition-colors duration-200">
                      {faq.q}
                    </h5>
                    <div className="w-6 h-6 rounded-full border border-zinc-700 flex items-center justify-center group-open:rotate-45 transition-transform duration-300 flex-shrink-0">
                      <span className="text-blue-600 font-black text-xs">+</span>
                    </div>
                  </summary>
                  
                  {/* ANSWER: Opens smoothly with the details tag */}
                  <div className="px-7 pb-7 relative z-10">
                    <p className="pt-6 text-zinc-500 text-xs leading-relaxed border-t border-zinc-800/50 font-medium group-hover:text-zinc-300 transition-colors duration-200">
                      {faq.a}
                    </p>
                  </div>

                  {/* M-COLOR RADIAL GLOW: Optimized for zero-lag */}
                  <div 
                    className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300 pointer-events-none will-change-opacity"
                    style={{ background: `radial-gradient(circle at 0% 0%, ${faq.color} 0%, transparent 70%)` }}
                  />
                </details>
              ))}
            </div>
          </section>
          
          {/*8 Final Instant Quote Section */}
          <section className="relative pt-20 pb-32 px-10 overflow-hidden">
            {/* The Background Glow - Synced with your theme */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-blue-600/5 blur-[120px] -z-10" />

            <div className="max-w-5xl mx-auto bg-zinc-900/40 border border-zinc-800 rounded-[50px] p-12 md:p-20 text-center relative overflow-hidden group hover:border-blue-600/50 transition-all duration-700">
              
              {/* Animated M-Stripe Accents in the corner */}
              <div className="absolute top-0 right-0 flex h-2 w-32">
                <div className="h-full w-1/3 bg-[#50aced]" />
                <div className="h-full w-1/3 bg-[#001489]" />
                <div className="h-full w-1/3 bg-[#ff0000]" />
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                <h3 className="text-4xl md:text-6xl font-black italic uppercase tracking-tighter mb-6">
                  Ready for a <span className="text-blue-600">Real</span> Offer?
                </h3>
                <p className="text-zinc-500 text-lg mb-12 max-w-2xl mx-auto font-medium">
                  Stop guessing what your BMW is worth. Get a data-backed, specialist appraisal in under 7 minutes.
                </p>

                <div className="flex flex-col items-center gap-4">
                  <button 
                    onClick={() => setIsStarted(true)}
                    className="relative group/btn overflow-hidden bg-blue-600 px-10 py-6 md:px-16 md:py-8 rounded-full font-black text-1xl uppercase italic tracking-tighter transition-all hover:scale-105 active:scale-95 shadow-2xl shadow-blue-600/40"
                  >
                    {/* Subtle shine effect on hover */}
                    <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover/btn:animate-[shimmer_1.5s_infinite] transition-transform" />
                    
                    <span className="relative z-10 flex items-center gap-3">
                      Get My Quote 
                      <span className="text-sm not-italic group-hover/btn:translate-x-2 transition-transform">→</span>
                    </span>
                  </button>
                  
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-zinc-600">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    Specialists Online Now
                  </div>
                </div>
              </motion.div>
            </div>
          </section>

          {/* 9. FOOTER SECTION */}
          <footer className="bg-black border-t border-zinc-900 pt-10 pb-10 px-10">
            <div className="max-w-7xl mx-auto">
              <div className="grid md:grid-cols-4 gap-12 mb-16">
                
                {/* Brand Column */}
                <div className="md:col-span-2">
                    <div className="cursor-pointer hover:opacity-80 transition-opacity">
                      <img 
                        src="/Beemer Logo_01.png" 
                        alt="Sell My Beemer Logo" 
                        className="h-20 md:h-40 w-auto object-contain" 
                      />
                    </div>
                  <p className="text-zinc-500 text-sm max-w-xs leading-relaxed ">
                    The premier independent buy-back program for BMW enthusiasts in the West Coast. Specialist valuations for specialist machines.
                  </p>
                </div>

                {/* Quick Links */}
                <div>
                  <h4 className="text-xs font-black uppercase tracking-[0.2em] text-white mb-6">Navigation</h4>
                  <ul className="space-y-4 text-sm text-zinc-500 font-medium">
                    <li><a href="#process" className="hover:text-blue-500 transition">How It Works</a></li>
                    <li><a href="#why" className="hover:text-blue-500 transition">Why Us</a></li>
                    <li><a href="#faq" className="hover:text-blue-500 transition">Common Questions</a></li>
                  </ul>
                </div>

                {/* Contact/Social */}
                <div>
                  <h4 className="text-xs font-black uppercase tracking-[0.2em] text-white mb-6">Connect</h4>
                  <ul className="space-y-4 text-sm text-zinc-500 font-medium">
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                      support@bmwspecialist.com
                    </li>
                  </ul>
                </div>
              </div>

              {/* Bottom Bar */}
              <div className="pt-8 border-t border-zinc-900 flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="text-[10px] font-bold text-zinc-700 uppercase tracking-widest">
                  © 2025 BMW Specialist Buy-Back Program. All Rights Reserved.
                </div>
                
                {/* M-Stripe Ending */}
                <div className="flex h-1 w-24">
                  <div className="h-full w-1/3 bg-[#50aced]" />
                  <div className="h-full w-1/3 bg-[#001489]" />
                  <div className="h-full w-1/3 bg-[#ff0000]" />
                </div>
              </div>
            </div>
          </footer>

          <style jsx>{`
            @keyframes shimmer {
              100% { transform: translateX(100%); }
            }
          `}</style>
        </div>
      ) : (
        /* --- SPECIALIST WIZARD FLOW --- */
        <div className="flex items-center justify-center min-h-screen p-4 animate-in zoom-in-95 duration-500 bg-black">
          <div className="w-full max-w-6xl flex flex-col md:flex-row bg-[#0c0c0c] border border-zinc-800 rounded-[40px] shadow-3xl overflow-hidden min-h-[750px] relative">
            
            {/* Sidebar Navigation */}
            <aside className="md:w-80 bg-black p-12 border-r border-zinc-900 hidden md:block">
              <div className="mb-16">
                <div className="font-black italic text-xl tracking-tighter uppercase">
                  BMW<span className="text-blue-600">Quote</span>
                </div>
              </div>
              <nav className="space-y-10">
                {SECTIONS.map((s) => (
                  <div key={s.id} className="flex gap-5 items-start">
                    <div className={`mt-1.5 w-2.5 h-2.5 rounded-full transition-all duration-500 ${step === s.id ? 'bg-blue-600 ring-8 ring-blue-600/10' : step > s.id ? 'bg-blue-400' : 'bg-zinc-800'}`} />
                    <div>
                      <p className={`text-xs font-black uppercase tracking-[0.2em] ${step === s.id ? 'text-white' : 'text-zinc-700'}`}>{s.title}</p>
                      <p className="text-[10px] text-zinc-800 font-bold mt-1 uppercase italic tracking-tighter">{s.sub}</p>
                    </div>
                  </div>
                ))}
              </nav>
            </aside>

            {/* Form Steps Area */}
            <div className="flex-1 p-8 md:p-20 overflow-y-auto max-h-[90vh]">
              <AnimatePresence mode="wait">
                
                {/* Step 1: Vehicle Specs */}
                  {step === 1 && (
                    <motion.div key="st1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-10">
                      <div className="relative">
                        <h2 className="text-4xl font-black italic uppercase tracking-tighter">
                          Vehicle Specs
                        </h2>
                        {/* THE M-STRIPE UNDERLINE */}
                        <div className="flex h-1.5 w-32 mt-4">
                          <div className="h-full w-1/3 bg-[#50aced]" />
                          <div className="h-full w-1/3 bg-[#001489]" />
                          <div className="h-full w-1/3 bg-[#ff0000]" />
                        </div>
                        <p className="text-zinc-500 mt-6 uppercase text-[10px] font-bold tracking-[0.2em]">
                          Initialize Market Data Retrieval
                        </p>
                      </div>

                      <div className="space-y-4">
                        <input 
                          className="w-full bg-zinc-900/50 border border-zinc-500 p-6 rounded-2xl outline-none focus:border-blue-600 transition uppercase text-xl font-bold placeholder:text-zinc-500" 
                          placeholder="VIN NUMBER" 
                          value={formData.vin} 
                          onChange={e => updateField('vin', e.target.value.toUpperCase())} 
                        />
                        {/* APOLOGY MESSAGE */}
                          {vinError && (
                            <motion.p initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-red-500 font-bold text-sm bg-red-500/10 p-4 rounded-xl border border-red-500/20">
                              SORRY, WE SPECIALIZE EXCLUSIVELY IN BMW. <br/>
                              <span className="text-xs opacity-80 font-medium italic">We are unable to provide a quote for this vehicle.</span>
                            </motion.p>
                          )}
                        <input 
                          className="w-full bg-zinc-900/50 border border-zinc-500 p-6 rounded-2xl outline-none focus:border-blue-600 transition text-xl font-bold placeholder:text-zinc-500" 
                          type="text" // Changed to text to allow commas
                          inputMode="numeric" // Forces the number keypad on mobile
                          placeholder="MILEAGE" 
                          value={formData.mileage} 
                          onChange={e => {
                            const formatted = formatMileage(e.target.value);
                            updateField('mileage', formatted);
                          }} 
                        />
                        <button 
                          onClick={handleVinCheck} 
                          disabled={!formData.vin || !formData.mileage || isValidating} 
                          className="w-full bg-blue-600 py-6 rounded-2xl font-black text-lg mt-6 hover:bg-blue-500 transition disabled:opacity-50 flex justify-center items-center"
                        >
                          {isValidating ? (
                            <div className="flex items-center gap-2">
                              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              VERIFYING BMW...
                            </div>
                          ) : (
                            "CONTINUE"
                          )}
                         </button>
                      </div>
                    </motion.div>
                  )}
                {/* Step 2: Ownership */}
                {step === 2 && (
                  <motion.div key="st2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                    <div className="relative">
                      <h2 className="text-4xl font-black italic uppercase tracking-tighter">
                        Ownership
                      </h2>
                      {/* THE M-STRIPE UNDERLINE */}
                      <div className="flex h-1.5 w-32 mt-4">
                        <div className="h-full w-1/3 bg-[#50aced]" />
                        <div className="h-full w-1/3 bg-[#001489]" />
                        <div className="h-full w-1/3 bg-[#ff0000]" />
                      </div>
                      <p className="text-zinc-500 mt-6 uppercase text-[10px] font-bold tracking-[0.2em]">
                        Establishing Title Lineage
                      </p>
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {['paid off', 'loan', 'lease'].map(type => (
                        <button key={type} onClick={() => updateField('ownership', type)} className={`text-left p-5 rounded-xl border transition ${formData.ownership === type ? 'border-blue-500 bg-blue-500/10' : 'border-zinc-800 bg-zinc-900/50'}`}>
                          <span className="font-bold text-xs uppercase ">{type}</span>
                        </button>
                      ))}
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-zinc-600 mb-4 uppercase tracking-widest">Title Status</p>
                      <div className="grid grid-cols-1 gap-2">
                        {['Clean Title', 'Salvage / Rebuilt Title', 'Missing Title'].map(t => (
                          <button key={t} onClick={() => updateField('titleStatus', t)} className={`p-5 text-left rounded-xl border transition font-bold uppercase text-xs ${formData.titleStatus === t ? 'border-blue-500 bg-blue-500/10' : 'border-zinc-800 bg-zinc-900/50'}`}>{t}</button>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-4 mt-8">
                      <button onClick={prevStep} className="flex-1 py-5 bg-zinc-900 rounded-2xl font-black text-zinc-500 text-xs tracking-widest">BACK</button>
                      <button onClick={nextStep} disabled={!formData.ownership || !formData.titleStatus} className="flex-[2] bg-blue-600 py-5 rounded-2xl font-black">CONTINUE</button>
                    </div>
                  </motion.div>
                )}

                {/* Step 3: Mechanical */}
                {step === 3 && (
                  <motion.div key="st3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                    <div className="relative">
                      <h2 className="text-4xl font-black italic uppercase tracking-tighter">
                        Mechanical
                      </h2>
                      {/* THE M-STRIPE UNDERLINE */}
                      <div className="flex h-1.5 w-32 mt-4">
                        <div className="h-full w-1/3 bg-[#50aced]" />
                        <div className="h-full w-1/3 bg-[#001489]" />
                        <div className="h-full w-1/3 bg-[#ff0000]" />
                      </div>
                      <p className="text-zinc-500 mt-6 uppercase text-[10px] font-bold tracking-[0.2em]">
                        Analyzing Drivetrain Integrity
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {['Starts & Drives', 'Starts, No Drive', 'Turns, No Start', 'No Power'].map(opt => (
                        <button key={opt} onClick={() => updateField('driveStatus', opt)} className={`p-5 rounded-2xl border text-[10px] font-black transition ${formData.driveStatus === opt ? 'border-blue-600 bg-blue-600/10' : 'border-zinc-800 bg-zinc-900/50'}`}>{opt.toUpperCase()}</button>
                      ))}
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="p-6 bg-zinc-900/50 rounded-[32px] border border-zinc-800">
                        <p className="font-bold text-[10px] uppercase tracking-widest mb-4 ml-1">Functional Key?</p>
                        <div className="flex gap-2">
                          {['Yes', 'No'].map(v => (
                            <button key={v} onClick={() => updateField('hasKey', v)} className={`flex-1 py-3 rounded-xl font-black text-xs transition ${formData.hasKey === v ? (v==='Yes' ? 'bg-blue-600 text-white' : 'bg-red-600 text-white'):'bg-zinc-800 text-zinc-500'}`}>{v.toUpperCase()}</button>
                          ))}
                        </div>
                      </div>
                      <div className="p-6 bg-zinc-900/50 rounded-[32px] border border-zinc-800">
                        <p className="font-bold text-[10px] uppercase tracking-widest mb-4 ml-1">Working battery?</p>
                        <div className="flex gap-2">
                          {['Yes', 'No'].map(v => (
                            <button key={v} onClick={() => updateField('workingBattery', v)} className={`flex-1 py-3 rounded-xl font-black text-xs transition ${formData.workingBattery === v ? (v === 'Yes' ? 'bg-blue-600 text-white' : 'bg-red-600 text-white') : 'bg-zinc-800 text-zinc-500'}`}>{v.toUpperCase()}</button>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <button onClick={prevStep} className="flex-1 py-5 bg-zinc-900 rounded-2xl font-black text-zinc-500 text-xs tracking-widest">BACK</button>
                      <button onClick={nextStep} disabled={!formData.driveStatus} className="flex-[2] bg-blue-600 py-5 rounded-2xl font-black">CONTINUE</button>
                    </div>
                  </motion.div>
                )}

                {/* Step 4: Body */}
                {step === 4 && (
                  <motion.div key="st4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                    <div className="relative">
                      <h2 className="text-4xl font-black italic uppercase tracking-tighter">
                        Body & Glass
                      </h2>
                      {/* THE M-STRIPE UNDERLINE */}
                      <div className="flex h-1.5 w-32 mt-4">
                        <div className="h-full w-1/3 bg-[#50aced]" />
                        <div className="h-full w-1/3 bg-[#001489]" />
                        <div className="h-full w-1/3 bg-[#ff0000]" />
                      </div>
                      <p className="text-zinc-500 mt-6 uppercase text-[10px] font-bold tracking-[0.2em]">
                        Assessing Structural Aesthetics
                      </p>
                    </div>

                    {/* Exterior Damage Section */}
                      <div className="p-6 bg-zinc-900/50 border border-zinc-800 rounded-[32px]">
                        <div className='flex flex-col md:flex-row md:items-center justify-between'>
                          <span className="font-bold text-[10px] mb-4 md:mb-0 md:text-sm uppercase">Any exterior damage?</span>
                          <div className="flex gap-2">
                            {['Yes', 'No'].map(val => (
                              <button key={val} onClick={() => updateField('exteriorDamage', val)} className={`px-8 py-3 w-full rounded-xl font-black text-xs transition ${formData.exteriorDamage === val ? (val === 'No' ? 'bg-blue-600' : 'bg-red-600 text-white') : 'bg-zinc-800 text-zinc-500'}`}>{val.toUpperCase()}</button>
                            ))}
                          </div>
                        </div>

                      {/* Conditional textarea for exterior damage details */}
                      {formData.exteriorDamage === 'Yes' && (
                        <motion.div initial={{ opacity: 0, height: 0}} animate={{ opacity: 1, height: "auto" }} className="px-2">
                          <textarea
                            placeholder='Please describe the exterior damage (e.g., dent on driver door, scratches on hood)...'
                            value={formData.exteriorDamageDetails}
                            onChange={(e) => updateField('exteriorDamageDetails', e.target.value)}
                            className='w-full bg-zinc-900/80 border-zinc-800 rounded-2xl p-4 text-white text-sm focus:border-blue-500 outline-none transition mt-4' 
                            rows={3}
                          />
                        </motion.div>
                      )}
                      </div>


                    {/*Panels Section */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="p-6 bg-zinc-900/50 border border-zinc-800 rounded-[32px]">
                        <p className="font-bold mb-4 text-[10px] uppercase tracking-widest">Panels attached?</p>
                        <div className="flex gap-2">
                          {['Yes', 'No'].map(val => (
                            <button key={val} onClick={() => updateField('panelsAttached', val)} className={`flex-1 py-3 rounded-xl font-black text-xs ${formData.panelsAttached === val ? (val === 'Yes' ? 'bg-blue-600' : 'bg-red-600 text-white') : 'bg-zinc-800 text-zinc-500'}`}>{val.toUpperCase()}</button>
                          ))}
                        </div>
                        {/* Conditional textarea for panels details */}
                        {formData.panelsAttached === 'No' && (
                          <textarea
                            placeholder='Please describe the panel damage (e.g., missing panel, dented panel)...'
                            value={formData.panelsAttachedDetails}
                            onChange={(e) => updateField('panelsAttachedDetails', e.target.value)}
                            className='w-full bg-zinc-900/80 border-zinc-800 rounded-2xl p-4 text-white text-sm focus:border-blue-500 outline-none transition mt-4'
                            rows={3}
                          />
                        )}
                      </div>

                      {/* Glass Damage Section */}
                      <div className="p-6 bg-zinc-900/50 border border-zinc-800 rounded-[32px] space-y-4">
                        <p className="font-bold mb-4 text-[10px] uppercase tracking-widest">Glass undamaged?</p>
                        <div className="flex gap-2">
                          {['Yes', 'No'].map(val => (
                            <button key={val} onClick={() => updateField('glassDamage', val)} className={`flex-1 py-3 rounded-xl font-black text-xs ${formData.glassDamage === val ? (val === 'Yes' ? 'bg-blue-600' : 'bg-red-600 text-white') : 'bg-zinc-800 text-zinc-500'}`}>{val.toUpperCase()}</button>
                          ))}
                        </div>
                        {/* Conditional textarea for glass damage details */}
                        {formData.glassDamage === 'No' && (
                          <textarea
                            placeholder='Please describe the glass damage (e.g., cracked windshield, chipped side window)...'
                            value={formData.glassDamageDetails}
                            onChange={(e) => updateField('glassDamageDetails', e.target.value)}
                            className='w-full bg-zinc-800/50 border-zinc-700 rounded-2xl p-3 text-white text-xs focus:border-blue-500 outline-none transition' 
                            rows={3}
                          />
                        )}
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <button onClick={prevStep} className="px-10 py-5 bg-zinc-900 rounded-2xl font-black text-zinc-500 text-xs tracking-widest">BACK</button>
                      <button onClick={nextStep} disabled={!formData.exteriorDamage} className="flex-1 bg-blue-600 py-5 rounded-2xl font-black">CONTINUE</button>
                    </div>
                  </motion.div>
                )}

              {/* Step 5: Specialist Check */}
             {step === 5 && (
              <motion.div key="st5" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                <div className="relative">
                  <h2 className="text-4xl font-black italic uppercase tracking-tighter">
                    Core Inspection
                  </h2>
                  {/* THE M-STRIPE UNDERLINE */}
                  <div className="flex h-1.5 w-32 mt-4">
                    <div className="h-full w-1/3 bg-[#50aced]" />
                    <div className="h-full w-1/3 bg-[#001489]" />
                    <div className="h-full w-1/3 bg-[#ff0000]" />
                  </div>
                  <p className="text-zinc-500 mt-6 uppercase text-[10px] font-bold tracking-[0.2em]">
                    Critical Component Protocol
                  </p>
                </div>  
                {[
                  {q: 'Catalytic Converters Attached?', f: 'catalyticConverter'},
                  {q: 'Airbags Intact & Not Deployed?', f: 'airbagsDeployed', showDetailsIf: 'No'},
                  {q: 'Any Interior Damage?', f: 'interiorDamage', showDetailsIf: 'Yes'},
                  {q: 'All 4 tires inflated?', f: 'tiresAttached'}
                ].map(item => {
                  // 1. Check current value
                  const currentValue = formData[item.f as keyof typeof formData];
                  
                  // 2. Logic: Which answer is "Bad" (Red)?
                  // For Damage, "Yes" is bad. For Parts attached, "No" is bad.
                  const isNegativeQuestion = item.f === 'interiorDamage';
                  const yesColor = isNegativeQuestion ? 'bg-red-600' : 'bg-blue-600';
                  const noColor = isNegativeQuestion ? 'bg-blue-600' : 'bg-red-600';

                  return (
                    <div key={item.f} className="flex flex-col p-5 bg-zinc-900/30 border border-zinc-800 rounded-2xl transition hover:border-zinc-700">
                      <div className='flex justify-between items-center'>
                        <span className="text-xs font-bold uppercase italic">{item.q}</span>
                        <div className="flex gap-2">
                          {/* YES BUTTON */}
                          <button 
                            onClick={() => updateField(item.f, 'Yes')} 
                            className={`px-5 py-2 rounded-lg text-[9px] font-black transition ${currentValue === 'Yes' ? yesColor : 'bg-zinc-800 text-zinc-500'}`}
                          >
                            YES
                          </button>
                          
                          {/* NO BUTTON */}
                          <button 
                            onClick={() => updateField(item.f, 'No')} 
                            className={`px-5 py-2 rounded-lg text-[9px] font-black transition ${currentValue === 'No' ? noColor : 'bg-zinc-800 text-zinc-500'}`}
                          >
                            NO
                          </button>
                        </div>
                      </div>

                      {/* conditional textarea for details */}
                      {currentValue === item.showDetailsIf && (
                        <motion.div initial={{ opacity: 0, height: 0}} animate={{ opacity: 1, height: "auto" }} className="pt-4 mt-4 border-t border-zinc-800/50">
                          <textarea
                            placeholder={`Please provide additional details about ${item.q.toLowerCase()}...`}
                            value={(formData as any)[`${item.f}Details`] || ''}
                            onChange={(e) => updateField(`${item.f}Details`, e.target.value)}
                            className='w-full bg-zinc-950/40 border border-zinc-800 rounded-xl p-3 text-white text-[11px] focus:border-blue-500 outline-none transition'
                            rows={2}
                          />
                        </motion.div>
                      )}
                    </div>
                  );
                })}
                <div className="flex gap-4 pt-6">
                  <button onClick={prevStep} className="px-10 py-5 bg-zinc-900 rounded-2xl font-black text-zinc-500 text-xs tracking-widest">BACK</button>
                  <button onClick={nextStep} disabled={!formData.catalyticConverter} className="flex-1 bg-blue-600 py-5 rounded-2xl font-black">FINAL STEP</button>
                </div>
              </motion.div>
            )}


            {/* Step 6: Contact Info */}
              {step === 6 && (
              <motion.div key="st6" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div className="relative">
                  <h2 className="text-4xl font-black italic uppercase tracking-tighter">Final Details</h2>
                  <div className="flex h-1.5 w-32 mt-4">
                    <div className="h-full w-1/3 bg-[#50aced]" />
                    <div className="h-full w-1/3 bg-[#001489]" />
                    <div className="h-full w-1/3 bg-[#ff0000]" />
                  </div>
                  <p className="text-zinc-500 mt-6 uppercase text-[10px] font-bold tracking-[0.2em]">Establishing Contact Protocol</p>
                </div>

                <div className="grid gap-4">
                  {/* Name */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-widest text-zinc-600 ml-4">Full Name</label>
                    <input className="w-full bg-zinc-900/50 border border-zinc-500 p-5 rounded-2xl outline-none focus:border-blue-600 transition font-bold" placeholder="NAME" value={formData.name} onChange={e => updateField('name', e.target.value)} />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Phone with Auto-Format */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase tracking-widest text-zinc-600 ml-4">PHONE NUMBER</label>
                      <input 
                        className="w-full bg-zinc-900/50 border border-zinc-500 p-5 rounded-2xl outline-none focus:border-blue-600 transition font-bold" 
                        placeholder="PHONE NUMBER" 
                        value={formData.phone} 
                        onChange={e => updateField('phone', formatPhoneNumber(e.target.value))} 
                      />
                    </div>

                    {/* Zip Code restricted to 5 */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase tracking-widest text-zinc-600 ml-4">Zipcode</label>
                      <input 
                        className="w-full bg-zinc-900/50 border border-zinc-500 p-5 rounded-2xl outline-none focus:border-blue-600 transition font-bold" 
                        placeholder="ZIPCODE" 
                        maxLength={5}
                        value={formData.zipCode} 
                        onChange={e => {
                          const val = e.target.value.replace(/\D/g, ''); // Numbers only
                          updateField('zipCode', val);
                        }} 
                      />
                    </div>
                  </div>

                  {/* Email Address */}
                  <div className="space-y-1">
                    <div className="flex justify-between items-end ml-4">
                      <label className="text-[9px] font-black uppercase tracking-widest text-zinc-600">
                        Email Address
                      </label>
                      {/* POP-UP ERROR MESSAGE */}
                      {emailTouched && !validateEmail(formData.email) && formData.email.length > 0 && (
                        <motion.span 
                          initial={{ opacity: 0, x: 10 }} 
                          animate={{ opacity: 1, x: 0 }} 
                          className="text-[9px] font-black text-red-500 uppercase tracking-tighter"
                        >
                          Please enter a valid email
                        </motion.span>
                      )}
                    </div>
                    <input 
                      className={`w-full bg-zinc-900/50 border ${emailTouched && !validateEmail(formData.email) && formData.email.length > 0 ? 'border-red-500' : 'border-zinc-500'} p-5 rounded-2xl outline-none focus:border-blue-600 transition font-bold placeholder:text-zinc-500`} 
                      placeholder="EMAIL" 
                      value={formData.email} 
                      onChange={e => updateField('email', e.target.value)}
                      onBlur={() => setEmailTouched(true)} // This triggers when they click off
                    />
                  </div>

                  <div className="relative space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-widest text-zinc-600 ml-4">Additional Notes (Optional)</label>
                    <textarea className="w-full bg-zinc-900/50 border border-zinc-500 p-5 rounded-[32px] h-32 outline-none focus:border-blue-600 transition font-medium resize-none" placeholder="Tell us about your mods..." value={formData.notes} onChange={e => updateField('notes', e.target.value)} />
                  </div>

                  {error && <div className="p-4 bg-red-900/20 border border-red-500 text-red-500 text-[10px] font-black uppercase rounded-xl">{error}</div>}

                  <div className="flex gap-4">
                    <button onClick={prevStep} className="px-8 py-5 bg-zinc-900 rounded-2xl font-black text-zinc-500 text-xs tracking-widest">BACK</button>
                    <button 
                      onClick={submitAppraisal} 

                      disabled={loading || formData.phone.length < 14 || formData.zipCode.length < 5 || !validateEmail(formData.email)} 
                      className="flex-1 bg-blue-600 py-6 rounded-[32px] font-black text-l md:text-xl italic tracking-tighter hover:bg-blue-500 transition shadow-2xl shadow-blue-900/40 disabled:opacity-30"
                    >
                      {loading ? 'ANALYZING VALUE...' : 'GET MY QUOTE'}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

                {/* Step 7: Result */}
                  {step === 7 && quote && (
                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-12">
                      <p className="text-blue-500 font-black tracking-[0.4em] text-[10px] uppercase mb-4">Appraisal Complete</p>
                      
                      {/* DYNAMIC VEHICLE TITLE */}
                      <h2 className="text-xl md:text-2xl font-black italic uppercase tracking-tighter text-white mb-2">
                        Your quote for the {formData.vinData?.fullTitle || "Vehicle"}
                      </h2>

                      <h1 className="text-8xl md:text-9xl font-black italic tracking-tighter mb-8">${quote.toLocaleString()}</h1>
                      
                      {/* SUCCESS CELEBRATION STRIPE */}
                      <div className="flex h-1.5 w-48 mx-auto mb-10">
                        <div className="h-full w-1/3 bg-[#50aced]" />
                        <div className="h-full w-1/3 bg-[#001489]" />
                        <div className="h-full w-1/3 bg-[#ff0000]" />
                      </div>

                      <div className="bg-blue-600/10 border border-blue-500/30 p-8 rounded-[40px] max-w-md mx-auto">
                        <p className="font-black text-white text-lg uppercase italic mb-2">Offer Pending Verification</p>
                        <p className="text-xs text-zinc-500 leading-relaxed font-bold">
                          A BMW Specialist will contact you at <span className="text-blue-500">{formData.phone}</span> to finalize the physical inspection and hand over your check.
                        </p>
                      </div>

                      <button onClick={() => window.location.reload()} className="mt-12 text-zinc-700 hover:text-white transition text-[10px] font-black uppercase tracking-widest underline decoration-zinc-800">
                        Start New Appraisal
                      </button>
                    </motion.div>
                  )}

              </AnimatePresence>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}