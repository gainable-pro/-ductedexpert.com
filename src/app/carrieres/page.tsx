import { 
  Users, 
  Target, 
  Zap, 
  MapPin, 
  Rocket, 
  Code, 
  Search, 
  ArrowRight,
  CheckCircle2,
  Globe,
  TrendingUp,
  BarChart3,
  ShieldCheck,
  Star,
  DollarSign
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Careers & Opportunities | DuctedExpert.com",
    description: "Join DuctedExpert.com. Discover career opportunities, become an independent sales consultant, and help shape the international HVAC digital ecosystem.",
    alternates: {
        canonical: "https://www.ductedexpert.com/carrieres",
    },
};

export default function CareersPage() {
  const positions = [
    {
      title: "Independent B2B Sales Consultant — HVAC & PropTech SaaS (M/F)",
      location: "Remote (Global / International)",
      type: "Independent / Freelance",
      description: "Targeted outbound prospecting and value demonstrations for HVAC contractors, engineering offices, and building inspection companies.",
      icon: <Users className="w-6 h-6 text-[#D59B2B]" />,
      perks: ["10% to 17% commission rate", "High ticket packages (€750 & €1,200)", "Monthly evaluation & uncapped earnings"],
      detailsUrl: "/carrieres/commercial-independant"
    },
    {
      title: "International SEO / Data Strategist",
      location: "Remote / Hybrid",
      type: "Full-Time",
      description: "Lead global search engine optimization across multiple languages, oversee thousands of indexed technical pages, and drive high-intent organic traffic.",
      icon: <Search className="w-6 h-6 text-emerald-500" />,
      perks: ["Multi-country dataset", "Cutting-edge AI workflows", "High autonomy"]
    },
    {
      title: "Senior Full-Stack UI/UX Engineer",
      location: "Remote / Hybrid",
      type: "Full-Time",
      description: "Build clean, modern, spatial and responsive interfaces for our multi-tenant SaaS directory and internal commercial CRM tools.",
      icon: <Code className="w-6 h-6 text-purple-500" />,
      perks: ["Modern Next.js stack", "Spatial UX innovation", "Fast-paced team"]
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative pt-24 pb-32 overflow-hidden bg-[#1F2D3D]">
        <div className="absolute top-0 left-0 w-full h-full opacity-20">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,_rgba(213,155,43,0.3),transparent_70%)]" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <Badge className="mb-6 bg-[#D59B2B] hover:bg-[#D59B2B]/90 text-white border-none py-2 px-6 rounded-full text-sm font-bold tracking-widest uppercase">
              Global Commercial Opportunity
            </Badge>
            <h1 className="text-5xl md:text-7xl font-black text-white mb-8 tracking-tighter leading-[1.1]">
              Sales & Tech Careers at <br />
              <span className="text-[#D59B2B]">DuctedExpert.com</span>
            </h1>
            <p className="text-xl text-slate-300 mb-12 leading-relaxed font-medium">
              Join a rapidly expanding international platform connecting certified HVAC contractors with commercial and residential projects across Europe, MENA, and North America.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <Link href="/carrieres/commercial-independant">
                <Button size="lg" className="bg-[#D59B2B] hover:bg-[#D59B2B]/90 text-white font-black py-8 px-10 rounded-2xl text-xl w-full sm:w-auto shadow-[0_20px_50px_rgba(213,155,43,0.3)] transition-all hover:scale-105 active:scale-95">
                  BECOME A CONSULTANT
                </Button>
              </Link>
              <div className="flex flex-col items-start gap-1 text-left">
                <span className="text-white font-bold flex items-center gap-2">
                  <Star className="w-4 h-4 text-[#D59B2B] fill-[#D59B2B]" /> Proven Business Model
                </span>
                <span className="text-slate-400 text-sm">International expansion across 15+ countries</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Market Potential Stats */}
      <div className="max-w-7xl mx-auto px-4 -mt-16 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { country: "Europe & UK", potential: "85,000+", companies: "HVAC & Engineering Firms", flag: "🇬🇧" },
            { country: "United States & Canada", potential: "140,000+", companies: "Licensed HVAC Contractors", flag: "🇺🇸" },
            { country: "Morocco & MENA", potential: "25,000+", companies: "Ducted & VRV Specialists", flag: "🇲🇦" },
          ].map((stat, i) => (
            <div key={i} className="bg-white border-2 border-slate-50 rounded-3xl p-8 shadow-2xl transition-transform hover:-translate-y-2">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">{stat.flag}</span>
                <span className="text-sm font-black text-slate-400 uppercase tracking-widest">{stat.country}</span>
              </div>
              <p className="text-4xl font-black text-[#1F2D3D] mb-1">{stat.potential}</p>
              <p className="text-sm font-medium text-slate-500">{stat.companies}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Why the Project? */}
      <section className="py-32 max-w-7xl mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-20 items-center">
          <div>
            <Badge variant="outline" className="mb-6 border-[#D59B2B] text-[#D59B2B] font-bold px-4 py-1">OUR MISSION</Badge>
            <h2 className="text-4xl font-black text-[#1F2D3D] mb-8 leading-tight">
              Built on the field by climate engineering professionals.
            </h2>
            <div className="space-y-8">
              <div className="flex gap-6">
                <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center shrink-0">
                  <Target className="w-7 h-7 text-red-500" />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-slate-900 mb-2">The Market Gap</h4>
                  <p className="text-slate-500 leading-relaxed">
                    Property owners struggle with opaque estimates, unqualified installers, and directories that resell leads to five competitors simultaneously.
                  </p>
                </div>
              </div>
              <div className="flex gap-6">
                <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-7 h-7 text-emerald-500" />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-slate-900 mb-2">The DuctedExpert Standard</h4>
                  <p className="text-slate-500 leading-relaxed">
                    A zero-commission, direct-access platform that spotlights rigorously verified HVAC installers, engineering offices, and refrigeration contractors.
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-[#D59B2B] rounded-[3rem] rotate-3 translate-x-4 translate-y-4 opacity-10" />
            <img 
              src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=1200" 
              alt="International Team Collaboration" 
              className="relative z-10 rounded-[3rem] shadow-2xl grayscale hover:grayscale-0 transition-all duration-1000 object-cover w-full h-[500px]"
            />
          </div>
        </div>
      </section>

      {/* Commission Structure */}
      <section className="py-32 bg-slate-900 overflow-hidden relative">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-white mb-6">Progressive Commission Tiers</h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Your commission rate (10%, 13%, or 17%) is matched to your experience, with reviews and increases based on your sales track record.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16 max-w-4xl mx-auto">
            {[
              { level: "Junior Consultant", count: "Starting tier / learning curve", rate: "10%", color: "bg-slate-800 border border-emerald-500/30", comm1200: "€120 / sale" },
              { level: "Senior Closer", count: "Consistent B2B experience", rate: "13%", color: "bg-slate-800 border border-blue-500/40", comm1200: "€156 / sale" },
              { level: "Elite Partner", count: "Top autonomous performer", rate: "17%", color: "bg-gradient-to-br from-[#D59B2B]/20 to-slate-800 border-2 border-[#D59B2B]", text: "text-white", comm1200: "€204 / sale" },
            ].map((lvl, i) => (
              <div key={i} className={`${lvl.color} rounded-2xl p-6 text-center shadow-lg transform transition-transform hover:scale-105 space-y-2`}>
                <p className="text-xs font-bold uppercase tracking-widest text-[#D59B2B]">{lvl.level}</p>
                <p className={`text-3xl font-black ${lvl.text || 'text-white'}`}>{lvl.rate}</p>
                <p className="text-xs text-slate-300 font-medium">{lvl.count}</p>
                <p className="text-xs font-bold text-emerald-400">{lvl.comm1200}</p>
                <Badge variant="outline" className="border-white/20 text-slate-300 text-[10px] font-bold mt-2">
                  Monthly Review
                </Badge>
              </div>
            ))}
          </div>

          {/* Revenue Projection Table */}
          <div className="bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400">
                    <th className="px-8 py-6 font-bold uppercase tracking-wider">Deals / Day</th>
                    <th className="px-8 py-6 font-bold uppercase tracking-wider">Daily Volume</th>
                    <th className="px-8 py-6 font-bold uppercase tracking-wider text-[#D59B2B]">Daily Commission</th>
                    <th className="px-8 py-6 font-bold uppercase tracking-wider">Estimated Monthly Earnings</th>
                  </tr>
                </thead>
                <tbody className="text-white divide-y divide-white/5 font-medium">
                  {[
                    { count: "1", ca: "€1,200", comm: "€120", monthly: "€2,400" },
                    { count: "2", ca: "€2,400", comm: "€288", monthly: "€5,760" },
                    { count: "3", ca: "€3,600", comm: "€468", monthly: "€9,360" },
                    { count: "4", ca: "€4,800", comm: "€720", monthly: "€14,400" },
                    { count: "5", ca: "€6,000", comm: "€1,020", monthly: "€20,400" },
                  ].map((row, i) => (
                    <tr key={i} className="hover:bg-white/5 transition-colors">
                      <td className="px-8 py-6 font-black text-xl">{row.count}</td>
                      <td className="px-8 py-6 text-slate-400">{row.ca}</td>
                      <td className="px-8 py-6 text-2xl font-black text-[#D59B2B]">{row.comm}</td>
                      <td className="px-8 py-6 bg-white/5 font-black text-emerald-400">{row.monthly}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <p className="text-center text-slate-500 text-xs mt-8">* Based on 20 active selling days / month with standard €1,200 Pro plan.</p>
        </div>
      </section>

      {/* Positions Section */}
      <section className="py-32 max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Open Roles & Positions</h2>
          <p className="text-slate-500 max-w-xl mx-auto">
            We are looking for ambitious professionals to expand the global DuctedExpert footprint.
          </p>
        </div>

        <div className="grid gap-8">
          {positions.map((pos, i) => (
            <Card key={i} className="group hover:border-[#D59B2B] transition-all duration-300 border-slate-100 shadow-sm hover:shadow-xl rounded-3xl overflow-hidden">
              <CardContent className="p-8">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="p-3 rounded-2xl bg-slate-50 group-hover:bg-[#D59B2B]/10 transition-colors">
                        {pos.icon}
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-slate-900">{pos.title}</h3>
                        <div className="flex items-center gap-3 mt-1 text-sm text-slate-500">
                          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {pos.location}</span>
                          <span className="w-1 h-1 bg-slate-300 rounded-full" />
                          <span className="flex items-center gap-1"><Zap className="w-3 h-3" /> {pos.type}</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-slate-600 leading-relaxed mb-6">
                      {pos.description}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {pos.perks.map((perk, j) => (
                        <Badge key={j} variant="secondary" className="bg-slate-50 text-slate-600 border-none font-medium">
                          {perk}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="shrink-0 flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                    {pos.detailsUrl ? (
                      <>
                        <Link href={pos.detailsUrl} className="w-full sm:w-auto">
                          <Button className="bg-[#D59B2B] hover:bg-[#D59B2B]/90 text-white px-8 py-6 rounded-xl font-bold transition-all w-full">
                            Role Details
                          </Button>
                        </Link>
                        <Link href={`/contact?subject=Application ${pos.title}`} className="w-full sm:w-auto">
                          <Button variant="outline" className="border-slate-200 hover:border-[#D59B2B] hover:bg-[#D59B2B]/10 hover:text-[#D59B2B] px-8 py-6 rounded-xl font-bold transition-all w-full">
                            Apply Now
                          </Button>
                        </Link>
                      </>
                    ) : (
                      <Link href={`/contact?subject=Application ${pos.title}`} className="w-full sm:w-auto">
                        <Button variant="outline" className="border-slate-200 hover:border-[#D59B2B] hover:bg-[#D59B2B] hover:text-white px-8 py-6 rounded-xl font-bold transition-all w-full">
                          Apply Now
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Selling Points */}
      <section className="py-32 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-black text-center mb-20">Why Contractors Join DuctedExpert</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { title: "0% Commission", desc: "100% of customer job proceeds stay in the contractor's pocket.", icon: <DollarSign /> },
              { title: "AI SEO Engine", desc: "Automated ranking content generated for every served city.", icon: <Search /> },
              { title: "Territory Exclusivity", desc: "Guaranteed high visibility in their local operational markets.", icon: <Globe /> },
              { title: "Direct Contact Leads", desc: "Zero lead reselling or bidding wars with non-verified pros.", icon: <Users /> },
            ].map((item, i) => (
              <div key={i} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl transition-shadow">
                <div className="w-12 h-12 bg-slate-900 text-[#D59B2B] rounded-2xl flex items-center justify-center mb-6">
                  {item.icon}
                </div>
                <h4 className="text-lg font-bold mb-2">{item.title}</h4>
                <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="py-32 text-center max-w-4xl mx-auto px-4">
        <h2 className="text-5xl font-black text-[#1F2D3D] mb-10 tracking-tight">
          Ready to join the DuctedExpert team?
        </h2>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/contact?subject=Open Application">
            <Button size="lg" className="bg-[#1F2D3D] hover:bg-slate-800 text-white font-black py-8 px-12 rounded-2xl text-xl shadow-2xl transition-all hover:scale-105">
              APPLY NOW
            </Button>
          </Link>
          <Link href="/commercial/login">
            <Button variant="outline" size="lg" className="border-2 border-slate-200 py-8 px-12 rounded-2xl text-xl font-bold hover:bg-slate-50">
              SALES CRM ACCESS
            </Button>
          </Link>
        </div>
        <p className="mt-10 text-slate-400 font-medium">Response guaranteed within 48h by our team.</p>
      </section>

      <footer className="py-10 border-t border-slate-100 text-center bg-white">
        <p className="text-sm text-slate-400">
          © {new Date().getFullYear()} DuctedExpert.com Group – International Climate Engineering Network.
        </p>
      </footer>
    </div>
  );
}
