"use client";

import Link from "next/link";
import { FaFacebook, FaInstagram, FaWhatsapp, FaGoogle, FaGithub, FaTelegram } from "react-icons/fa";

const socials = [
  { label: "Facebook", href: "https://www.facebook.com/brave.light.963", Icon: FaFacebook },
  { label: "Instagram", href: "https://www.instagram.com/top_thrille.r/", Icon: FaInstagram },
  { label: "WhatsApp", href: "https://wa.me/+254701912357", Icon: FaWhatsapp },
  { label: "Google", href: "#", Icon: FaGoogle },
  { label: "GitHub", href: "https://github.com/Bravin-lab", Icon: FaGithub },
  { label: "Telegram", href: "https://t.me/Bravi_n", Icon: FaTelegram },
];

const columns = [
  { title: "Our Services", items: ["Web Design", "SEO Marketing", "App Development", "Brand Design", "Consulting", "Cybersecurity"] },
  { title: "About Dev", items: ["My Expertise", "My Philosophy", "My Values", "Blog", "Community", "dev.bravin.news"] },
  { title: "Globally available", items: ["Nairobi, Kenya", "Los Angeles, USA", "London, UK", "Berlin, Germany", "Paris, France"] },
];

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-white/10 bg-[#0a0a0b] px-6 py-14 text-zinc-400">
      <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <h3 className="text-2xl font-bold tracking-tight text-white">
            <span className="text-red-600">BRA</span>VIN
          </h3>
          <p className="mt-3 max-w-xs text-sm">Empowering Innovation. Driving Transformation.</p>
          <p className="mt-5 text-sm">+254701912357</p>
          <p className="text-sm">
            <a href="mailto:techsavvy@bravin.store" className="underline-offset-4 transition hover:text-white hover:underline">
              techsavvy@bravin.store
            </a>
          </p>
          <div className="mt-5 flex gap-2">
            {socials.map(({ label, href, Icon }) => (
              <a key={label} href={href} aria-label={label} className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 transition hover:bg-white/10 hover:text-white">
                <Icon />
              </a>
            ))}
          </div>
          <Link href="/contact" className="mt-6 inline-flex h-11 items-center rounded-lg bg-red-600 px-6 text-sm font-semibold text-white transition hover:bg-red-500">
            Contact
          </Link>
        </div>

        {columns.map((column) => (
          <div key={column.title}>
            <h4 className="mb-4 text-sm font-semibold text-white">{column.title}</h4>
            <ul className="space-y-2 text-sm">
              {column.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mx-auto mt-12 max-w-6xl border-t border-white/10 pt-6 text-xs">
        Copyright &copy; 2026 Techlords. Created and maintained by <span className="font-semibold text-white">Bravin.</span>
      </div>
    </footer>
  );
}
