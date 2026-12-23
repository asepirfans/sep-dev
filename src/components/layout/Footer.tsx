"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DotName } from "@/components/site/DotName";
import { contactChannels, type ContactProfile } from "@/lib/utils/site";

interface FooterProps {
  profile: ContactProfile & { name: string; location?: string | null; availability?: string | null };
}

export function Footer({ profile }: FooterProps) {
  // The contact page already lists everything in the upper part
  const showContact = usePathname() !== "/contact";

  return (
    <footer className="overflow-x-clip bg-ink text-white">
      <div className="wrap pt-20 pb-8 sm:pt-28">
        {showContact && (
          <div className="mb-20 grid gap-14 sm:mb-28 lg:grid-cols-[7fr_5fr] lg:gap-[6vw]">
            <div>
              <h2 className="max-w-[18ch] text-[clamp(2.25rem,4.6vw,5rem)]">
                {profile.availability || "Get in touch"}
              </h2>
              <a href={`mailto:${profile.email}`} className="btn btn-solid mt-8 sm:mt-10">
                {profile.email}
              </a>
            </div>
            <ul className="self-end border-b border-white/25">
              {contactChannels(profile).map((channel) => (
                <li key={channel.label} className="border-t border-white/25">
                  <Link
                    href={channel.href}
                    {...(channel.href.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                    className="footer-link flex items-center gap-4 py-4"
                  >
                    <span className="text-xl font-semibold">{channel.label}</span>
                    <span className="ml-auto text-right text-white/70">{channel.text}</span>
                    <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
                      <path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <DotName name={profile.name} />

        <div className="mt-8 flex flex-wrap justify-between gap-x-8 gap-y-2 text-sm">
          <p>
            © {new Date().getFullYear()} {profile.name}
          </p>
          {profile.location && <p>{profile.location}</p>}
          <button
            type="button"
            className="link cursor-pointer"
            onClick={() => {
              const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
              window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
            }}
          >
            Back to top
          </button>
        </div>
      </div>
    </footer>
  );
}
