import Image from 'next/image';
import Link from 'next/link';
import React from 'react';
import { FaGithub, FaXTwitter, FaLinkedin } from 'react-icons/fa6';

export default function Footer() {
  return (
    <footer className="relative border-t border-white/10 pt-20 pb-10 overflow-hidden z-20">

      <div className="max-w-7xl mx-auto px-6 relative z-10">

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">

          <div className="col-span-1 md:col-span-2 lg:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.svg" alt="Deploify Logo" className="h-10 w-auto" />
            </div>
            <p className="text-gray-400 text-sm leading-relaxed mb-8 max-w-sm">
              The ultimate multi-tenant deployment engine. Ship faster with zero configuration, absolute isolation, and global scale straight from your Git repository.
            </p>
            <div className="flex gap-5">
              <Link href="https://github.com/ixismail" className="text-neutral-400 hover:text-white transition-all hover:scale-110">
                <FaGithub size={22} />
              </Link>
              <Link href="https://x.com/Ismail_x47" className="text-neutral-400 hover:text-white transition-all hover:scale-110">
                <FaXTwitter size={22} />
              </Link>
              <Link href="https://www.linkedin.com/in/ismail-x47" className="text-neutral-400 hover:text-white transition-all hover:scale-110">
                <FaLinkedin size={22} />
              </Link>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-6">Product</h4>
            <ul className="space-y-4 text-sm text-neutral-400">
              <li><Link href="/features" className="hover:text-white transition-colors">Features</Link></li>
              <li><Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-6">Resources</h4>
            <ul className="space-y-4 text-sm text-neutral-400">
              <li><Link href="/docs" className="hover:text-white transition-colors">Documentation</Link></li>
              <li><Link href="/blogs" className="hover:text-white transition-colors">Blog</Link></li>
              <li><Link href="/ai" className="hover:text-white transition-colors">AI</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-6">Company</h4>
            <ul className="space-y-4 text-sm text-neutral-400">
              <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <p className="text-neutral-400 text-sm text-center border-t border-white/10 pt-6">
          &copy; {new Date().getFullYear()} <Link href="https://deploify.cloud" target="_blank" className="text-white font-bold hover:underline">Deploify</Link>. All rights reserved.
        </p>

      </div>
    </footer>
  );
}
