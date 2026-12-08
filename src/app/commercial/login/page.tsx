"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
    User, 
    Lock, 
    ArrowRight, 
    Loader2, 
    TrendingUp, 
    Zap, 
    ShieldCheck, 
    Globe,
    ChevronLeft,
    DollarSign,
    Heart
} from "lucide-react";

export default function CommercialLogin() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password, rememberMe }),
            });

            if (res.ok) {
                router.push("/commercial");
                router.refresh();
            } else {
                const data = await res.json();
                setError(data.message || "Invalid credentials");
            }
        } catch (err) {
            setError("Server connection error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col md:flex-row bg-white">
            {/* Left Side: Brand & Positioning (55%) */}
            <div className="hidden md:flex md:w-[55%] relative bg-[#162230] overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <img
                        src="https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&q=80&w=1600"
                        alt="DuctedExpert International Sales Network"
                        className="w-full h-full object-cover opacity-25 grayscale"
                    />
                    <div className="absolute inset-0 bg-gradient-to-tr from-[#162230] via-[#162230]/85 to-[#162230]/40" />
                </div>

                <div className="relative z-10 p-14 lg:p-16 flex flex-col justify-between w-full">
                    <div>
                        <Link href="/" className="inline-flex items-center gap-2 text-white font-bold text-xl tracking-tight mb-14">
                            <span className="text-[#D59B2B]">DUCTED</span>EXPERT.COM
                            <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 border-l border-white/15 pl-2.5 ml-1">
                                Sales CRM
                            </span>
                        </Link>

                        <div className="max-w-lg border-l-2 border-[#D59B2B] pl-6">
                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D59B2B] mb-3">
                                International HVAC Consultant Network
                            </p>
                            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6 tracking-tight leading-[1.12]">
                                Grow your portfolio with full autonomy.
                            </h2>
                            <p className="text-base text-slate-300 leading-relaxed">
                                Join the international network of independent HVAC consultants and manage prospects, product demos, and recurring commissions from one workspace.
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-6 mt-12 pt-8 border-t border-white/10 max-w-lg">
                            <div className="space-y-1.5">
                                <div className="flex items-center gap-2 text-[#D59B2B]">
                                    <TrendingUp className="w-4 h-4" />
                                    <h4 className="font-semibold text-white text-sm">Uncapped revenue</h4>
                                </div>
                                <p className="text-slate-400 text-xs leading-relaxed">
                                    Transparent recurring commissions tied directly to your performance.
                                </p>
                            </div>
                            <div className="space-y-1.5">
                                <div className="flex items-center gap-2 text-[#D59B2B]">
                                    <ShieldCheck className="w-4 h-4" />
                                    <h4 className="font-semibold text-white text-sm">Full autonomy</h4>
                                </div>
                                <p className="text-slate-400 text-xs leading-relaxed">
                                    Dedicated CRM, field playbook, and live pipeline tracking.
                                </p>
                            </div>
                        </div>
                    </div>

                    <p className="text-xs text-slate-400">
                        International consultant portal — reserved for authorized DuctedExpert partners.
                    </p>
                </div>
            </div>

            {/* Right Side: Login Form (45%) */}
            <div className="flex-1 flex flex-col justify-center px-6 sm:px-10 lg:px-16 py-12 bg-white relative">
                {/* Mobile Header */}
                <div className="md:hidden mb-10">
                    <Link href="/" className="text-xl font-bold tracking-tight text-[#1F2D3D]">
                        <span className="text-[#D59B2B]">DUCTED</span>EXPERT.COM
                    </Link>
                </div>

                <div className="max-w-sm w-full mx-auto">
                    <div className="mb-8">
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D59B2B] mb-1.5">
                            CRM Sign In
                        </p>
                        <h1 className="text-2xl font-bold text-[#1F2D3D] tracking-tight">Sales CRM Portal</h1>
                        <p className="text-sm text-slate-500 mt-1">Sign in to manage your prospects and client pipeline.</p>
                    </div>

                    {error && (
                        <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm font-medium border border-red-200 flex items-center gap-2.5">
                            <span className="w-2 h-2 bg-red-600 rounded-full shrink-0" />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-5">
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Business Email</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                    <User className="h-4 w-4 text-slate-400 group-focus-within:text-[#D59B2B] transition-colors" />
                                </div>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="block w-full pl-10 pr-4 py-3 bg-white border border-slate-300 rounded-lg focus:border-[#D59B2B] focus:ring-2 focus:ring-[#D59B2B]/15 outline-none transition-all text-sm text-slate-900"
                                    placeholder="john.doe@ductedexpert.com"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Password</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                    <Lock className="h-4 w-4 text-slate-400 group-focus-within:text-[#D59B2B] transition-colors" />
                                </div>
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="block w-full pl-10 pr-4 py-3 bg-white border border-slate-300 rounded-lg focus:border-[#D59B2B] focus:ring-2 focus:ring-[#D59B2B]/15 outline-none transition-all text-sm text-slate-900"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                    className="h-4 w-4 rounded border-slate-300 text-[#D59B2B] focus:ring-[#D59B2B]/20"
                                />
                                <span className="text-sm text-slate-600">Remember me</span>
                            </label>
                            <Link href="/contact" className="text-sm font-medium text-[#D59B2B] hover:underline">
                                Forgot password?
                            </Link>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex justify-center items-center gap-2 py-3 px-5 rounded-lg shadow-xs text-sm font-semibold text-white bg-[#1F2D3D] hover:bg-[#162230] transition-colors disabled:opacity-50 cursor-pointer"
                        >
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                            {loading ? "Signing in..." : "Sign in"}
                        </button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-slate-200/80 text-center space-y-4">
                        <p className="text-sm text-slate-500">
                            Not a consultant yet?{" "}
                            <Link href="/carrieres" className="text-[#D59B2B] font-semibold hover:underline">
                                Join the team
                            </Link>
                        </p>
                        <Link href="/" className="text-slate-400 hover:text-[#1F2D3D] transition-colors inline-flex items-center gap-1.5 text-xs font-medium">
                            <ChevronLeft className="w-3.5 h-3.5" /> Back to public website
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
