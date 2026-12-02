import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    Award,
    Check,
    Copy,
    Download,
    Edit3,
    ExternalLink,
    Lock,
    Plus,
    Printer,
    QrCode,
    RefreshCw,
    Search,
    ShieldAlert,
    ShieldCheck,
    Trash2,
} from "lucide-react";
import { toast } from "sonner";
import PageHero from "@/components/PageHero";
import SEOMeta from "@/components/SEOMeta";
import CertificatePreview, {
    buildVerifyUrl,
    generateQrDataUrl,
    generateQrSvg,
} from "@/components/CertificatePreview";
import { apiFetch } from "@/lib/api";

const DEFAULT_AUTH_PASS = "admin@1234";

const POSITION_PRESETS = [
    "AI Engineering Intern",
    "Full Stack Developer Intern",
    "Voice AI Research Intern",
    "MLOps Intern",
    "Product Design Intern",
    "Growth & Operations Intern",
];

const SIGNATORY_PRESETS = [
    { name: "Pranjal Rai", title: "CEO & Co-founder, Studio Form" },
    { name: "Sarthak Choukse", title: "CTO & Co-founder, Studio Form" },
    { name: "Nehal Mishra", title: "COO & Head of Products, Studio Form" },
];

function formatDateReadable(isoDate) {
    if (!isoDate) return "";
    const parsed = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return isoDate;
    return parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
    });
}

function calculateDurationText(startIso, endIso) {
    if (!startIso || !endIso) return "";
    const start = new Date(`${startIso}T00:00:00`);
    const end = new Date(`${endIso}T00:00:00`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) return "";
    const diffDays = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
    if (diffDays >= 28) {
        const months = Math.round(diffDays / 30);
        if (months >= 1) {
            return `${months} ${months === 1 ? "Month" : "Months"}`;
        }
    }
    if (diffDays >= 7) {
        const weeks = Math.round(diffDays / 7);
        return `${weeks} ${weeks === 1 ? "Week" : "Weeks"}`;
    }
    return `${diffDays} ${diffDays === 1 ? "Day" : "Days"}`;
}

function createEmptyForm(nextId = "SF-INT-2026-001") {
    const todayIso = new Date().toISOString().split("T")[0];
    return {
        cert_id: nextId,
        intern_name: "",
        intern_email: "",
        position: "AI Engineering Intern",
        department: "Engineering",
        start_raw: "",
        end_raw: "",
        start_date: "",
        end_date: "",
        duration: "",
        issued_date: formatDateReadable(todayIso),
        signatory_name: "Pranjal Rai",
        signatory_title: "CEO & Co-founder, Studio Form",
        skillsText: "",
        remarks: "",
        status: "verified",
    };
}

