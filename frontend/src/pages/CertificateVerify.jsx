import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams, Link } from "react-router-dom";
import {
    ShieldCheck,
    ShieldAlert,
    Search,
    Calendar,
    Clock,
    Briefcase,
    User,
    Hash,
    Building2,
    Copy,
    Check,
    Printer,
    Eye,
    ArrowLeft,
    Award,
} from "lucide-react";
import { toast } from "sonner";
import SEOMeta from "@/components/SEOMeta";
import TerminalLabel from "@/components/TerminalLabel";
import CertificatePreview, { buildVerifyUrl, generateQrDataUrl } from "@/components/CertificatePreview";
import { apiFetch } from "@/lib/api";

export default function CertificateVerify() {
    const { certId: routeCertId } = useParams();
    const [searchParams] = useSearchParams();
    const certId = routeCertId || searchParams.get("id") || "";
    const navigate = useNavigate();

    const [lookupInput, setLookupInput] = useState(certId || "");
    const [loading, setLoading] = useState(Boolean(certId));
    const [error, setError] = useState("");
    const [certificate, setCertificate] = useState(null);
    const [copied, setCopied] = useState(false);
    const [showPreview, setShowPreview] = useState(false);
    const [qrThumb, setQrThumb] = useState("");

    useEffect(() => {
        setLookupInput(certId || "");
        if (!certId) {
            setCertificate(null);
            setError("");
            setLoading(false);
            return;
        }

        let active = true;
        const fetchCert = async () => {
            setLoading(true);
            setError("");
            setCertificate(null);
            try {
                const res = await apiFetch(`/certificates/${encodeURIComponent(certId.trim())}`);
                const data = await res.json().catch(() => ({}));
                if (!active) return;

                if (res.ok && data.cert_id) {
                    setCertificate(data);
                    const verifyUrl = buildVerifyUrl(
                        data.cert_id,
                        typeof window !== "undefined" ? window.location.origin : "https://studioform.app"
                    );
                    generateQrDataUrl(verifyUrl, 256)
                        .then((url) => {
                            if (active) setQrThumb(url);
                        })
                        .catch(() => {});
                } else {
                    setError(data.detail || "No certificate record found for this ID.");
                }
            } catch (err) {
                if (active) {
                    setError("Unable to reach verification server. Please try again.");
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        fetchCert();
        return () => {
            active = false;
        };
    }, [certId]);

    const handleSearch = (e) => {
        e.preventDefault();
        const cleaned = lookupInput.trim().toUpperCase();
        if (!cleaned) {
            toast.error("Please enter a Certificate ID");
            return;
        }
        navigate(`/verify/${encodeURIComponent(cleaned)}`);
    };

    const handleCopyLink = () => {
        const url = window.location.href;
        navigator.clipboard.writeText(url);
        setCopied(true);
        toast.success("Verification link copied!");
        setTimeout(() => setCopied(false), 2000);
    };

    const handlePrint = () => {
        setShowPreview(true);
        setTimeout(() => window.print(), 200);
    };

    const isVerified = certificate && certificate.status !== "revoked";

    return (
        <div className="min-h-[85vh] bg-[#0A0A0A] text-white">
            <SEOMeta
                title={
                    certificate
                        ? `${certificate.intern_name} (${certificate.cert_id}) — Verified Certificate`
                        : "Certificate Verification"
                }
                description="Official Studio Form intern certificate verification portal. Scan QR code or enter Certificate ID to verify intern credentials."
            />

            {/* Print-only styles */}
            <style>{`
                @media print {
                    body * { visibility: hidden !important; }
                    #verify-printable-wrap, #verify-printable-wrap * { visibility: visible !important; }
                    #verify-printable-wrap {
                        position: fixed !important;
                        inset: 0 !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        display: flex !important;
                        align-items: center !important;
                        justify-content: center !important;
                        background: #ffffff !important;
                        z-index: 99999 !important;
                    }
                    #verify-printable-wrap > div {
                        width: 100vw !important;
                        max-width: 100% !important;
                        border-radius: 0 !important;
                        box-shadow: none !important;
                    }
                    @page { size: A4 landscape; margin: 8mm; }
                }
            `}</style>

            {/* Header Section */}
            <section className="relative overflow-hidden border-b border-white/10">
                <div className="absolute inset-0 grid-bg opacity-40" />
                <div className="absolute -top-32 -right-32 w-[420px] h-[420px] bg-brand-orange/10 blur-[120px] rounded-full" />

                <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
                    <TerminalLabel command={certId ? `studioform --verify "${certId}"` : "studioform --verify"} />

                    <h1 className="mt-4 font-display text-3xl sm:text-5xl font-bold tracking-tight">
                        Credential <span className="text-brand-orange">Verification</span>
                    </h1>
                    <p className="mt-3 text-sm sm:text-base text-white/60 max-w-2xl">
                        Official authenticity registry for Studio Form internship certificates.
                    </p>

                    {/* Lookup Bar */}
                    <form onSubmit={handleSearch} className="mt-6 flex flex-col sm:flex-row gap-3 max-w-xl">
                        <div className="relative flex-1">
                            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
                            <input
                                type="text"
                                value={lookupInput}
                                onChange={(e) => setLookupInput(e.target.value)}
                                placeholder="Enter Certificate ID (e.g. SF-INT-2026-001)"
                                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.05] border border-white/15 text-sm font-mono text-white placeholder-white/35 focus:outline-none focus:border-brand-orange/60 transition"
                            />
                        </div>
                        <button
                            type="submit"
                            className="px-6 py-3 rounded-xl bg-brand-orange text-black font-semibold text-sm hover:brightness-110 transition shrink-0"
                        >
                            Verify ID
                        </button>
                    </form>
                </div>
            </section>

            {/* Result Section */}
            <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
                {loading && (
                    <div className="glass-card p-10 text-center space-y-3">
                        <div className="w-8 h-8 border-2 border-brand-orange border-t-transparent rounded-full animate-spin mx-auto" />
                        <p className="font-mono text-sm text-white/60">Verifying credential on Studio Form registry...</p>
                    </div>
                )}

                {!loading && error && (
                    <div className="glass-card p-8 sm:p-10 border-red-500/30 text-center space-y-4">
                        <div className="w-14 h-14 rounded-full bg-red-500/15 border border-red-500/30 flex items-center justify-center mx-auto text-red-400">
                            <ShieldAlert size={28} />
                        </div>
                        <h2 className="font-display text-2xl font-bold text-white">Certificate Not Found</h2>
                        <p className="text-sm text-white/60 max-w-md mx-auto">
                            {error} Please verify that the Certificate ID <span className="font-mono text-white">{certId}</span> is spelled correctly.
                        </p>
                        <div className="pt-2">
                            <Link
                                to="/verify"
                                className="inline-flex items-center gap-2 text-xs font-mono text-brand-orange hover:underline"
                            >
                                <ArrowLeft size={14} /> Try another ID
                            </Link>
                        </div>
                    </div>
                )}

                {!loading && !error && !certId && (
                    <div className="glass-card p-8 sm:p-10 text-center space-y-4">
                        <div className="w-14 h-14 rounded-full bg-brand-orange/15 border border-brand-orange/30 flex items-center justify-center mx-auto text-brand-orange">
                            <Award size={28} />
                        </div>
                        <h2 className="font-display text-2xl font-bold">Scan QR Code or Enter Certificate ID</h2>
                        <p className="text-sm text-white/60 max-w-md mx-auto">
                            Every official Studio Form internship certificate carries a unique QR code and Certificate ID. Enter the ID above to view verified intern details.
                        </p>
                    </div>
                )}

                {!loading && certificate && (
                    <div className="space-y-6">
                        {/* Main Verification Card */}
                        <div
                            className={`glass-card p-6 sm:p-8 border ${
                                isVerified ? "border-emerald-500/35" : "border-red-500/40"
                            }`}
                        >
                            {/* Status Banner */}
                            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
                                <div className="flex items-center gap-3">
                                    <div
                                        className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${
                                            isVerified
                                                ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                                                : "bg-red-500/15 border-red-500/30 text-red-400"
                                        }`}
                                    >
                                        {isVerified ? <ShieldCheck size={26} /> : <ShieldAlert size={26} />}
                                    </div>
                                    <div>
                                        <div
                                            className={`font-mono text-xs uppercase tracking-wider font-semibold ${
                                                isVerified ? "text-emerald-400" : "text-red-400"
                                            }`}
                                        >
                                            {isVerified ? "Verified Authentic Credential" : "Credential Revoked"}
                                        </div>
                                        <div className="text-xs text-white/50 mt-0.5">
                                            Issued by Studio Form Labs Pvt. Ltd.
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={handleCopyLink}
                                        className="px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono inline-flex items-center gap-1.5 transition"
                                    >
                                        {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                                        {copied ? "Copied" : "Share Link"}
                                    </button>
                                    <button
                                        onClick={() => setShowPreview((v) => !v)}
                                        className="px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono inline-flex items-center gap-1.5 transition"
                                    >
                                        <Eye size={14} />
                                        {showPreview ? "Hide Certificate" : "View Certificate"}
                                    </button>
                                    <button
                                        onClick={handlePrint}
                                        className="px-3.5 py-2 rounded-lg bg-brand-orange text-black font-semibold text-xs inline-flex items-center gap-1.5 hover:brightness-110 transition"
                                    >
                                        <Printer size={14} />
                                        Print / PDF
                                    </button>
                                </div>
                            </div>

                            {/* Intern Details Grid */}
                            <div className="pt-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                                <div className="md:col-span-2 space-y-5">
                                    <div>
                                        <div className="flex items-center gap-2 text-xs font-mono text-white/45 uppercase">
                                            <User size={13} className="text-brand-orange" /> Intern Name
                                        </div>
                                        <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-white">
                                            {certificate.intern_name}
                                        </h2>
                                    </div>

                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                                            <div className="flex items-center gap-2 text-[11px] font-mono text-white/45 uppercase">
                                                <Hash size={13} className="text-brand-orange" /> Certificate / Intern ID
                                            </div>
                                            <div className="mt-1.5 font-mono text-base font-bold text-white tracking-wide">
                                                {certificate.cert_id}
                                            </div>
                                        </div>

                                        <div className="p-4 rounded-xl bg-brand-orange/10 border border-brand-orange/30">
                                            <div className="flex items-center gap-2 text-[11px] font-mono text-brand-orange uppercase">
                                                <Briefcase size={13} /> Position
                                            </div>
                                            <div className="mt-1.5 font-display text-base font-bold text-white">
                                                {certificate.position}
                                            </div>
                                            {certificate.department && (
                                                <div className="text-xs text-white/60 mt-0.5">{certificate.department}</div>
                                            )}
                                        </div>

                                        <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                                            <div className="flex items-center gap-2 text-[11px] font-mono text-white/45 uppercase">
                                                <Clock size={13} className="text-brand-orange" /> Internship Time / Duration
                                            </div>
                                            <div className="mt-1.5 font-display text-base font-semibold text-white">
                                                {certificate.duration}
                                            </div>
                                            <div className="text-xs font-mono text-white/55 mt-0.5">
                                                {certificate.start_date} → {certificate.end_date}
                                            </div>
                                        </div>

                                        <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                                            <div className="flex items-center gap-2 text-[11px] font-mono text-white/45 uppercase">
                                                <Calendar size={13} className="text-brand-orange" /> Issue Date & Authority
                                            </div>
                                            <div className="mt-1.5 font-display text-base font-semibold text-white">
                                                {certificate.issued_date}
                                            </div>
                                            <div className="text-xs text-white/55 mt-0.5">
                                                Signed by {certificate.signatory_name}
                                            </div>
                                        </div>
                                    </div>

                                    {certificate.remarks && (
                                        <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10">
                                            <div className="text-[11px] font-mono text-white/45 uppercase mb-1">
                                                Work Summary / Remarks
                                            </div>
                                            <p className="text-sm text-white/75 leading-relaxed">{certificate.remarks}</p>
                                        </div>
                                    )}

                                    {Array.isArray(certificate.skills) && certificate.skills.length > 0 && (
                                        <div>
                                            <div className="text-[11px] font-mono text-white/45 uppercase mb-2">
                                                Skills & Stack
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                {certificate.skills.map((skill) => (
                                                    <span
                                                        key={skill}
                                                        className="px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 font-mono text-xs text-white/80"
                                                    >
                                                        {skill}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Right QR & Organization Card */}
                                <div className="p-5 rounded-xl bg-white/[0.03] border border-white/10 flex flex-col items-center text-center space-y-3">
                                    {qrThumb && (
                                        <div className="bg-white p-2.5 rounded-xl shadow">
                                            <img
                                                src={qrThumb}
                                                alt={`Verification QR for ${certificate.cert_id}`}
                                                className="w-36 h-36"
                                            />
                                        </div>
                                    )}
                                    <div className="font-mono text-[11px] text-white/50">
                                        QR Verified Registry Record
                                    </div>
                                    <div className="w-full pt-3 border-t border-white/10 text-left space-y-1.5 text-xs">
                                        <div className="flex items-center gap-2 text-white/70">
                                            <Building2 size={14} className="text-brand-orange shrink-0" />
                                            <span>Studio Form Labs Pvt. Ltd.</span>
                                        </div>
                                        <div className="font-mono text-[11px] text-white/45 pl-5">
                                            Scheme 78, Vijay Nagar, Indore, MP
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Printable Certificate Preview */}
                        {showPreview && (
                            <div id="verify-printable-wrap" className="pt-2">
                                <CertificatePreview
                                    certificate={certificate}
                                    baseOrigin={
                                        typeof window !== "undefined" ? window.location.origin : "https://studioform.app"
                                    }
                                    theme="light"
                                />
                            </div>
                        )}
                    </div>
                )}
            </section>
        </div>
    );
}
