"use client";

import React from "react";
import { FiFileText } from "react-icons/fi";

export default function InvoicesPage() {
    return (
        <div className="px-10">
            <div className="border border-white/20 rounded-xl bg-black overflow-hidden mb-8">
                <div className="p-6 border-b border-white/10">
                    <h3 className="text-[20px] font-semibold text-white mb-2">Invoices</h3>
                    <p className="text-[14px] text-white/70 max-w-2xl">
                        View and download your past billing invoices.
                    </p>
                </div>
                
                <div className="p-16 flex flex-col items-center justify-center text-center">
                    <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-full flex items-center justify-center mb-4">
                        <FiFileText className="text-white/40 text-2xl" />
                    </div>
                    <h4 className="text-white text-[16px] font-medium mb-2">No Invoices Yet</h4>
                    <p className="text-white/50 text-[14px] max-w-sm">
                        You currently have no invoices. Any future billing statements will securely appear right here for you to download.
                    </p>
                </div>
            </div>
        </div>
    );
}
