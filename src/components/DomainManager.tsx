"use client";

import { useState, useEffect } from "react";
import { getServiceDomains, addServiceDomain, verifyServiceDomain, deleteServiceDomain } from "@/actions/project.actions";
import { FiPlus, FiTrash2, FiCheckCircle, FiRefreshCw, FiAlertCircle } from "react-icons/fi";

interface Domain {
    id: string;
    domain: string;
    verificationStatus: string;
    verificationToken: string;
}

interface DomainManagerProps {
    serviceId: string;
    serviceName: string;
    defaultSubdomain: string;
}

export default function DomainManager({ serviceId, serviceName, defaultSubdomain }: DomainManagerProps) {
    const [domains, setDomains] = useState<Domain[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const [newDomain, setNewDomain] = useState("");
    const [error, setError] = useState("");
    const [verifyingId, setVerifyingId] = useState<string | null>(null);

    useEffect(() => {
        fetchDomains();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const fetchDomains = async () => {
        const res = await getServiceDomains(serviceId);
        if (res.success) {
            setDomains(res.domains);
        }
        setIsLoading(false);
    };

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newDomain) return;
        
        setError("");
        setIsAdding(true);
        const res = await addServiceDomain(serviceId, { domain: newDomain, isWwwRedirect: false });
        if (res.success) {
            setNewDomain("");
            await fetchDomains();
        } else {
            setError(res.error || "Failed to add domain");
        }
        setIsAdding(false);
    };

    const handleVerify = async (domainId: string) => {
        setVerifyingId(domainId);
        const res = await verifyServiceDomain(serviceId, domainId);
        if (res.success) {
            await fetchDomains();
        } else {
            setError(res.error || "Failed to verify domain");
        }
        setVerifyingId(null);
    };

    const handleDelete = async (domainId: string) => {
        if (!confirm("Remove this custom domain?")) return;
        const res = await deleteServiceDomain(serviceId, domainId);
        if (res.success) {
            await fetchDomains();
        }
    };

    return (
        <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-4">{serviceName}</h3>
            
            <div className="mb-6 p-4 bg-white/5 border border-white/10 rounded-lg flex items-center justify-between">
                <div>
                    <div className="text-sm text-white/50 mb-1">Default Subdomain</div>
                    <div className="font-mono text-sm text-white">{defaultSubdomain}.deploify.cloud</div>
                </div>
                <div className="flex items-center gap-2 text-green-400 text-sm">
                    <FiCheckCircle /> Active
                </div>
            </div>

            {error && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg flex items-center gap-2">
                    <FiAlertCircle /> {error}
                </div>
            )}

            <form onSubmit={handleAdd} className="flex gap-4 mb-8">
                <input
                    type="text"
                    value={newDomain}
                    onChange={(e) => setNewDomain(e.target.value)}
                    placeholder="Enter custom domain (e.g., app.yourdomain.com)"
                    className="flex-1 bg-[#111111] border border-white/10 rounded-lg px-4 py-2 text-sm outline-none focus:border-white/30"
                    disabled={isAdding}
                />
                <button
                    type="submit"
                    disabled={isAdding || !newDomain}
                    className="bg-white text-black px-6 py-2 rounded-lg text-sm font-medium hover:bg-white/90 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                    <FiPlus /> {isAdding ? "Adding..." : "Add Domain"}
                </button>
            </form>

            <div className="space-y-4">
                {isLoading ? (
                    <div className="text-sm text-white/40">Loading domains...</div>
                ) : domains.length === 0 ? (
                    <div className="text-sm text-white/40">No custom domains added yet.</div>
                ) : (
                    domains.map(domain => (
                        <div key={domain.id} className="border border-white/10 rounded-lg p-5 bg-[#111111]">
                            <div className="flex items-center justify-between mb-4">
                                <div className="text-lg font-bold">{domain.domain}</div>
                                <div className="flex items-center gap-4">
                                    {domain.verificationStatus === 'verified' ? (
                                        <span className="flex items-center gap-1.5 text-sm text-green-400">
                                            <FiCheckCircle /> Verified
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-1.5 text-sm text-yellow-500">
                                            <FiAlertCircle /> Pending Verification
                                        </span>
                                    )}
                                    <button 
                                        onClick={() => handleDelete(domain.id)}
                                        className="text-white/40 hover:text-red-500 transition-colors p-2"
                                    >
                                        <FiTrash2 />
                                    </button>
                                </div>
                            </div>

                            {domain.verificationStatus !== 'verified' && (
                                <div className="bg-[#000000] rounded-lg p-4 border border-white/5">
                                    <h4 className="text-sm font-semibold mb-2">DNS Configuration Required</h4>
                                    <p className="text-sm text-white/60 mb-4">
                                        Please add the following CNAME record to your DNS provider to point your domain to our servers.
                                    </p>
                                    <div className="flex items-center gap-4 text-sm font-mono bg-white/5 p-3 rounded border border-white/10 mb-4 overflow-x-auto">
                                        <div className="flex flex-col">
                                            <span className="text-white/40 text-xs mb-1">Type</span>
                                            <span>CNAME</span>
                                        </div>
                                        <div className="flex flex-col flex-1">
                                            <span className="text-white/40 text-xs mb-1">Name</span>
                                            <span>{domain.domain.split('.').length > 2 ? domain.domain.split('.')[0] : '@'}</span>
                                        </div>
                                        <div className="flex flex-col flex-2">
                                            <span className="text-white/40 text-xs mb-1">Value</span>
                                            <span>{defaultSubdomain}.deploify.cloud</span>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleVerify(domain.id)}
                                        disabled={verifyingId === domain.id}
                                        className="text-sm bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded transition-colors flex items-center gap-2"
                                    >
                                        <FiRefreshCw className={verifyingId === domain.id ? "animate-spin" : ""} />
                                        {verifyingId === domain.id ? "Verifying..." : "Verify & Deploy"}
                                    </button>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
