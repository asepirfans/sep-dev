import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { getSiteProfile } from "@/lib/queries/projects";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const profile = await getSiteProfile();

  return (
    <div className="site flex min-h-screen flex-col overflow-x-clip">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <Header name={profile.name} role={profile.title} resumeUrl={profile.resumeUrl} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer profile={profile} />
    </div>
  );
}