export default function CertificateAdmin() {
    const [passwordInput, setPasswordInput] = useState(
        () => (typeof window !== "undefined" && sessionStorage.getItem("sf_admin_pass")) || ""
    );
    const [isAuthenticated, setIsAuthenticated] = useState(
        () => typeof window !== "undefined" && Boolean(sessionStorage.getItem("sf_admin_pass"))
    );
    const [authError, setAuthError] = useState("");

    const [certificates, setCertificates] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    const [form, setForm] = useState(() => createEmptyForm());
    const [certTheme, setCertTheme] = useState("light");
    const [qrBaseOrigin, setQrBaseOrigin] = useState("https://studioform.app");

    const activePassword = passwordInput || DEFAULT_AUTH_PASS;

    const fetchCertificates = async (pass = activePassword) => {
        setLoading(true);
        try {
            const res = await apiFetch(`/certificates?password=${encodeURIComponent(pass)}`);
            if (res.status === 401) {
                setIsAuthenticated(false);
                sessionStorage.removeItem("sf_admin_pass");
                setAuthError("Invalid admin passcode.");
                return;
            }
            const data = await res.json().catch(() => ({}));
            if (res.ok && Array.isArray(data.items)) {
                setCertificates(data.items);
            }
        } catch (err) {
            console.error("Failed to fetch certificates:", err);
            toast.error("Could not connect to backend API.");
        } finally {
            setLoading(false);
        }
    };

    const fetchNextId = async (pass = activePassword) => {
        try {
            const res = await apiFetch(`/certificates/next-id?password=${encodeURIComponent(pass)}`);
            if (res.ok) {
                const data = await res.json();
                if (data.next_id) {
                    setForm((prev) => ({ ...prev, cert_id: data.next_id }));
                }
            }
        } catch {
            // Fallback silently
        }
    };

    useEffect(() => {
        if (isAuthenticated) {
            fetchCertificates(activePassword);
            fetchNextId(activePassword);
        }
    }, [isAuthenticated, activePassword]);

    const handleLogin = async (e) => {
        e.preventDefault();
        const entered = passwordInput.trim();
        if (!entered) {
            setAuthError("Please enter admin passcode.");
            return;
        }
        try {
            const res = await apiFetch(`/certificates?password=${encodeURIComponent(entered)}`);
            if (res.status === 401) {
                setAuthError("Invalid admin passcode.");
                return;
            }
            sessionStorage.setItem("sf_admin_pass", entered);
            setIsAuthenticated(true);
            setAuthError("");
            toast.success("Certificate Admin unlocked!");
        } catch {
            // Fallback local check if server is unreachable
            if (entered === DEFAULT_AUTH_PASS) {
                sessionStorage.setItem("sf_admin_pass", entered);
                setIsAuthenticated(true);
                setAuthError("");
            } else {
                setAuthError("Unable to verify passcode against server.");
            }
        }
    };

    const handleDateRangeChange = (field, rawVal) => {
        setForm((prev) => {
            const next = { ...prev, [field]: rawVal };
            const startRaw = field === "start_raw" ? rawVal : prev.start_raw;
            const endRaw = field === "end_raw" ? rawVal : prev.end_raw;

            if (field === "start_raw") {
                next.start_date = formatDateReadable(rawVal);
            }
            if (field === "end_raw") {
                next.end_date = formatDateReadable(rawVal);
            }

            const computed = calculateDurationText(startRaw, endRaw);
            if (computed) {
                next.duration = computed;
            }
            return next;
        });
    };

    const previewCert = useMemo(
        () => ({
            cert_id: (form.cert_id || "SF-INT-2026-001").trim().toUpperCase(),
            intern_name: form.intern_name || "Intern Name",
            position: form.position || "AI Engineering Intern",
            department: form.department || "Engineering",
            start_date: form.start_date || "Jun 01, 2026",
            end_date: form.end_date || "Aug 31, 2026",
            duration: form.duration || "3 Months",
            issued_date: form.issued_date || formatDateReadable(new Date().toISOString().split("T")[0]),
            signatory_name: form.signatory_name || "Pranjal Rai",
            signatory_title: form.signatory_title || "CEO & Co-founder, Studio Form",
            skills: form.skillsText
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
            remarks: form.remarks,
            status: form.status,
        }),
        [form]
    );

    const handleSaveCertificate = async (e) => {
        e.preventDefault();
        if (!form.intern_name.trim()) {
            toast.error("Intern Name is required!");
            return;
        }
        if (!form.position.trim()) {
            toast.error("Position is required!");
            return;
        }
        if (!form.start_date.trim() || !form.end_date.trim() || !form.duration.trim()) {
            toast.error("Internship Start Date, End Date, and Duration are required!");
            return;
        }

        setSaving(true);
        try {
            const payload = {
                cert_id: form.cert_id.trim() || null,
                intern_name: form.intern_name.trim(),
                intern_email: form.intern_email.trim() || null,
                position: form.position.trim(),
                department: form.department.trim() || "Engineering",
                start_date: form.start_date.trim(),
                end_date: form.end_date.trim(),
                duration: form.duration.trim(),
                issued_date: form.issued_date.trim() || null,
                signatory_name: form.signatory_name.trim() || "Pranjal Rai",
                signatory_title: form.signatory_title.trim() || "CEO & Co-founder, Studio Form",
                skills: form.skillsText
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                remarks: form.remarks.trim() || null,
                status: form.status,
                password: activePassword,
            };

            const res = await apiFetch("/certificates", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok && data.ok) {
                toast.success(`Certificate ${data.cert_id} saved & ready!`);
                setForm((prev) => ({ ...prev, cert_id: data.cert_id }));
                await fetchCertificates();
            } else {
                toast.error(data.detail || "Failed to save certificate.");
            }
        } catch (err) {
            toast.error("Network error while saving certificate.");
        } finally {
            setSaving(false);
        }
    };

    const handleNewBlank = async () => {
        setForm(createEmptyForm(""));
        await fetchNextId();
    };

    const handleLoadIntoEditor = (cert) => {
        setForm({
            cert_id: cert.cert_id || "",
            intern_name: cert.intern_name || "",
            intern_email: cert.intern_email || "",
            position: cert.position || "",
            department: cert.department || "Engineering",
            start_raw: "",
            end_raw: "",
            start_date: cert.start_date || "",
            end_date: cert.end_date || "",
            duration: cert.duration || "",
            issued_date: cert.issued_date || "",
            signatory_name: cert.signatory_name || "Pranjal Rai",
            signatory_title: cert.signatory_title || "CEO & Co-founder, Studio Form",
            skillsText: Array.isArray(cert.skills) ? cert.skills.join(", ") : "",
            remarks: cert.remarks || "",
            status: cert.status || "verified",
        });
        window.scrollTo({ top: 180, behavior: "smooth" });
        toast.info(`Loaded ${cert.cert_id} into Certificate Studio`);
    };

    const handleToggleStatus = async (cert) => {
        const nextStatus = cert.status === "revoked" ? "verified" : "revoked";
        try {
            const res = await apiFetch(`/certificates/${encodeURIComponent(cert.cert_id)}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: nextStatus, password: activePassword }),
            });
            if (res.ok) {
                toast.success(`Certificate ${cert.cert_id} marked as ${nextStatus}`);
                fetchCertificates();
            } else {
                toast.error("Failed to update status");
            }
        } catch {
            toast.error("Error updating certificate status");
        }
    };

    const handleDelete = async (certId) => {
        if (!window.confirm(`Delete certificate '${certId}' permanently?`)) return;
        try {
            const res = await apiFetch(
                `/certificates/${encodeURIComponent(certId)}?password=${encodeURIComponent(activePassword)}`,
                { method: "DELETE" }
            );
            const data = await res.json().catch(() => ({}));
            if (res.ok && data.ok) {
                toast.success(`Deleted ${certId}`);
                fetchCertificates();
            } else {
                toast.error(data.detail || "Delete failed");
            }
        } catch {
            toast.error("Error deleting certificate");
        }
    };

    const handleDownloadQrPng = async (certId) => {
        const idToEncode = (certId || previewCert.cert_id || "").trim().toUpperCase();
        if (!idToEncode) return;
        try {
            const verifyUrl = buildVerifyUrl(idToEncode, qrBaseOrigin);
            const pngUrl = await generateQrDataUrl(verifyUrl, 1024);
            const link = document.createElement("a");
            link.href = pngUrl;
            link.download = `${idToEncode}-qr.png`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            toast.success(`Downloaded ${idToEncode}-qr.png`);
        } catch {
            toast.error("Could not generate QR PNG");
        }
    };

    const handleDownloadQrSvg = async (certId) => {
        const idToEncode = (certId || previewCert.cert_id || "").trim().toUpperCase();
        if (!idToEncode) return;
        try {
            const verifyUrl = buildVerifyUrl(idToEncode, qrBaseOrigin);
            const svg = await generateQrSvg(verifyUrl);
            const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `${idToEncode}-qr.svg`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(url);
            toast.success(`Downloaded ${idToEncode}-qr.svg`);
        } catch {
            toast.error("Could not generate QR SVG");
        }
    };

    const handleCopyVerifyUrl = (certId) => {
        const url = buildVerifyUrl(certId, qrBaseOrigin);
        navigator.clipboard.writeText(url);
        toast.success(`Copied ${url}`);
    };

    const filteredCertificates = certificates.filter((c) => {
        const q = searchQuery.toLowerCase().trim();
        if (!q) return true;
        return (
            (c.intern_name || "").toLowerCase().includes(q) ||
            (c.cert_id || "").toLowerCase().includes(q) ||
            (c.position || "").toLowerCase().includes(q)
        );
    });

    if (!isAuthenticated) {
        return (
            <div className="min-h-[80vh] flex items-center justify-center bg-[#0A0A0A] px-4">
                <SEOMeta title="Certificate Admin Login" description="Studio Form Intern Certificate Admin" />
                <div className="glass-card max-w-md w-full p-8 border border-white/10 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10 text-brand-orange">
                        <Lock size={120} />
                    </div>
                    <div className="relative z-10 space-y-6">
                        <div className="flex items-center gap-3">
                            <div className="p-3 rounded-full bg-brand-orange/15 border border-brand-orange/30 text-brand-orange">
                                <Award size={20} />
                            </div>
                            <div>
                                <h2 className="font-display text-xl font-bold text-white">Certificate Studio</h2>
                                <p className="text-xs text-white/50">Enter admin passcode to issue & manage intern certificates</p>
                            </div>
                        </div>

                        <form onSubmit={handleLogin} className="space-y-4">
                            <div>
                                <label className="block text-xs font-mono text-white/60 mb-2">ADMIN PASSCODE</label>
                                <input
                                    type="password"
                                    value={passwordInput}
                                    onChange={(e) => setPasswordInput(e.target.value)}
                                    placeholder="Enter admin passcode"
                                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-white/30 text-sm focus:outline-none focus:border-brand-orange/60 transition"
                                    autoFocus
                                />
                            </div>
                            {authError && <p className="text-xs text-red-400 font-mono">{authError}</p>}
                            <button
                                type="submit"
                                className="w-full py-3 rounded-lg bg-brand-orange text-black font-semibold text-sm hover:brightness-110 transition shadow-lg shadow-brand-orange/20"
                            >
                                Unlock Certificate Studio
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0A0A0A] text-white">
            <SEOMeta title="Intern Certificate Generator & Registry" description="Issue QR-verified internship certificates for Studio Form." />

            {/* Print-only CSS so printing exports ONLY the certificate */}
            <style>{`
                @media print {
                    body * { visibility: hidden !important; }
                    #admin-printable-wrap, #admin-printable-wrap * { visibility: visible !important; }
                    #admin-printable-wrap {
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
                    #admin-printable-wrap > div {
                        width: 100vw !important;
                        max-width: 100% !important;
                        border-radius: 0 !important;
                        box-shadow: none !important;
                    }
                    @page { size: A4 landscape; margin: 8mm; }
                }
            `}</style>

            <PageHero
                command="studioform --certificates"
                eyebrow="Credential Studio"
                title="Intern"
                accent="Certificates"
                subtitle="Issue verifiable intern certificates with valid scannable QR codes, download QR PNG/SVG, or print/save PDF."
            >
                <div className="flex flex-wrap items-center gap-3">
                    <Link
                        to="/admin"
                        className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-white/80 hover:border-brand-orange/50 transition"
                    >
                        ← Back to Blog Admin
                    </Link>
                    <Link
                        to="/verify"
                        target="_blank"
                        className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-white/80 hover:border-brand-orange/50 inline-flex items-center gap-1.5 transition"
                    >
                        Public Verify Portal <ExternalLink size={12} />
                    </Link>
                </div>
            </PageHero>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
                {/* Creator + Live Certificate Studio */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
                    {/* Form */}
                    <form
                        onSubmit={handleSaveCertificate}
                        className="xl:col-span-5 glass-card p-6 space-y-4 border border-white/10"
                    >
                        <div className="flex items-center justify-between border-b border-white/10 pb-3">
                            <h2 className="font-display text-lg font-bold flex items-center gap-2">
                                <QrCode size={18} className="text-brand-orange" /> Issue / Edit Certificate
                            </h2>
                            <button
                                type="button"
                                onClick={handleNewBlank}
                                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-mono inline-flex items-center gap-1.5 transition"
                            >
                                <Plus size={13} /> New ID
                            </button>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-[11px] font-mono text-brand-orange mb-1">INTERN NAME *</label>
                                <input
                                    type="text"
                                    required
                                    value={form.intern_name}
                                    onChange={(e) => setForm((p) => ({ ...p, intern_name: e.target.value }))}
                                    placeholder="e.g. Aarav Sharma"
                                    className="w-full px-3.5 py-2.5 rounded-lg bg-black/50 border border-white/10 text-sm text-white focus:outline-none focus:border-brand-orange/60"
                                />
                            </div>
                            <div>
                                <label className="block text-[11px] font-mono text-white/60 mb-1">CERTIFICATE / INTERN ID</label>
                                <input
                                    type="text"
                                    value={form.cert_id}
                                    onChange={(e) => setForm((p) => ({ ...p, cert_id: e.target.value.toUpperCase() }))}
                                    placeholder="SF-INT-2026-001"
                                    className="w-full px-3.5 py-2.5 rounded-lg bg-black/50 border border-white/10 font-mono text-sm text-white focus:outline-none focus:border-brand-orange/60"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-mono text-brand-orange mb-1">POSITION / ROLE *</label>
                            <input
                                type="text"
                                required
                                value={form.position}
                                onChange={(e) => setForm((p) => ({ ...p, position: e.target.value }))}
                                placeholder="e.g. AI Engineering Intern"
                                className="w-full px-3.5 py-2.5 rounded-lg bg-black/50 border border-white/10 text-sm text-white focus:outline-none focus:border-brand-orange/60"
                            />
                            <div className="flex flex-wrap gap-1.5 mt-2">
                                {POSITION_PRESETS.map((pos) => (
                                    <button
                                        key={pos}
                                        type="button"
                                        onClick={() => setForm((p) => ({ ...p, position: pos }))}
                                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono border transition ${
                                            form.position === pos
                                                ? "bg-brand-orange text-black border-brand-orange font-semibold"
                                                : "border-white/10 text-white/55 hover:border-white/30"
                                        }`}
                                    >
                                        {pos}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-[11px] font-mono text-white/60 mb-1">START DATE PICKER</label>
                                <input
                                    type="date"
                                    value={form.start_raw}
                                    onChange={(e) => handleDateRangeChange("start_raw", e.target.value)}
                                    className="w-full px-3.5 py-2 rounded-lg bg-black/50 border border-white/10 text-xs text-white focus:outline-none focus:border-brand-orange/60"
                                />
                                <input
                                    type="text"
                                    required
                                    value={form.start_date}
                                    onChange={(e) => setForm((p) => ({ ...p, start_date: e.target.value }))}
                                    placeholder="e.g. Jun 01, 2026"
                                    className="mt-1.5 w-full px-3.5 py-2 rounded-lg bg-black/50 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-brand-orange/60"
                                />
                            </div>
                            <div>
                                <label className="block text-[11px] font-mono text-white/60 mb-1">END DATE PICKER</label>
                                <input
                                    type="date"
                                    value={form.end_raw}
                                    onChange={(e) => handleDateRangeChange("end_raw", e.target.value)}
                                    className="w-full px-3.5 py-2 rounded-lg bg-black/50 border border-white/10 text-xs text-white focus:outline-none focus:border-brand-orange/60"
                                />
                                <input
                                    type="text"
                                    required
                                    value={form.end_date}
                                    onChange={(e) => setForm((p) => ({ ...p, end_date: e.target.value }))}
                                    placeholder="e.g. Aug 31, 2026"
                                    className="mt-1.5 w-full px-3.5 py-2 rounded-lg bg-black/50 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-brand-orange/60"
                                />
                            </div>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-[11px] font-mono text-brand-orange mb-1">DURATION / TIME *</label>
                                <input
                                    type="text"
                                    required
                                    value={form.duration}
                                    onChange={(e) => setForm((p) => ({ ...p, duration: e.target.value }))}
                                    placeholder="e.g. 3 Months"
                                    className="w-full px-3.5 py-2.5 rounded-lg bg-black/50 border border-white/10 text-sm text-white focus:outline-none focus:border-brand-orange/60"
                                />
                            </div>
                            <div>
                                <label className="block text-[11px] font-mono text-white/60 mb-1">ISSUE DATE</label>
                                <input
                                    type="text"
                                    value={form.issued_date}
                                    onChange={(e) => setForm((p) => ({ ...p, issued_date: e.target.value }))}
                                    placeholder="Dec 02, 2026"
                                    className="w-full px-3.5 py-2.5 rounded-lg bg-black/50 border border-white/10 text-sm text-white focus:outline-none focus:border-brand-orange/60"
                                />
                            </div>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-[11px] font-mono text-white/60 mb-1">DEPARTMENT</label>
                                <input
                                    type="text"
                                    value={form.department}
                                    onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
                                    placeholder="Engineering"
                                    className="w-full px-3.5 py-2.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white focus:outline-none focus:border-brand-orange/60"
                                />
                            </div>
                            <div>
                                <label className="block text-[11px] font-mono text-white/60 mb-1">INTERN EMAIL (PRIVATE)</label>
                                <input
                                    type="email"
                                    value={form.intern_email}
                                    onChange={(e) => setForm((p) => ({ ...p, intern_email: e.target.value }))}
                                    placeholder="intern@example.com"
                                    className="w-full px-3.5 py-2.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white focus:outline-none focus:border-brand-orange/60"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-mono text-white/60 mb-1">SIGNATORY</label>
                            <div className="flex flex-wrap gap-1.5 mb-2">
                                {SIGNATORY_PRESETS.map((sig) => (
                                    <button
                                        key={sig.name}
                                        type="button"
                                        onClick={() =>
                                            setForm((p) => ({
                                                ...p,
                                                signatory_name: sig.name,
                                                signatory_title: sig.title,
                                            }))
                                        }
                                        className={`px-2.5 py-1 rounded-full text-[10px] font-mono border transition ${
                                            form.signatory_name === sig.name
                                                ? "bg-brand-orange text-black border-brand-orange font-semibold"
                                                : "border-white/10 text-white/60 hover:border-white/30"
                                        }`}
                                    >
                                        {sig.name}
                                    </button>
                                ))}
                            </div>
                            <div className="grid sm:grid-cols-2 gap-2">
                                <input
                                    type="text"
                                    value={form.signatory_name}
                                    onChange={(e) => setForm((p) => ({ ...p, signatory_name: e.target.value }))}
                                    placeholder="Signatory Name"
                                    className="px-3 py-2 rounded-lg bg-black/50 border border-white/10 text-xs text-white focus:outline-none focus:border-brand-orange/60"
                                />
                                <input
                                    type="text"
                                    value={form.signatory_title}
                                    onChange={(e) => setForm((p) => ({ ...p, signatory_title: e.target.value }))}
                                    placeholder="Signatory Title"
                                    className="px-3 py-2 rounded-lg bg-black/50 border border-white/10 text-xs text-white focus:outline-none focus:border-brand-orange/60"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-mono text-white/60 mb-1">SKILLS (COMMA SEPARATED)</label>
                            <input
                                type="text"
                                value={form.skillsText}
                                onChange={(e) => setForm((p) => ({ ...p, skillsText: e.target.value }))}
                                placeholder="Python, FastAPI, React, Voice AI"
                                className="w-full px-3.5 py-2 rounded-lg bg-black/50 border border-white/10 text-xs text-white focus:outline-none focus:border-brand-orange/60"
                            />
                        </div>

                        <div>
                            <label className="block text-[11px] font-mono text-white/60 mb-1">PROJECT / REMARKS (OPTIONAL)</label>
                            <textarea
                                rows={2}
                                value={form.remarks}
                                onChange={(e) => setForm((p) => ({ ...p, remarks: e.target.value }))}
                                placeholder="Built voice agent workflows and internal automation tooling."
                                className="w-full px-3.5 py-2 rounded-lg bg-black/50 border border-white/10 text-xs text-white focus:outline-none focus:border-brand-orange/60"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={saving}
                            className="w-full py-3 rounded-xl bg-brand-orange text-black font-semibold text-sm inline-flex items-center justify-center gap-2 hover:brightness-110 transition disabled:opacity-50 shadow-lg shadow-brand-orange/20"
                        >
                            <Check size={16} />
                            {saving ? "Saving to Registry..." : "Save & Issue Verified Certificate"}
                        </button>
                    </form>

                    {/* Right Live Certificate Preview + Downloads */}
                    <div className="xl:col-span-7 space-y-4">
                        <div className="glass-card p-4 border border-white/10 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                                <span className="font-mono text-xs text-white/60">Theme:</span>
                                <button
                                    type="button"
                                    onClick={() => setCertTheme("light")}
                                    className={`px-3 py-1 rounded-full text-xs font-mono border transition ${
                                        certTheme === "light"
                                            ? "bg-brand-orange text-black border-brand-orange font-semibold"
                                            : "border-white/10 text-white/60"
                                    }`}
                                >
                                    Print Light
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setCertTheme("dark")}
                                    className={`px-3 py-1 rounded-full text-xs font-mono border transition ${
                                        certTheme === "dark"
                                            ? "bg-brand-orange text-black border-brand-orange font-semibold"
                                            : "border-white/10 text-white/60"
                                    }`}
                                >
                                    Studio Dark
                                </button>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => handleDownloadQrPng(previewCert.cert_id)}
                                    className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono inline-flex items-center gap-1.5 transition"
                                >
                                    <Download size={13} /> QR PNG
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleDownloadQrSvg(previewCert.cert_id)}
                                    className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono inline-flex items-center gap-1.5 transition"
                                >
                                    <Download size={13} /> QR SVG
                                </button>
                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className="px-4 py-1.5 rounded-lg bg-brand-orange text-black font-semibold text-xs inline-flex items-center gap-1.5 hover:brightness-110 transition"
                                >
                                    <Printer size={13} /> Print / Save PDF
                                </button>
                            </div>
                        </div>

                        {/* QR URL Target Selector */}
                        <div className="glass-card px-4 py-3 border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="font-mono text-white/60 truncate">
                                QR scans to:{" "}
                                <span className="text-brand-orange">
                                    {buildVerifyUrl(previewCert.cert_id, qrBaseOrigin)}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                {typeof window !== "undefined" &&
                                    qrBaseOrigin !== window.location.origin && (
                                        <button
                                            type="button"
                                            onClick={() => setQrBaseOrigin(window.location.origin)}
                                            className="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 font-mono text-[11px] text-white/75"
                                        >
                                            Use Local URL
                                        </button>
                                    )}
                                {qrBaseOrigin !== "https://studioform.app" && (
                                    <button
                                        type="button"
                                        onClick={() => setQrBaseOrigin("https://studioform.app")}
                                        className="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 font-mono text-[11px] text-white/75"
                                    >
                                        Use studioform.app
                                    </button>
                                )}
                                <Link
                                    to={`/verify/${encodeURIComponent(previewCert.cert_id)}`}
                                    target="_blank"
                                    className="px-2.5 py-1 rounded bg-brand-orange/15 text-brand-orange font-mono text-[11px] inline-flex items-center gap-1 hover:bg-brand-orange/25"
                                >
                                    Test Page <ExternalLink size={11} />
                                </Link>
                            </div>
                        </div>

                        <div id="admin-printable-wrap">
                            <CertificatePreview
                                certificate={previewCert}
                                baseOrigin={qrBaseOrigin}
                                theme={certTheme}
                            />
                        </div>
                    </div>
                </div>

                {/* Registry Table */}
                <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h3 className="font-display text-2xl font-bold">
                                Issued Certificates Registry{" "}
                                <span className="text-brand-orange font-mono text-base">({certificates.length})</span>
                            </h3>
                            <p className="text-xs text-white/50">
                                Every saved certificate is immediately verifiable via its QR code and Certificate ID.
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="relative">
                                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search name, ID, position..."
                                    className="pl-9 pr-4 py-2 rounded-lg bg-white/5 border border-white/10 text-xs text-white placeholder-white/40 min-w-[240px] focus:outline-none focus:border-brand-orange/60"
                                />
                            </div>
                            <button
                                type="button"
                                onClick={() => fetchCertificates()}
                                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/70"
                                title="Refresh"
                            >
                                <RefreshCw size={15} />
                            </button>
                        </div>
                    </div>

                    <div className="glass-card overflow-hidden border border-white/10 rounded-xl">
                        {loading ? (
                            <div className="p-10 text-center font-mono text-sm text-white/45">
                                Loading certificates...
                            </div>
                        ) : filteredCertificates.length === 0 ? (
                            <div className="p-10 text-center font-mono text-sm text-white/45">
                                No certificates issued yet. Fill out the form above and click "Save & Issue Verified Certificate".
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead>
                                        <tr className="bg-white/5 border-b border-white/10 text-brand-orange font-mono uppercase">
                                            <th className="p-4">Intern & ID</th>
                                            <th className="p-4">Position</th>
                                            <th className="p-4">Duration / Time</th>
                                            <th className="p-4">Status</th>
                                            <th className="p-4 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {filteredCertificates.map((c) => {
                                            const active = c.status !== "revoked";
                                            return (
                                                <tr key={c.cert_id} className="hover:bg-white/[0.02] transition">
                                                    <td className="p-4">
                                                        <div className="font-semibold text-white text-sm">{c.intern_name}</div>
                                                        <div className="font-mono text-[11px] text-brand-orange">{c.cert_id}</div>
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="text-white/90 font-medium">{c.position}</div>
                                                        <div className="text-[11px] text-white/45">{c.department}</div>
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="text-white/90">{c.duration}</div>
                                                        <div className="font-mono text-[11px] text-white/45">
                                                            {c.start_date} – {c.end_date}
                                                        </div>
                                                    </td>
                                                    <td className="p-4 font-mono">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleToggleStatus(c)}
                                                            className={`px-2.5 py-1 rounded-full text-[10px] uppercase inline-flex items-center gap-1 border transition ${
                                                                active
                                                                    ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                                                                    : "bg-red-500/15 border-red-500/30 text-red-400"
                                                            }`}
                                                            title="Click to toggle Verified / Revoked"
                                                        >
                                                            {active ? <ShieldCheck size={12} /> : <ShieldAlert size={12} />}
                                                            {active ? "Verified" : "Revoked"}
                                                        </button>
                                                    </td>
                                                    <td className="p-4 text-right">
                                                        <div className="inline-flex items-center gap-1.5">
                                                            <button
                                                                type="button"
                                                                onClick={() => handleDownloadQrPng(c.cert_id)}
                                                                className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-white/75"
                                                                title="Download QR PNG"
                                                            >
                                                                <QrCode size={14} />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleCopyVerifyUrl(c.cert_id)}
                                                                className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-white/75"
                                                                title="Copy Verification Link"
                                                            >
                                                                <Copy size={14} />
                                                            </button>
                                                            <Link
                                                                to={`/verify/${encodeURIComponent(c.cert_id)}`}
                                                                target="_blank"
                                                                className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-white/75"
                                                                title="Open Public Verification Page"
                                                            >
                                                                <ExternalLink size={14} />
                                                            </Link>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleLoadIntoEditor(c)}
                                                                className="p-1.5 rounded bg-brand-orange/15 hover:bg-brand-orange/25 text-brand-orange"
                                                                title="Edit & Print Certificate"
                                                            >
                                                                <Edit3 size={14} />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleDelete(c.cert_id)}
                                                                className="p-1.5 rounded bg-red-500/15 hover:bg-red-500/25 text-red-400"
                                                                title="Delete Certificate"
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
