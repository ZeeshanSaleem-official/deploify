"use client";

import React, { useState } from "react";
import { 
    FiCreditCard, 
    FiExternalLink, 
    FiDatabase, 
    FiRepeat, 
    FiGlobe, 
    FiUsers, 
    FiUser, 
    FiBox, 
    FiEye, 
    FiShield, 
    FiCpu, 
    FiServer, 
    FiBriefcase, 
    FiDollarSign 
} from "react-icons/fi";
import { FaCheckCircle } from "react-icons/fa";

export default function BillingPage() {
    const [isAddCardModalOpen, setIsAddCardModalOpen] = useState(false);

    return (
        <div className="px-10">
            {/* Hobby Plan */}
            <div className="border border-white/20 rounded-xl bg-black overflow-hidden mb-8">
                <div className="p-6">
                    <div className="flex justify-between items-center mb-8">
                        <div className="flex items-center gap-3">
                            <h3 className="text-[20px] font-semibold text-white">Hobby Plan</h3>
                            <span className="bg-[#004d40] text-[#00e676] text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-[#00e676]/20">Active</span>
                        </div>
                        <div className="flex gap-2">
                            <button className="px-3 py-1.5 border border-white/20 text-white text-[13px] font-medium rounded-md hover:bg-white/5 transition-colors">Invoices</button>
                            <button className="px-3 py-1.5 border border-white/20 text-white text-[13px] font-medium rounded-md hover:bg-white/5 transition-colors">Usage</button>
                        </div>
                    </div>

                    <div className="flex flex-col items-center justify-center text-center mb-8">
                        <span className="bg-blue-600 text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full mb-3">Pro</span>
                        <h4 className="text-white text-[18px] font-semibold mb-2">Upgrade to Pro</h4>
                        <p className="text-white/70 text-[14px]">Your plan includes a fixed amount of free usage. Unlock on-demand usage, collaboration, and faster builds. Get started with $20 in credit.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4 max-w-4xl mx-auto mb-4">
                        {/* Left Column */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center border-b border-white/5 pb-2">
                                <div className="flex items-center gap-2 text-white/90 text-[14px]">
                                    <FiDatabase className="text-white/50" /> Flexible usage credit
                                </div>
                                <span className="text-blue-500 text-[13px] font-medium">$20 /month included</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-white/5 pb-2">
                                <div className="flex items-center gap-2 text-white/90 text-[14px]">
                                    <FiRepeat className="text-white/50" /> Fast Data Transfer
                                </div>
                                <span className="text-blue-500 text-[13px] font-medium">1 TB /month included</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-white/5 pb-2">
                                <div className="flex items-center gap-2 text-white/90 text-[14px]">
                                    <FiGlobe className="text-white/50" /> Edge Requests
                                </div>
                                <span className="text-blue-500 text-[13px] font-medium">10M /month included</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-white/5 pb-2">
                                <div className="flex items-center gap-2 text-white/90 text-[14px]">
                                    <FiUsers className="text-white/50" /> Team Collaboration
                                </div>
                                <FaCheckCircle className="text-blue-500" />
                            </div>
                            <div className="flex justify-between items-center border-b border-white/5 pb-2">
                                <div className="flex items-center gap-2 text-white/90 text-[14px]">
                                    <FiUser className="text-white/50" /> Free Viewer Seats
                                </div>
                                <FaCheckCircle className="text-blue-500" />
                            </div>
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2 text-white/90 text-[14px]">
                                    <FiBox className="text-white/50" /> Global CDN
                                </div>
                                <FaCheckCircle className="text-blue-500" />
                            </div>
                        </div>

                        {/* Right Column */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center border-b border-white/5 pb-2">
                                <div className="flex items-center gap-2 text-white/90 text-[14px]">
                                    <FiEye className="text-white/50" /> Observability tools
                                </div>
                                <FaCheckCircle className="text-blue-500" />
                            </div>
                            <div className="flex justify-between items-center border-b border-white/5 pb-2">
                                <div className="flex items-center gap-2 text-white/90 text-[14px]">
                                    <FiShield className="text-white/50" /> Advanced WAF Protection
                                </div>
                                <FaCheckCircle className="text-blue-500" />
                            </div>
                            <div className="flex justify-between items-center border-b border-white/5 pb-2">
                                <div className="flex items-center gap-2 text-white/90 text-[14px]">
                                    <FiCpu className="text-white/50" /> Enhanced build machines
                                </div>
                                <FaCheckCircle className="text-blue-500" />
                            </div>
                            <div className="flex justify-between items-center border-b border-white/5 pb-2">
                                <div className="flex items-center gap-2 text-white/90 text-[14px]">
                                    <FiServer className="text-white/50" /> On-demand concurrent builds
                                </div>
                                <FaCheckCircle className="text-blue-500" />
                            </div>
                            <div className="flex justify-between items-center border-b border-white/5 pb-2">
                                <div className="flex items-center gap-2 text-white/90 text-[14px]">
                                    <FiBriefcase className="text-white/50" /> Enterprise-grade paid add-ons
                                </div>
                                <FaCheckCircle className="text-blue-500" />
                            </div>
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2 text-white/90 text-[14px]">
                                    <FiDollarSign className="text-white/50" /> Spend Management
                                </div>
                                <FaCheckCircle className="text-blue-500" />
                            </div>
                        </div>
                    </div>
                </div>
                <div className="bg-[#0A0A0A] border-t border-white/20 px-6 py-4 flex items-center justify-between">
                    <a href="#" className="flex items-center gap-2 text-[13px] text-white/70 hover:text-white transition-colors">
                        Learn more about Pricing and Plans <FiExternalLink />
                    </a>
                    <button className="px-4 py-1.5 bg-white text-black text-[13px] font-medium rounded-md hover:bg-gray-200 transition-colors">
                        Upgrade
                    </button>
                </div>
            </div>

            {/* Payment Method */}
            <div className="border border-white/20 rounded-xl bg-black overflow-hidden mb-8">
                <div className="p-6">
                    <h3 className="text-[20px] font-semibold text-white mb-2">Payment Method</h3>
                    <p className="text-[14px] text-white/70 mb-6">
                        Payments for domains, add-ons, and other usage are made using the default card.
                    </p>

                    <div className="border border-white/10 rounded-lg p-12 flex flex-col items-center justify-center bg-[#111]">
                        <div className="w-12 h-12 bg-transparent border border-white/20 rounded-lg flex items-center justify-center mb-4">
                            <FiCreditCard className="text-white/70 text-xl" />
                        </div>
                        <p className="text-white/50 text-[14px]">No payment methods added</p>
                    </div>
                </div>
                <div className="bg-[#0A0A0A] border-t border-white/20 px-6 py-4 flex items-center justify-between">
                    <p className="text-[13px] text-white/70">At most, three credit cards can be added.</p>
                    <button 
                        onClick={() => setIsAddCardModalOpen(true)}
                        className="px-4 py-1.5 bg-white text-black text-[13px] font-medium rounded-md hover:bg-gray-200 transition-colors"
                    >
                        Add Card
                    </button>
                </div>
            </div>

            {/* Add Card Modal */}
            {isAddCardModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
                    {/* Add a click handler on the backdrop to close it, if desired. Here we just let the cancel button do it. */}
                    <div className="bg-[#0A0A0A] border border-white/20 rounded-xl w-full max-w-[480px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                        <div className="p-6 overflow-y-auto custom-scrollbar">
                            <h3 className="text-xl font-bold text-white mb-4">Add a Card</h3>
                            <p className="text-[14px] text-white/70 mb-6 leading-relaxed">
                                Add your credit card details below for team <span className="font-semibold text-white">Your Name&apos;s projects</span>. Please ensure your CVC and postal codes match what is on file for your card.
                            </p>

                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <button className="flex flex-col items-start p-4 border border-blue-500 bg-transparent rounded-lg">
                                    <FiCreditCard className="text-blue-500 mb-2" size={20} />
                                    <span className="text-white font-medium text-[14px]">Card</span>
                                </button>
                                <button className="flex flex-col items-start p-4 border border-white/10 hover:border-white/20 bg-transparent rounded-lg transition-colors">
                                    <div className="flex items-center gap-1 mb-2 opacity-80 h-5">
                                        <span className="font-bold text-white">G</span><span className="font-medium text-white">Pay</span>
                                    </div>
                                    <span className="text-white/70 font-medium text-[14px]">Google Pay</span>
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-[13px] font-medium text-white/70 mb-1.5">Card Number</label>
                                    <div className="relative">
                                        <input type="text" placeholder="1234 1234 1234 1234" className="w-full bg-transparent border border-white/20 rounded-md px-3 py-2 text-white text-[14px] placeholder-white/30 focus:outline-none focus:border-white/40" />
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1">
                                            <div className="w-8 h-5 bg-[#ff5f00] rounded flex items-center justify-center">
                                                <div className="w-3 h-3 bg-white rounded-full mix-blend-screen opacity-80"></div>
                                                <div className="w-3 h-3 bg-white rounded-full mix-blend-screen opacity-80 -ml-1.5"></div>
                                            </div>
                                            <div className="w-8 h-5 bg-blue-900 rounded flex items-center justify-center text-[8px] font-bold text-white italic">
                                                VISA
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[13px] font-medium text-white/70 mb-1.5">Expiry Date</label>
                                        <input type="text" placeholder="MM / YY" className="w-full bg-transparent border border-white/20 rounded-md px-3 py-2 text-white text-[14px] placeholder-white/30 focus:outline-none focus:border-white/40" />
                                    </div>
                                    <div>
                                        <label className="block text-[13px] font-medium text-white/70 mb-1.5">Security Code</label>
                                        <div className="relative">
                                            <input type="text" placeholder="CVC" className="w-full bg-transparent border border-white/20 rounded-md px-3 py-2 text-white text-[14px] placeholder-white/30 focus:outline-none focus:border-white/40" />
                                            <FiCreditCard className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40" />
                                        </div>
                                    </div>
                                </div>

                                <p className="text-[13px] text-white/50 leading-relaxed pt-2 pb-2">
                                    By providing your card information, you allow Vercel Inc. to charge your card for future payments in accordance with their terms.
                                </p>

                                <div>
                                    <label className="block text-[13px] font-medium text-white/70 mb-1.5">Full Name</label>
                                    <input type="text" className="w-full bg-transparent border border-white/20 rounded-md px-3 py-2 text-white text-[14px] focus:outline-none focus:border-white/40" />
                                </div>

                                <div>
                                    <label className="block text-[13px] font-medium text-white/70 mb-1.5">Country Or Region</label>
                                    <select className="w-full bg-black border border-white/20 rounded-md px-3 py-2 text-white text-[14px] focus:outline-none focus:border-white/40 appearance-none">
                                        <option>Pakistan</option>
                                        <option>United States</option>
                                        <option>United Kingdom</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-[13px] font-medium text-white/70 mb-1.5">Address Line 1</label>
                                    <input type="text" className="w-full bg-transparent border border-white/20 rounded-md px-3 py-2 text-white text-[14px] focus:outline-none focus:border-white/40" />
                                </div>

                                <label className="flex items-center gap-2 mt-4 cursor-pointer">
                                    <input type="checkbox" defaultChecked className="rounded border-white/20 bg-transparent text-white focus:ring-0 w-4 h-4" />
                                    <span className="text-[13px] text-white/90">Use the billing address as my team&apos;s primary address</span>
                                </label>
                            </div>
                        </div>

                        <div className="p-4 border-t border-white/10 flex justify-between bg-[#0A0A0A] shrink-0">
                            <button 
                                onClick={() => setIsAddCardModalOpen(false)} 
                                className="px-4 py-2 border border-white/20 text-white text-[13px] font-medium rounded-md hover:bg-white/5 transition-colors"
                            >
                                Cancel
                            </button>
                            <button className="px-4 py-2 bg-white text-black text-[13px] font-medium rounded-md hover:bg-gray-200 transition-colors">
                                Continue
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
