import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { ShieldCheck } from "lucide-react";

export function buildVerifyUrl(certId, baseOrigin = "https://studioform.app") {
    const cleanBase = (baseOrigin || "https://studioform.app").replace(/\/+$/, "");
    return `${cleanBase}/verify/${encodeURIComponent((certId || "").trim().toUpperCase())}`;
}

export async function generateQrDataUrl(text, size = 1024) {
    return QRCode.toDataURL(text, {
        width: size,
        margin: 2,
        errorCorrectionLevel: "H",
        color: {
            dark: "#0A0A0A",
            light: "#FFFFFF",
        },
    });
}

export async function generateQrSvg(text) {
    return QRCode.toString(text, {
        type: "svg",
        margin: 2,
        errorCorrectionLevel: "H",
        color: {
            dark: "#0A0A0A",
            light: "#FFFFFF",
        },
    });
}

export default function CertificatePreview({
    certificate,
    baseOrigin = "https://studioform.app",
    theme = "light",
    id = "printable-certificate",
}) {
    const [qrDataUrl, setQrDataUrl] = useState("");

    const verifyUrl = buildVerifyUrl(certificate?.cert_id, baseOrigin);

    useEffect(() => {
        let active = true;
        if (!certificate?.cert_id) {
            setQrDataUrl("");
            return;
        }
        generateQrDataUrl(verifyUrl, 512)
            .then((url) => {
                if (active) setQrDataUrl(url);
            })
            .catch((err) => console.error("QR generation failed:", err));
        return () => {
            active = false;
        };
    }, [verifyUrl, certificate?.cert_id]);

    if (!certificate) return null;

    const isLight = theme === "light";

    return (
        <div
            id={id}
            className={`relative w-full aspect-[1.414/1] rounded-xl overflow-hidden shadow-2xl border select-none flex flex-col justify-between p-6 sm:p-10 md:p-12 ${
                isLight
                    ? "bg-[#FAF9F6] text-[#0A0A0A] border-neutral-300"
                    : "bg-[#0A0A0A] text-white border-white/15"
            }`}
        >
            {/* Subtle corner accents */}
            <div
                className="pointer-events-none absolute inset-3 sm:inset-5 rounded-lg border"
                style={{
                    borderColor: isLight ? "rgba(244, 123, 63, 0.35)" : "rgba(244, 123, 63, 0.28)",
                }}
            />
            <div
                className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-20"
                style={{ background: "#F47B3F" }}
            />
            <div
                className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full blur-3xl opacity-10"
                style={{ background: "#F47B3F" }}
            />

            {/* Top Header */}
            <div className="relative z-10 flex items-start justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="font-mono text-brand-orange text-sm sm:text-base font-bold">{">_"}</span>
                        <span className="font-display font-bold tracking-tight text-lg sm:text-2xl">
                            STUDIO<span className="text-brand-orange">FORM</span>
                        </span>
                    </div>
                    <p
                        className={`font-mono text-[10px] sm:text-xs mt-1 ${
                            isLight ? "text-neutral-500" : "text-white/50"
                        }`}
                    >
                        STUDIO FORM LABS PVT. LTD. • INDORE, INDIA
                    </p>
                </div>

                <div className="text-right">
                    <div
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] sm:text-xs font-mono uppercase tracking-wider border ${
                            isLight
                                ? "bg-orange-50 text-[#C85318] border-orange-200"
                                : "bg-brand-orange/15 text-brand-orange border-brand-orange/30"
                        }`}
                    >
                        <ShieldCheck size={13} />
                        {certificate.status === "revoked" ? "Revoked" : "Verified Credential"}
                    </div>
                    <div
                        className={`font-mono text-[10px] sm:text-xs mt-1.5 ${
                            isLight ? "text-neutral-600" : "text-white/60"
                        }`}
                    >
                        ID: <span className="font-semibold">{certificate.cert_id}</span>
                    </div>
                </div>
            </div>

            {/* Center Body */}
            <div className="relative z-10 my-auto py-3 sm:py-4">
                <div className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.25em] text-brand-orange font-semibold">
                    Certificate of Internship
                </div>

                <p
                    className={`mt-2 sm:mt-3 text-xs sm:text-sm ${
                        isLight ? "text-neutral-600" : "text-white/65"
                    }`}
                >
                    This is proudly presented to
                </p>

                <h2 className="mt-1 sm:mt-2 font-display text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight">
                    {certificate.intern_name || "Intern Name"}
                </h2>

                <p
                    className={`mt-2 sm:mt-4 text-xs sm:text-base max-w-2xl leading-relaxed ${
                        isLight ? "text-neutral-700" : "text-white/75"
                    }`}
                >
                    for successfully completing an internship at <span className="font-semibold">Studio Form</span> in the role of{" "}
                    <span className="font-semibold text-brand-orange">{certificate.position || "Intern"}</span>
                    {certificate.department ? ` (${certificate.department})` : ""}, demonstrating strong technical ownership and execution.
                </p>

                {/* Structured Metadata Strip */}
                <div
                    className={`mt-4 sm:mt-6 grid grid-cols-3 gap-3 sm:gap-5 pt-3 sm:pt-4 border-t max-w-2xl ${
                        isLight ? "border-neutral-200" : "border-white/10"
                    }`}
                >
                    <div>
                        <div
                            className={`font-mono text-[9px] sm:text-[10px] uppercase tracking-wider ${
                                isLight ? "text-neutral-500" : "text-white/45"
                            }`}
                        >
                            Position
                        </div>
                        <div className="font-display font-semibold text-xs sm:text-sm mt-0.5">
                            {certificate.position}
                        </div>
                    </div>
                    <div>
                        <div
                            className={`font-mono text-[9px] sm:text-[10px] uppercase tracking-wider ${
                                isLight ? "text-neutral-500" : "text-white/45"
                            }`}
                        >
                            Duration / Time
                        </div>
                        <div className="font-display font-semibold text-xs sm:text-sm mt-0.5">
                            {certificate.duration}
                        </div>
                        <div
                            className={`font-mono text-[9px] sm:text-[10px] ${
                                isLight ? "text-neutral-500" : "text-white/50"
                            }`}
                        >
                            {certificate.start_date} – {certificate.end_date}
                        </div>
                    </div>
                    <div>
                        <div
                            className={`font-mono text-[9px] sm:text-[10px] uppercase tracking-wider ${
                                isLight ? "text-neutral-500" : "text-white/45"
                            }`}
                        >
                            Issued Date
                        </div>
                        <div className="font-display font-semibold text-xs sm:text-sm mt-0.5">
                            {certificate.issued_date}
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Footer with Signatory + QR Code */}
            <div className="relative z-10 flex items-end justify-between gap-4 pt-2">
                <div className="space-y-1">
                    <div
                        className={`w-36 sm:w-48 border-b pb-1 font-display italic text-sm sm:text-base ${
                            isLight ? "border-neutral-400 text-neutral-800" : "border-white/30 text-white/90"
                        }`}
                    >
                        {certificate.signatory_name || "Pranjal Rai"}
                    </div>
                    <div className="font-semibold text-[11px] sm:text-xs">
                        {certificate.signatory_name || "Pranjal Rai"}
                    </div>
                    <div
                        className={`font-mono text-[9px] sm:text-[10px] ${
                            isLight ? "text-neutral-500" : "text-white/50"
                        }`}
                    >
                        {certificate.signatory_title || "CEO & Co-founder, Studio Form"}
                    </div>
                </div>

                {/* QR Block (always crisp white background for reliable scanning) */}
                <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                        <div
                            className={`font-mono text-[9px] uppercase tracking-wider ${
                                isLight ? "text-neutral-500" : "text-white/50"
                            }`}
                        >
                            Scan to Verify
                        </div>
                        <div
                            className={`font-mono text-[10px] mt-0.5 ${
                                isLight ? "text-neutral-700" : "text-white/80"
                            }`}
                        >
                            {baseOrigin.replace(/^https?:\/\//, "")}/verify/{certificate.cert_id}
                        </div>
                    </div>
                    <div className="bg-white p-1.5 sm:p-2 rounded-lg border border-neutral-200 shadow-sm shrink-0">
                        {qrDataUrl ? (
                            <img
                                src={qrDataUrl}
                                alt={`QR Code for ${certificate.cert_id}`}
                                className="w-16 h-16 sm:w-24 sm:h-24 block"
                            />
                        ) : (
                            <div className="w-16 h-16 sm:w-24 sm:h-24 bg-neutral-100 flex items-center justify-center text-[10px] text-neutral-400 font-mono">
                                QR
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
