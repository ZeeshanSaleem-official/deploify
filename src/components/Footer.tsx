import Image from 'next/image';
import Link from 'next/link';
import React from 'react';
import { FaGithub, FaTwitter, FaDiscord } from 'react-icons/fa';

export default function Footer() {
  return (
    <footer className="relative border-t border-white/10 pt-20 pb-10 overflow-hidden z-20">

      <div className="max-w-7xl mx-auto px-6 relative z-10">

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">

          <div className="col-span-1 md:col-span-2 lg:col-span-2">

            <Image
              src="/logo.svg"
              alt="Logo"
              width={150}
              height={100}
            />

            <p className="text-gray-400 text-sm leading-relaxed mt-4 mb-8 max-w-sm">
              The ultimate multi-tenant deployment engine. Ship faster with zero configuration, absolute isolation, and global scale straight from your Git repository.
            </p>
            <div className="flex gap-5">
              <Link href="#" className="text-gray-500 hover:text-white transition-all hover:scale-110">
                <FaGithub size={22} />
              </Link>
              <Link href="#" className="text-gray-500 hover:text-[#1DA1F2] transition-all hover:scale-110">
                <FaTwitter size={22} />
              </Link>
              <Link href="#" className="text-gray-500 hover:text-[#5865F2] transition-all hover:scale-110">
                <FaDiscord size={22} />
              </Link>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-6">Product</h4>
            <ul className="space-y-4 text-sm text-gray-400">
              <li><Link href="/features" className="hover:text-blue-400 transition-colors">Features</Link></li>
              <li><Link href="/pricing" className="hover:text-blue-400 transition-colors">Pricing</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-6">Resources</h4>
            <ul className="space-y-4 text-sm text-gray-400">
              <li><Link href="/docs" className="hover:text-blue-400 transition-colors">Documentation</Link></li>
              <li><Link href="/blogs" className="hover:text-blue-400 transition-colors">Blog</Link></li>
              <li><Link href="/ai" className="hover:text-blue-400 transition-colors">AI</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-6">Company</h4>
            <ul className="space-y-4 text-sm text-gray-400">
              <li><Link href="/about" className="hover:text-blue-400 transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-blue-400 transition-colors">Contact Us</Link></li>
              <li><Link href="/privacy" className="hover:text-blue-400 transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-blue-400 transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <p className="text-gray-400 text-sm text-center border-t border-white/10 pt-6">
          &copy; {new Date().getFullYear()} <Link href="/" className="text-white font-bold hover:underline">Deploify</Link>. All rights reserved.
        </p>

      </div>
    </footer>
  );
}
