import Link from "next/link";
import { contactChannels, type ContactProfile } from "@/lib/utils/site";

/** Email address followed by the other channels. Colours are inherited. */
export function ContactLinks({ profile }: { profile: ContactProfile }) {
  return (
    <div>
      <a
        href={`mailto:${profile.email}`}
        className="link text-2xl font-bold tracking-[-0.025em] sm:text-3xl"
      >
        {profile.email}
      </a>
      <dl className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
        {contactChannels(profile).map((channel) => (
          <div key={channel.label}>
            <dt className="text-sm opacity-80">{channel.label}</dt>
            <dd className="mt-1">
              <Link
                href={channel.href}
                {...(channel.href.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                className="link"
              >
                {channel.text}
              </Link>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
