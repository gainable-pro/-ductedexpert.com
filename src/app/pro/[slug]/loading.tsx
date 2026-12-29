export default function LoadingExpertProfile() {
    // Pure visual skeleton with zero visible boilerplate text so Next.js streaming SSR
    // never injects placeholder sentences ahead of the contractor's real profile content.
    return (
        <div className="min-h-screen bg-slate-50 font-sans flex items-center justify-center" aria-busy="true">
            <div className="w-14 h-14 border-4 border-slate-200 border-t-[#D59B2B] rounded-full animate-spin" />
        </div>
    );
}
