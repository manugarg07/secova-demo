import React, { useState, useRef } from 'react';
import { Upload, ShieldCheck, AlertTriangle, FileSearch, CheckCircle, XCircle, X, Maximize2, Wand2, Microscope, Brain, Type, Ghost, Fingerprint, QrCode } from 'lucide-react';

function App() {
    const [file, setFile] = useState<File | null>(null);
    const [analyzing, setAnalyzing] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [activeTab, setActiveTab] = useState('overview');
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isZoomed, setIsZoomed] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const selectedFile = e.target.files[0];
            setFile(selectedFile);
            setResult(null);

            // Create preview if it's an image
            if (selectedFile.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setPreviewUrl(reader.result as string);
                };
                reader.readAsDataURL(selectedFile);
            } else {
                setPreviewUrl(null);
            }
        }
    };

    const triggerFileUpload = () => {
        fileInputRef.current?.click();
    };

    const handleAnalyze = async () => {
        if (!file) return;
        setAnalyzing(true);
        setResult(null);

        const formData = new FormData();
        formData.append('file', file); // Changed 'document' to 'file' for Python API

        try {
            // Direct call to Python Service
            const response = await fetch('http://localhost:8000/analyze/full', {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();
            if (data.success) {
                setResult(data.data);
            } else {
                console.error(data.error);
                alert('Analysis failed: ' + data.error);
            }
        } catch (error) {
            console.error('Network Error:', error);
            alert('Failed to connect to Python Forensics Service (Port 8000)');
        } finally {
            setAnalyzing(false);
        }
    };

    const renderValue = (value: any): React.ReactNode => {
        if (typeof value === 'object' && value !== null) {
            return (
                <div className="ml-4 border-l-2 border-indigo-100 pl-2 mt-1">
                    {Object.entries(value).map(([k, v]) => (
                        <div key={k} className="mb-1">
                            <span className="text-xs font-semibold text-indigo-500 uppercase">{k.replace(/_/g, ' ')}: </span>
                            <span className="text-sm text-slate-700">{renderValue(v)}</span>
                        </div>
                    ))}
                </div>
            );
        }
        return String(value);
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 p-8 font-sans">
            <header className="max-w-6xl mx-auto mb-8 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="bg-indigo-600 p-2.5 rounded-lg text-white shadow-lg shadow-indigo-200">
                        <ShieldCheck size={28} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Secova DocVerifier</h1>
                        <p className="text-slate-500 text-sm">Advanced Document Forensics & Anomaly Detection</p>
                    </div>
                </div>
            </header>

            <main className="max-w-6xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Column: Input & Summary Status */}
                    <div className="lg:col-span-4 space-y-6">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                            <h2 className="font-semibold mb-4 flex items-center gap-2 text-slate-800">
                                <Upload size={20} className="text-indigo-600" />
                                Analysis Target
                            </h2>
                            <div className={`relative group overflow-hidden transition-colors ${previewUrl ? 'rounded-xl border border-slate-200' : 'border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:bg-slate-50 cursor-pointer'}`}
                                onClick={!previewUrl ? triggerFileUpload : undefined}>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    onChange={handleFileChange}
                                    accept=".pdf,.jpg,.jpeg,.png"
                                />

                                {previewUrl ? (
                                    <div className="relative w-full bg-slate-100 flex items-center justify-center group">
                                        <img
                                            src={previewUrl}
                                            alt="Document Preview"
                                            className="w-full h-auto object-contain max-h-[500px]"
                                        />

                                        {/* Overlay Controls */}
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-4 z-10 p-4">
                                            <button
                                                onClick={(e) => { e.stopPropagation(); setIsZoomed(true); }}
                                                className="bg-white text-slate-900 px-4 py-2 rounded-full font-semibold flex items-center gap-2 transform hover:scale-105 transition-transform"
                                            >
                                                <Maximize2 size={16} />
                                                Zoom / Inspect
                                            </button>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); triggerFileUpload(); }}
                                                className="bg-indigo-600 text-white px-4 py-2 rounded-full font-semibold flex items-center gap-2 transform hover:scale-105 transition-transform"
                                            >
                                                <Upload size={16} />
                                                Change File
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-3 pointer-events-none group-hover:scale-105 transition-transform duration-300">
                                        <div className="bg-indigo-50 p-3 rounded-full">
                                            <FileSearch size={32} className="text-indigo-500" />
                                        </div>
                                        <div className="text-center">
                                            <p className="font-medium text-slate-700">
                                                {file ? file.name : "Click to Upload"}
                                            </p>
                                            <p className="text-xs text-slate-400 mt-1">PDF, JPG, PNG (Max 10MB)</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <button
                                onClick={handleAnalyze}
                                disabled={!file || analyzing}
                                className="w-full mt-4 bg-indigo-600 text-white py-3.5 rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-100"
                            >
                                {analyzing ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        <span>Run Verification</span>
                                    </>
                                )}
                            </button>
                        </div>

                        {result && (
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                                <div className="text-center mb-6">
                                    <h3 className="text-slate-500 text-sm font-medium uppercase tracking-wider mb-1">Trust Score</h3>
                                    <div className={`text-5xl font-bold mb-2 ${result.trustScore > 75 ? 'text-emerald-600' :
                                        result.trustScore > 40 ? 'text-amber-500' : 'text-red-500'
                                        }`}>
                                        {result.trustScore}%
                                    </div>
                                    <div className={`inline-flex px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${result.trustScore > 75 ? 'bg-emerald-100 text-emerald-800' :
                                        result.trustScore > 40 ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                                        }`}>
                                        {result.trustScore > 75 ? 'Likely Authentic' :
                                            result.trustScore > 40 ? 'Suspicious' : 'Tampered'}
                                    </div>
                                </div>
                                {/* Score Explanation Logic */}
                                <div className="mb-4 text-xs text-slate-500 bg-slate-50 p-2 rounded border border-slate-100">
                                    <p className="font-semibold mb-1">Score Calculation:</p>
                                    <ul className="space-y-1">
                                        <li className="flex justify-between"><span>Base Score:</span> <span>100</span></li>
                                        {result.metadata.isSuspicious && <li className="flex justify-between text-red-600"><span>Suspicious Metadata:</span> <span>-30</span></li>}
                                        {result.pixelAnalysis.copyMove && result.pixelAnalysis.copyMove.isSuspicious && <li className="flex justify-between text-red-600"><span>Cloning Detected:</span> <span>-20</span></li>}
                                        {result.metadata.findings.some((f: any) => f.includes('No EXIF')) && <li className="flex justify-between text-amber-600"><span>Missing EXIF:</span> <span>-10</span></li>}
                                        {/* Approximate the AI penalty based on remaining score */}
                                        {result.aiAnalysis.isSuspicious && (
                                            <li className="flex justify-between text-red-600">
                                                <span>AI Logic Check:</span>
                                                <span>-{100 - result.trustScore - (result.metadata.isSuspicious ? 30 : 0) - (result.pixelAnalysis.copyMove?.isSuspicious ? 20 : 0) - (result.metadata.findings.some((f: any) => f.includes('No EXIF')) ? 10 : 0)}</span>
                                            </li>
                                        )}
                                    </ul>
                                </div>
                                <div className="space-y-3 pt-4 border-t border-slate-100">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-slate-500">Metadata Check</span>
                                        {result.metadata.isSuspicious || result.metadata.findings.some((f: any) => f.includes('No EXIF')) ? (
                                            <AlertTriangle size={16} className="text-amber-500" />
                                        ) : (
                                            <CheckCircle size={16} className="text-emerald-500" />
                                        )}
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-slate-500">Pixel Analysis</span>
                                        <span className="text-xs text-slate-400">ELA</span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-slate-500">AI Logic Check</span>
                                        <span className={`text-xs font-bold ${result.aiAnalysis.confidence > 80 ? 'text-indigo-600' : 'text-slate-400'}`}>
                                            {result.aiAnalysis.confidence}% Conf.
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Column: Tabbed Results */}
                    <div className="lg:col-span-8">
                        {!result && !analyzing && (
                            <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-slate-400 bg-white/50 rounded-2xl border-2 border-dashed border-slate-200">
                                <ShieldCheck size={64} className="mb-4 opacity-10" />
                                <p>Upload a document to verify its authenticity.</p>
                            </div>
                        )}

                        {analyzing && (
                            <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-white rounded-2xl shadow-sm border border-slate-200">
                                <div className="relative w-20 h-20 mb-6">
                                    <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
                                    <div className="absolute inset-0 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                                </div>
                                <p className="text-lg font-medium text-slate-700">Analyzing Document via Gemini 2.5...</p>
                                <p className="text-sm text-slate-400 mt-2">Checking Pixels, Metadata, and Semantic Logic</p>
                            </div>
                        )}

                        {result && (
                            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden min-h-[600px] flex flex-col">
                                {/* Tabs */}
                                <div className="flex border-b border-slate-100">
                                    {['overview', 'extracted data', 'visual forensics', 'ai analysis', 'logic check', 'metadata'].map((tab) => (
                                        <button
                                            key={tab}
                                            onClick={() => setActiveTab(tab)}
                                            className={`px-6 py-4 text-sm font-medium capitalize transition-colors relative ${activeTab === tab
                                                ? 'text-indigo-600'
                                                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                                                }`}
                                        >
                                            {tab}
                                            {activeTab === tab && (
                                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600"></div>
                                            )}
                                        </button>
                                    ))}
                                </div>

                                {activeTab === 'overview' && (
                                    <div className="space-y-8 animate-in fade-in duration-300">
                                        {/* Risk Overview Header (Klippa Style) */}
                                        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 flex flex-col md:flex-row items-center gap-8">
                                            <div className="relative w-32 h-32 flex-shrink-0">
                                                <svg className="w-full h-full transform -rotate-90">
                                                    <circle
                                                        cx="64"
                                                        cy="64"
                                                        r="58"
                                                        stroke="currentColor"
                                                        strokeWidth="12"
                                                        fill="transparent"
                                                        className="text-slate-200"
                                                    />
                                                    <circle
                                                        cx="64"
                                                        cy="64"
                                                        r="58"
                                                        stroke="currentColor"
                                                        strokeWidth="12"
                                                        fill="transparent"
                                                        strokeDasharray={364.4}
                                                        strokeDashoffset={364.4 - (364.4 * result.trustScore) / 100}
                                                        className={`${result.trustScore > 85 ? 'text-emerald-500' :
                                                            result.trustScore > 60 ? 'text-amber-500' :
                                                                result.trustScore > 40 ? 'text-orange-500' : 'text-red-500'
                                                            } transition-all duration-1000 ease-out`}
                                                    />
                                                </svg>
                                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                                    <span className="text-3xl font-bold text-slate-900">{result.trustScore}%</span>
                                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Trust</span>
                                                </div>
                                            </div>

                                            <div className="flex-1 text-center md:text-left">
                                                <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                                                    <h3 className="text-xl font-bold text-slate-900">Risk Assessment:</h3>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest ${result.riskLevel === 'LOW' ? 'bg-emerald-100 text-emerald-700' :
                                                        result.riskLevel === 'MEDIUM' ? 'bg-amber-100 text-amber-700' :
                                                            result.riskLevel === 'HIGH' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'
                                                        }`}>
                                                        {result.riskLevel}
                                                    </span>
                                                </div>
                                                <p className="text-slate-600 text-sm leading-relaxed max-w-md">
                                                    {result.riskLevel === 'LOW' ? 'This document shows high integrity across all forensic layers. No significant anomalies were detected.' :
                                                        result.riskLevel === 'MEDIUM' ? 'Minor inconsistencies detected. Document may be a copy or have minor digital artifacts. Proceed with caution.' :
                                                            result.riskLevel === 'HIGH' ? 'Significant forensic anomalies detected. High probability of digital manipulation or logical inconsistency.' :
                                                                'Critical red flags detected. This document is highly likely to be tampered or fraudulent.'}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Document Classification */}
                                        {result.aiAnalysis.documentType && (
                                            <div className="flex items-center gap-3">
                                                <span className="text-sm text-slate-500 uppercase tracking-wider font-semibold">Classified As:</span>
                                                <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-md text-sm font-semibold border border-indigo-100">
                                                    {result.aiAnalysis.documentType}
                                                </span>
                                            </div>
                                        )}

                                        {/* Advanced Analysis Breakdown (Klippa Style) */}
                                        {result.aiAnalysis.analysisBreakdown ? (
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                {Object.entries(result.aiAnalysis.analysisBreakdown).map(([key, value]: [string, any]) => (
                                                    <div key={key} className={`p-4 rounded-xl border ${value.status === 'Pass' ? 'bg-emerald-50 border-emerald-100' :
                                                        value.status === 'Fail' ? 'bg-red-50 border-red-100' : 'bg-amber-50 border-amber-100'
                                                        }`}>
                                                        <div className="flex items-center justify-between mb-2">
                                                            <h5 className="text-sm font-bold uppercase tracking-wide text-slate-700">
                                                                {key.replace(/_/g, ' ')}
                                                            </h5>
                                                            {value.score !== undefined && (
                                                                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${value.score > 80 ? 'bg-white text-emerald-700' : 'bg-white text-amber-700'
                                                                    }`}>
                                                                    {value.score}/100
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className="text-xs text-slate-600 leading-relaxed font-medium">
                                                            {value.reason || value.status}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : null}

                                        {/* Key AI Findings */}
                                        <div>
                                            <h4 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                                                <ShieldCheck size={20} className="text-indigo-600" />
                                                Detailed Findings
                                            </h4>
                                            <div className="space-y-3">
                                                {result.aiAnalysis.findings && result.aiAnalysis.findings.length > 0 ? (
                                                    result.aiAnalysis.findings.map((finding: string, i: number) => (
                                                        <div key={i} className="flex gap-3 text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100">
                                                            <div className="mt-1">
                                                                <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                                                            </div>
                                                            <p className="text-sm leading-relaxed">{finding}</p>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <p className="text-slate-400 italic">No specific anomalies detected by AI logic checks.</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'extracted data' && (
                                    <div className="space-y-4 animate-in fade-in duration-300">
                                        <h4 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2">
                                            <FileSearch size={20} className="text-indigo-600" />
                                            Structured Data Extraction
                                        </h4>

                                        {result.aiAnalysis.extractedDetails && Object.keys(result.aiAnalysis.extractedDetails).length > 0 ? (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {Object.entries(result.aiAnalysis.extractedDetails).map(([key, value], i) => (
                                                    <div key={i} className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                                        <div className="text-xs text-indigo-500 font-bold uppercase tracking-wider mb-1">
                                                            {key.replace(/_/g, ' ')}
                                                        </div>
                                                        <div className="text-sm text-slate-900 font-medium break-words">
                                                            {renderValue(value)}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-center py-12 text-slate-400 bg-slate-50 rounded-xl border-dashed border-2 border-slate-200">
                                                No structured data found.
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activeTab === 'visual forensics' && (
                                    <div className="space-y-6 animate-in fade-in duration-300">
                                        {/* Copy-Move Detection Section */}
                                        {result.pixelAnalysis.copyMove && (
                                            <div className={`p-5 rounded-xl border ${result.pixelAnalysis.copyMove.isSuspicious ? 'bg-red-50 border-red-100' : 'bg-emerald-50 border-emerald-100'}`}>
                                                <div className="flex items-center justify-between mb-3">
                                                    <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                                        <div className="relative">
                                                            <FileSearch size={20} className={result.pixelAnalysis.copyMove.isSuspicious ? "text-red-600" : "text-emerald-600"} />
                                                            {result.pixelAnalysis.copyMove.isSuspicious && (
                                                                <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></div>
                                                            )}
                                                        </div>
                                                        Copy-Move Detection
                                                    </h4>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${result.pixelAnalysis.copyMove.isSuspicious ? 'bg-white text-red-700' : 'bg-white text-emerald-700'}`}>
                                                        {result.pixelAnalysis.copyMove.isSuspicious ? 'Cloning Detected' : 'No Cloning'}
                                                    </span>
                                                </div>

                                                <p className="text-sm text-slate-700 mb-2">
                                                    <strong>Algorithm:</strong> Block Matching (8x8 pixel blocks)
                                                </p>

                                                <div className="space-y-2">
                                                    {result.pixelAnalysis.copyMove.findings.map((finding: string, i: number) => (
                                                        <div key={i} className={`text-sm p-3 rounded-md flex items-start gap-2 ${finding.includes('Pass') ? 'bg-emerald-100/50 text-emerald-900' : 'bg-red-100/50 text-red-900'}`}>
                                                            {finding.includes('Pass') ? <CheckCircle size={16} className="mt-0.5 shrink-0" /> : <AlertTriangle size={16} className="mt-0.5 shrink-0" />}
                                                            {finding}
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* Visualization of Matches */}
                                                {result.pixelAnalysis.copyMove.matches && result.pixelAnalysis.copyMove.matches.length > 0 && previewUrl && (
                                                    <div className="mt-4 relative rounded-lg overflow-hidden border border-slate-300">
                                                        <img src={previewUrl} alt="Analyzed Document" className="w-full h-auto block" />
                                                        {result.pixelAnalysis.copyMove.matches.map((match: any, idx: number) => (
                                                            <div
                                                                key={idx}
                                                                className="absolute border border-red-500 bg-red-500/30"
                                                                style={{
                                                                    left: `${match.x * 100}%`,
                                                                    top: `${match.y * 100}%`,
                                                                    width: `${match.width * 100}%`,
                                                                    height: `${match.height * 100}%`,
                                                                }}
                                                                title="Potential cloned region"
                                                            />
                                                        ))}
                                                    </div>
                                                )}

                                                <div className="mt-4 pt-3 border-t border-slate-200/50">
                                                    <p className="text-xs text-slate-500 leading-relaxed">
                                                        <span className="font-semibold text-slate-700">Simple Explanation:</span><br />
                                                        Think of this like "digital white-out". To hide a number, fraudsters often copy a blank space from the margin and paste it over the number. This tool spots those identical "pasted" patches.
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {/* Font Consistency Analysis Section */}
                                        {result.pixelAnalysis.fontAnalysis && (
                                            <div className={`p-5 rounded-xl border ${result.pixelAnalysis.fontAnalysis.isSuspicious ? 'bg-red-50 border-red-100' : 'bg-emerald-50 border-emerald-100'}`}>
                                                <div className="flex items-center justify-between mb-3">
                                                    <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                                        <div className="relative">
                                                            <Type size={20} className={result.pixelAnalysis.fontAnalysis.isSuspicious ? "text-red-600" : "text-emerald-600"} />
                                                            {result.pixelAnalysis.fontAnalysis.isSuspicious && (
                                                                <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></div>
                                                            )}
                                                        </div>
                                                        Font Consistency Analysis
                                                    </h4>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${result.pixelAnalysis.fontAnalysis.isSuspicious ? 'bg-white text-red-700' : 'bg-white text-emerald-700'}`}>
                                                        {result.pixelAnalysis.fontAnalysis.isSuspicious ? 'Inconsistency Detected' : 'Consistent Fonts'}
                                                    </span>
                                                </div>

                                                <p className="text-sm text-slate-700 mb-2">
                                                    <strong>Algorithm:</strong> Forensic OCR & Sharpness Clustering
                                                </p>

                                                <div className="space-y-2">
                                                    {result.pixelAnalysis.fontAnalysis.findings?.map((finding: string, i: number) => (
                                                        <div key={i} className={`text-sm p-3 rounded-md flex items-start gap-2 ${finding.includes('consistent') || finding.includes('normal') ? 'bg-emerald-100/50 text-emerald-900' : 'bg-red-100/50 text-red-900'}`}>
                                                            {finding.includes('consistent') || finding.includes('normal') ? <CheckCircle size={16} className="mt-0.5 shrink-0" /> : <AlertTriangle size={16} className="mt-0.5 shrink-0" />}
                                                            {finding}
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* Visualization of Suspicious Regions */}
                                                {result.pixelAnalysis.fontAnalysis.suspiciousRegions && result.pixelAnalysis.fontAnalysis.suspiciousRegions.length > 0 && previewUrl && (
                                                    <div className="mt-4 relative rounded-lg overflow-hidden border border-slate-300">
                                                        <img src={previewUrl} alt="Analyzed Document" className="w-full h-auto block" />
                                                        {result.pixelAnalysis.fontAnalysis.suspiciousRegions?.map((region: any, idx: number) => (
                                                            <div
                                                                key={idx}
                                                                className="absolute border-2 border-blue-500 bg-blue-500/20"
                                                                style={{
                                                                    left: `${region.bbox.x}%`,
                                                                    top: `${region.bbox.y}%`,
                                                                    width: `${region.bbox.width}%`,
                                                                    height: `${region.bbox.height}%`,
                                                                }}
                                                                title={`Font Mismatch: ${region.reason}`}
                                                            />
                                                        ))}
                                                    </div>
                                                )}

                                                <div className="mt-4 pt-3 border-t border-slate-200/50">
                                                    <p className="text-xs text-slate-500 leading-relaxed">
                                                        <span className="font-semibold text-slate-700">Simple Explanation:</span><br />
                                                        Typed or pasted text appears much sharper and cleaner than text that was originally scanned or faxed. This tool identifies regions where the text quality doesn't match the rest of the document, which is a common sign of digital tampering.
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {/* JPEG Ghost Analysis Section */}
                                        {result.pixelAnalysis.ghostAnalysis && (
                                            <div className={`p-5 rounded-xl border ${result.pixelAnalysis.ghostAnalysis.isSuspicious ? 'bg-red-50 border-red-100' : 'bg-emerald-50 border-emerald-100'}`}>
                                                <div className="flex items-center justify-between mb-3">
                                                    <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                                        <div className="relative">
                                                            <Ghost size={20} className={result.pixelAnalysis.ghostAnalysis.isSuspicious ? "text-red-600" : "text-emerald-600"} />
                                                            {result.pixelAnalysis.ghostAnalysis.isSuspicious && (
                                                                <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></div>
                                                            )}
                                                        </div>
                                                        JPEG Ghost Analysis
                                                    </h4>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${result.pixelAnalysis.ghostAnalysis.isSuspicious ? 'bg-white text-red-700' : 'bg-white text-emerald-700'}`}>
                                                        {result.pixelAnalysis.ghostAnalysis.isSuspicious ? 'Ghost Detected' : 'No Ghosts'}
                                                    </span>
                                                </div>

                                                <div className="space-y-2 mb-4">
                                                    {result.pixelAnalysis.ghostAnalysis.findings?.map((finding: string, i: number) => (
                                                        <div key={i} className={`text-sm p-3 rounded-md flex items-start gap-2 ${result.pixelAnalysis.ghostAnalysis.isSuspicious ? 'bg-red-100/50 text-red-900' : 'bg-emerald-100/50 text-emerald-900'}`}>
                                                            {result.pixelAnalysis.ghostAnalysis.isSuspicious ? <AlertTriangle size={16} className="mt-0.5 shrink-0" /> : <CheckCircle size={16} className="mt-0.5 shrink-0" />}
                                                            {finding}
                                                        </div>
                                                    ))}
                                                </div>

                                                {result.pixelAnalysis.ghostAnalysis.ghostImage && (
                                                    <div className="mt-4">
                                                        <p className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">Ghost Map (Difference at {result.pixelAnalysis.ghostAnalysis.quality}%)</p>
                                                        <div className="rounded-lg overflow-hidden border border-slate-300 bg-black">
                                                            <img src={result.pixelAnalysis.ghostAnalysis.ghostImage} alt="Ghost Map" className="w-full h-auto block opacity-80 hover:opacity-100 transition-opacity" />
                                                        </div>
                                                        <p className="mt-2 text-[10px] text-slate-400 italic">
                                                            Bright areas indicate regions with inconsistent compression history (potential ghosts).
                                                        </p>
                                                    </div>
                                                )}

                                                <div className="mt-4 pt-3 border-t border-slate-200/50">
                                                    <p className="text-xs text-slate-500 leading-relaxed">
                                                        <span className="font-semibold text-slate-700">Simple Explanation:</span><br />
                                                        When an image is saved as a JPEG, it loses some quality. If you paste a piece of another image into it, that piece will have a different "quality history". This tool re-saves the document at different levels to find those "ghost" regions that don't match.
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {/* Digital Paint / Noise Analysis Visualization */}
                                        {result.pixelAnalysis.noiseAnalysis && (
                                            <div className={`p-5 rounded-xl border ${result.pixelAnalysis.noiseAnalysis.isSuspicious ? 'bg-purple-50 border-purple-100' : 'bg-emerald-50 border-emerald-100'}`}>
                                                <div className="flex items-center justify-between mb-3">
                                                    <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                                        <div className="relative">
                                                            <Wand2 size={20} className={result.pixelAnalysis.noiseAnalysis.isSuspicious ? "text-purple-600" : "text-emerald-600"} />
                                                            {result.pixelAnalysis.noiseAnalysis.isSuspicious && (
                                                                <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-purple-500 rounded-full border-2 border-white"></div>
                                                            )}
                                                        </div>
                                                        Digital Paint & Edit Detection
                                                    </h4>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${result.pixelAnalysis.noiseAnalysis.isSuspicious ? 'bg-white text-purple-700' : 'bg-white text-emerald-700'}`}>
                                                        {result.pixelAnalysis.noiseAnalysis.isSuspicious ? 'Digital Edit Detected' : 'No Digital Edits'}
                                                    </span>
                                                </div>

                                                <p className="text-sm text-slate-700 mb-2">
                                                    <strong>Algorithm:</strong> Inconsistent Noise Analysis (Smooth Patch Detection)
                                                </p>

                                                <div className="space-y-2">
                                                    {result.pixelAnalysis.noiseAnalysis.findings?.map((finding: string, i: number) => (
                                                        <div key={i} className={`text-sm p-3 rounded-md flex items-start gap-2 ${finding.includes('Pass') ? 'bg-emerald-100/50 text-emerald-900' : 'bg-purple-100/50 text-purple-900'}`}>
                                                            {finding.includes('Pass') ? <CheckCircle size={16} className="mt-0.5 shrink-0" /> : <AlertTriangle size={16} className="mt-0.5 shrink-0" />}
                                                            {finding}
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* Visualization of Matches */}
                                                {result.pixelAnalysis.noiseAnalysis.matches && result.pixelAnalysis.noiseAnalysis.matches.length > 0 && previewUrl && (
                                                    <div className="mt-4 relative rounded-lg overflow-hidden border border-slate-300">
                                                        <img src={previewUrl} alt="Analyzed Document" className="w-full h-auto block" />
                                                        {result.pixelAnalysis.noiseAnalysis.matches?.map((match: any, idx: number) => (
                                                            <div
                                                                key={idx}
                                                                className="absolute border border-purple-500 bg-purple-500/30"
                                                                style={{
                                                                    left: `${match.x * 100}%`,
                                                                    top: `${match.y * 100}%`,
                                                                    width: `${match.width * 100}%`,
                                                                    height: `${match.height * 100}%`,
                                                                }}
                                                                title="Unnaturally Smooth Region (Digital Edit)"
                                                            />
                                                        ))}
                                                    </div>
                                                )}

                                                <div className="mt-4 pt-3 border-t border-slate-200/50">
                                                    <p className="text-xs text-slate-500 leading-relaxed">
                                                        <span className="font-semibold text-slate-700">Simple Explanation:</span><br />
                                                        Scanned documents have natural "grain" or noise. Digital tools (like a white brush or text box) create perfectly smooth areas. This tool highlights those unnatural smooth patches.
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {/* Resolution Consistency Analysis Visualization */}
                                        {result.pixelAnalysis.resolutionAnalysis && (
                                            <div className={`p-5 rounded-xl border ${result.pixelAnalysis.resolutionAnalysis.isSuspicious ? 'bg-orange-50 border-orange-100' : 'bg-emerald-50 border-emerald-100'}`}>
                                                <div className="flex items-center justify-between mb-3">
                                                    <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                                        <div className="relative">
                                                            <Microscope size={20} className={result.pixelAnalysis.resolutionAnalysis.isSuspicious ? "text-orange-600" : "text-emerald-600"} />
                                                            {result.pixelAnalysis.resolutionAnalysis.isSuspicious && (
                                                                <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-orange-500 rounded-full border-2 border-white"></div>
                                                            )}
                                                        </div>
                                                        Resolution Consistency Analysis
                                                    </h4>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${result.pixelAnalysis.resolutionAnalysis.isSuspicious ? 'bg-white text-orange-700' : 'bg-white text-emerald-700'}`}>
                                                        {result.pixelAnalysis.resolutionAnalysis.isSuspicious ? 'Anomaly Detected' : 'Consistent'}
                                                    </span>
                                                </div>

                                                <p className="text-sm text-slate-700 mb-2">
                                                    <strong>Algorithm:</strong> Laplacian Edge Detection (Sharpness Measurement)
                                                </p>

                                                <div className="space-y-2">
                                                    {result.pixelAnalysis.resolutionAnalysis.findings?.map((finding: string, i: number) => (
                                                        <div key={i} className={`text-sm p-3 rounded-md flex items-start gap-2 ${finding.includes('Pass') ? 'bg-emerald-100/50 text-emerald-900' : 'bg-orange-100/50 text-orange-900'}`}>
                                                            {finding.includes('Pass') ? <CheckCircle size={16} className="mt-0.5 shrink-0" /> : <AlertTriangle size={16} className="mt-0.5 shrink-0" />}
                                                            {finding}
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* Visualization of Matches */}
                                                {result.pixelAnalysis.resolutionAnalysis.matches && result.pixelAnalysis.resolutionAnalysis.matches.length > 0 && previewUrl && (
                                                    <div className="mt-4 relative rounded-lg overflow-hidden border border-slate-300">
                                                        <img src={previewUrl} alt="Analyzed Document" className="w-full h-auto block" />
                                                        {result.pixelAnalysis.resolutionAnalysis.matches?.map((match: any, idx: number) => (
                                                            <div
                                                                key={idx}
                                                                className="absolute border-2 border-orange-500 bg-orange-500/30"
                                                                style={{
                                                                    left: `${match.x * 100}%`,
                                                                    top: `${match.y * 100}%`,
                                                                    width: `${match.width * 100}%`,
                                                                    height: `${match.height * 100}%`,
                                                                }}
                                                                title="Unusually Sharp Region (Digital Overlay)"
                                                            />
                                                        ))}
                                                    </div>
                                                )}

                                                <div className="mt-4 pt-3 border-t border-slate-200/50">
                                                    <p className="text-xs text-slate-500 leading-relaxed">
                                                        <span className="font-semibold text-slate-700">Simple Explanation:</span><br />
                                                        Digital overlays (typed text, copy-pasted elements) are sharper than scanned/faxed backgrounds. This tool measures sharpness across the document and flags regions that are unusually crisp.
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        <div>
                                            <h4 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                                                <AlertTriangle size={20} className="text-indigo-600" />
                                                Digital Heatmap (ELA)
                                            </h4>
                                            <div className="text-sm text-slate-600 mb-4 bg-blue-50 p-4 rounded-xl border border-blue-100 flex flex-col gap-2">
                                                <p className="font-semibold text-blue-800">How to spot fakes:</p>
                                                <ul className="space-y-1 ml-1">
                                                    <li className="flex items-center gap-2">
                                                        <div className="w-3 h-3 bg-slate-900 rounded-full border border-slate-600"></div>
                                                        <span><strong>Dark/Black:</strong> Original, untouched document.</span>
                                                    </li>
                                                    <li className="flex items-center gap-2">
                                                        <div className="w-3 h-3 bg-white rounded-full border border-slate-300 shadow-sm"></div>
                                                        <span><strong>Bright White:</strong> Likely <u>EDITED</u> or pasted content.</span>
                                                    </li>
                                                </ul>
                                                <p className="text-xs text-blue-600/80 mt-1">If the text glows white while the background is dark, it's likely fake.</p>
                                            </div>

                                            {result.pixelAnalysis.elaImage ? (
                                                <div className="group relative rounded-xl overflow-hidden border border-slate-200 shadow-inner bg-slate-900">
                                                    <img
                                                        src={result.pixelAnalysis.elaImage}
                                                        alt="ELA Heatmap"
                                                        className="w-full h-auto object-contain max-h-[500px]"
                                                    />
                                                </div>
                                            ) : (
                                                <div className="h-64 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 flex-col gap-2">
                                                    <AlertTriangle size={32} />
                                                    <span>Heatmap Unavailable</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'ai analysis' && (
                                    <div className="space-y-6 animate-in fade-in duration-300">
                                        {/* Gemini Visual Analysis */}
                                        <div>
                                            <div className="flex items-center justify-between mb-4">
                                                <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                                    <Brain size={20} className="text-indigo-600" />
                                                    Gemini Visual Analysis
                                                </h4>
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${result.aiAnalysis.confidence >= 80 ? 'bg-emerald-100 text-emerald-800' :
                                                    result.aiAnalysis.confidence >= 50 ? 'bg-amber-100 text-amber-800' :
                                                        'bg-red-100 text-red-800'
                                                    }`}>
                                                    {result.aiAnalysis.confidence}% Confidence
                                                </span>
                                            </div>

                                            <p className="text-sm text-slate-500 bg-slate-50 p-3 rounded-lg border border-slate-100 mb-4">
                                                Gemini 2.5 Flash analyzes the document visually to detect inconsistencies in text quality, font rendering, and digitally overlaid content.
                                            </p>

                                            <div className="space-y-3">
                                                {result.aiAnalysis.findings && result.aiAnalysis.findings.length > 0 ? (
                                                    result.aiAnalysis.findings.map((finding: string, i: number) => (
                                                        <div key={i} className="flex gap-3 text-slate-700 bg-amber-50 p-4 rounded-xl border border-amber-100">
                                                            <div className="mt-0.5">
                                                                <AlertTriangle size={20} className="text-amber-600" />
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-semibold text-amber-800 mb-0.5">Key Observation</p>
                                                                <p className="text-sm text-slate-700">{finding}</p>
                                                            </div>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <div className="flex flex-col items-center justify-center py-12 text-slate-400 bg-slate-50 rounded-xl border-dashed border-2 border-slate-200 gap-2">
                                                        <CheckCircle size={40} className="text-emerald-500/20" />
                                                        <p className="font-medium text-slate-600">No visual anomalies detected.</p>
                                                        <p className="text-xs">Document appears visually consistent.</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* AI Text Detection */}
                                        {result.aiAnalysis.aiTextDetection && (
                                            <div className={`p-5 rounded-xl border ${result.aiAnalysis.aiTextDetection.isAIGenerated && result.aiAnalysis.aiTextDetection.confidence > 70
                                                ? 'bg-red-50 border-red-100'
                                                : 'bg-emerald-50 border-emerald-100'
                                                }`}>
                                                <div className="flex items-center justify-between mb-3">
                                                    <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                                        <div className="relative">
                                                            <Brain size={20} className={result.aiAnalysis.aiTextDetection.isAIGenerated && result.aiAnalysis.aiTextDetection.confidence > 70 ? "text-red-600" : "text-emerald-600"} />
                                                            {result.aiAnalysis.aiTextDetection.isAIGenerated && result.aiAnalysis.aiTextDetection.confidence > 70 && (
                                                                <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></div>
                                                            )}
                                                        </div>
                                                        AI-Generated Text Detection
                                                    </h4>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${result.aiAnalysis.aiTextDetection.isAIGenerated && result.aiAnalysis.aiTextDetection.confidence > 70
                                                        ? 'bg-white text-red-700'
                                                        : 'bg-white text-emerald-700'
                                                        }`}>
                                                        {result.aiAnalysis.aiTextDetection.isAIGenerated && result.aiAnalysis.aiTextDetection.confidence > 70 ? 'AI Text Detected' : 'Human Written'}
                                                    </span>
                                                </div>

                                                <p className="text-sm text-slate-700 mb-2">
                                                    <strong>Algorithm:</strong> Gemini Pattern Analysis
                                                </p>

                                                <div className="space-y-2">
                                                    <div className={`text-sm p-3 rounded-md flex items-start gap-2 ${result.aiAnalysis.aiTextDetection.isAIGenerated && result.aiAnalysis.aiTextDetection.confidence > 70
                                                        ? 'bg-red-100/50 text-red-900'
                                                        : 'bg-emerald-100/50 text-emerald-900'
                                                        }`}>
                                                        {result.aiAnalysis.aiTextDetection.isAIGenerated && result.aiAnalysis.aiTextDetection.confidence > 70 ?
                                                            <AlertTriangle size={16} className="mt-0.5 shrink-0" /> :
                                                            <CheckCircle size={16} className="mt-0.5 shrink-0" />
                                                        }
                                                        <div>
                                                            <div className="font-semibold mb-1">Confidence: {result.aiAnalysis.aiTextDetection.confidence}%</div>
                                                            <div>{result.aiAnalysis.aiTextDetection.reasoning}</div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="mt-4 pt-3 border-t border-slate-200/50">
                                                    <p className="text-xs text-slate-500 leading-relaxed">
                                                        <span className="font-semibold text-slate-700">Simple Explanation:</span><br />
                                                        AI-generated text (from ChatGPT, Gemini, etc.) often has distinct patterns: overly formal language, repetitive structures, and generic phrasing. This detector analyzes the extracted text for these telltale signs.
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activeTab === 'logic check' && (
                                    <div className="space-y-6 animate-in fade-in duration-300">
                                        <div className="flex items-center justify-between">
                                            <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                                <FileSearch size={20} className="text-indigo-600" />
                                                Deterministic Rule Engine
                                            </h4>
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${result.ruleAnalysis?.score === 100 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                                                Score: {result.ruleAnalysis?.score || 100}/100
                                            </span>
                                        </div>

                                        <p className="text-sm text-slate-500 bg-slate-50 p-3 rounded-lg border border-slate-100">
                                            These checks are run using hard-coded mathematical and chronological rules. They do not rely on AI and are 100% deterministic.
                                        </p>

                                        <div className="space-y-3">
                                            {result.ruleAnalysis?.findings && result.ruleAnalysis.findings.length > 0 ? (
                                                result.ruleAnalysis.findings?.map((finding: string, i: number) => (
                                                    <div key={i} className="flex gap-3 text-slate-700 bg-red-50 p-4 rounded-xl border border-red-100">
                                                        <div className="mt-0.5">
                                                            <XCircle size={20} className="text-red-500" />
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-semibold text-red-800 mb-0.5">Rule Violation Detected</p>
                                                            <p className="text-sm text-slate-700">{finding}</p>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="flex flex-col items-center justify-center py-12 text-slate-400 bg-slate-50 rounded-xl border-dashed border-2 border-slate-200 gap-2">
                                                    <CheckCircle size={40} className="text-emerald-500/20" />
                                                    <p className="font-medium text-slate-600">No logical inconsistencies found.</p>
                                                    <p className="text-xs">Dates, math, and formats appear correct.</p>
                                                </div>
                                            )}
                                        </div>

                                        {/* Aadhaar Validation Section */}
                                        {result.aiAnalysis.extractedDetails?.aadhaarNumber && (
                                            <div className={`mt-6 p-5 rounded-xl border ${result.ruleAnalysis?.findings?.some((f: string) => f.includes('AADHAAR: Valid')) ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}>
                                                <div className="flex items-center justify-between mb-3">
                                                    <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                                        <ShieldCheck size={20} className={result.ruleAnalysis?.findings?.some((f: string) => f.includes('AADHAAR: Valid')) ? "text-emerald-600" : "text-red-600"} />
                                                        Aadhaar Number Validation
                                                    </h4>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${result.ruleAnalysis?.findings?.some((f: string) => f.includes('AADHAAR: Valid')) ? 'bg-white text-emerald-700' : 'bg-white text-red-700'}`}>
                                                        {result.ruleAnalysis?.findings?.some((f: string) => f.includes('AADHAAR: Valid')) ? 'Valid Checksum' : 'Invalid Checksum'}
                                                    </span>
                                                </div>
                                                <div className="text-sm text-slate-700 bg-white/50 p-3 rounded-lg border border-slate-100 mb-3">
                                                    <strong>Extracted Number:</strong> {result.aiAnalysis.extractedDetails.aadhaarNumber}
                                                </div>
                                                <div className="space-y-2">
                                                    {result.ruleAnalysis?.findings?.filter((f: string) => f.includes('AADHAAR:')).map((finding: string, i: number) => (
                                                        <div key={i} className={`text-sm p-3 rounded-md flex items-start gap-2 ${finding.includes('Valid') ? 'bg-emerald-100/50 text-emerald-900' : 'bg-red-100/50 text-red-900'}`}>
                                                            {finding.includes('Valid') ? <CheckCircle size={16} className="mt-0.5 shrink-0" /> : <XCircle size={16} className="mt-0.5 shrink-0" />}
                                                            {finding.replace('AADHAAR: ', '')}
                                                        </div>
                                                    ))}
                                                </div>
                                                <div className="mt-4 pt-3 border-t border-slate-200/50">
                                                    <p className="text-xs text-slate-500 leading-relaxed">
                                                        <span className="font-semibold text-slate-700">Simple Explanation:</span><br />
                                                        Aadhaar numbers use the "Verhoeff Algorithm" to prevent typing errors. This is a complex mathematical check that ensures the 12th digit matches the previous 11. If the math fails, the number is either fake or mistyped.
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {/* QR Code Analysis Section */}
                                        {result.qrAnalysis && (
                                            <div className={`mt-6 p-5 rounded-xl border ${result.qrAnalysis.found ? 'bg-indigo-50 border-indigo-100' : 'bg-slate-50 border-slate-100'}`}>
                                                <div className="flex items-center justify-between mb-3">
                                                    <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                                        <QrCode size={20} className={result.qrAnalysis.found ? "text-indigo-600" : "text-slate-400"} />
                                                        QR Code Analysis
                                                    </h4>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${result.qrAnalysis.found ? 'bg-white text-indigo-700' : 'bg-white text-slate-500'}`}>
                                                        {result.qrAnalysis.found ? 'Detected' : 'Not Found'}
                                                    </span>
                                                </div>
                                                <div className="space-y-2">
                                                    {result.qrAnalysis.findings?.map((finding: string, i: number) => (
                                                        <div key={i} className={`text-sm p-3 rounded-md flex items-start gap-2 ${result.qrAnalysis.found ? 'bg-indigo-100/50 text-indigo-900' : 'bg-slate-100/50 text-slate-900'}`}>
                                                            {result.qrAnalysis.found ? <CheckCircle size={16} className="mt-0.5 shrink-0" /> : <AlertTriangle size={16} className="mt-0.5 shrink-0" />}
                                                            {finding}
                                                        </div>
                                                    ))}
                                                </div>
                                                {result.qrAnalysis.found && result.qrAnalysis.data && (
                                                    <div className="mt-4">
                                                        <p className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">Decoded Data Sample</p>
                                                        <div className="bg-slate-900 text-slate-300 p-3 rounded-lg text-[10px] font-mono overflow-auto max-h-32">
                                                            <pre>{result.qrAnalysis.data.substring(0, 500)}{result.qrAnalysis.data.length > 500 ? '...' : ''}</pre>
                                                        </div>
                                                    </div>
                                                )}
                                                <div className="mt-4 pt-3 border-t border-slate-200/50">
                                                    <p className="text-xs text-slate-500 leading-relaxed">
                                                        <span className="font-semibold text-slate-700">Simple Explanation:</span><br />
                                                        Authentic documents often have QR codes that contain encrypted data about the holder. This tool attempts to find and decode these codes to ensure they are present and contain valid data structures.
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {/* MRZ Analysis Section */}
                                        {result.mrzAnalysis && result.mrzAnalysis.details && (
                                            <div className={`mt-6 p-5 rounded-xl border ${result.mrzAnalysis.isValid ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}>
                                                <div className="flex items-center justify-between mb-3">
                                                    <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                                        <Fingerprint size={20} className={result.mrzAnalysis.isValid ? "text-emerald-600" : "text-red-600"} />
                                                        MRZ Checksum Verification
                                                    </h4>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${result.mrzAnalysis.isValid ? 'bg-white text-emerald-700' : 'bg-white text-red-700'}`}>
                                                        {result.mrzAnalysis.isValid ? 'Valid MRZ' : 'Invalid MRZ'}
                                                    </span>
                                                </div>
                                                <div className="text-xs text-slate-500 mb-3 font-semibold uppercase tracking-wider">
                                                    Format: {result.mrzAnalysis.details.format}
                                                </div>
                                                <div className="space-y-2">
                                                    {result.mrzAnalysis.findings?.map((finding: string, i: number) => (
                                                        <div key={i} className={`text-sm p-3 rounded-md flex items-start gap-2 ${result.mrzAnalysis.isValid ? 'bg-emerald-100/50 text-emerald-900' : 'bg-red-100/50 text-red-900'}`}>
                                                            {result.mrzAnalysis.isValid ? <CheckCircle size={16} className="mt-0.5 shrink-0" /> : <XCircle size={16} className="mt-0.5 shrink-0" />}
                                                            {finding}
                                                        </div>
                                                    ))}
                                                </div>
                                                <div className="mt-4 pt-3 border-t border-slate-200/50">
                                                    <p className="text-xs text-slate-500 leading-relaxed">
                                                        <span className="font-semibold text-slate-700">Simple Explanation:</span><br />
                                                        Passports and ID cards have a "Machine Readable Zone" (MRZ) at the bottom. This zone contains special "check digits" calculated from your name, birthdate, and document number. If even one character is changed, the math won't add up.
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activeTab === 'metadata' && (
                                    <div className="space-y-4 animate-in fade-in duration-300">
                                        <h4 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2">
                                            <FileSearch size={20} className="text-indigo-600" />
                                            EXIF & File Metadata
                                        </h4>

                                        <ul className="space-y-3">
                                            {result.metadata.findings.map((finding: string, i: number) => (
                                                <li key={i} className={`flex items-start gap-3 p-3 rounded-lg border ${finding.includes('No') || finding.includes('Clean') || finding.includes('neutral')
                                                    ? 'bg-slate-50 border-slate-100'
                                                    : 'bg-amber-50 border-amber-100 text-amber-900'
                                                    }`}>
                                                    {finding.includes('No') || finding.includes('Clean') || finding.includes('neutral') ? (
                                                        <CheckCircle size={18} className="text-slate-400 mt-0.5 shrink-0" />
                                                    ) : (
                                                        <AlertTriangle size={18} className="text-amber-600 mt-0.5 shrink-0" />
                                                    )}
                                                    <span className="text-sm">{finding}</span>
                                                </li>
                                            ))}
                                            {result.metadata.findings.length === 0 && (
                                                <li className="text-slate-400 italic">No specific signs found.</li>
                                            )}
                                        </ul>

                                        {result.metadata.raw && Object.keys(result.metadata.raw).length > 0 && (
                                            <div className="mt-6 pt-6 border-t border-slate-100">
                                                <h5 className="text-sm font-semibold text-slate-700 mb-3">Raw EXIF Data</h5>
                                                <div className="bg-slate-900 text-slate-300 p-4 rounded-xl text-xs font-mono overflow-auto max-h-60">
                                                    <pre>{JSON.stringify(result.metadata.raw, null, 2)}</pre>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* Image Zoom Modal */}
            {
                isZoomed && previewUrl && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                        <button
                            onClick={() => setIsZoomed(false)}
                            className="absolute top-4 right-4 text-white hover:text-indigo-400 transition-colors bg-white/10 p-2 rounded-full"
                        >
                            <X size={32} />
                        </button>
                        <div className="relative w-full h-full flex items-center justify-center overflow-auto" onClick={() => setIsZoomed(false)}>
                            <img
                                src={previewUrl}
                                alt="Zoomed Preview"
                                className="max-w-none w-auto h-auto min-h-[50vh] max-h-screen object-contain shadow-2xl rounded-sm"
                                onClick={(e) => e.stopPropagation()}
                            />
                        </div>
                    </div>
                )
            }
        </div>
    );
}

export default App;
