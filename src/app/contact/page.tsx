"use client";

import SupportFeedback from "@/components/SupportFeedback";
import { FaHome, FaPhone, FaEnvelope } from "react-icons/fa";
import { container, panel } from "@/components/ui";

const info = [
  { Icon: FaHome, label: "Address", value: "anonymous" },
  { Icon: FaPhone, label: "Phone", value: "+254701912357" },
  { Icon: FaEnvelope, label: "Email", value: "bravinlite@gmail.com" },
];

export default function ContactPage() {
  return (
    <main className={`${container} min-h-screen py-12`}>
      <div className="grid gap-10 lg:grid-cols-2">
        <section>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Contact Us</h1>
          <p className="mt-4 max-w-md leading-relaxed text-zinc-400">
            If you have any questions, suggestions, need a developer, or want to get in touch, please use the form provided.
          </p>
          <ul className="mt-8 space-y-4">
            {info.map(({ Icon, label, value }) => (
              <li key={label} className="flex items-center gap-4 rounded-xl border border-white/10 bg-zinc-900/60 p-4">
                <Icon className="h-6 w-6 shrink-0 text-red-500" aria-hidden="true" />
                <div>
                  <p className="text-sm text-zinc-400">{label}</p>
                  <p className="font-medium">{value}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <div className={panel}>
          <SupportFeedback />
        </div>
      </div>
    </main>
  );
}
