import Link from "next/link";

export default function NotFound() {
  return (
    <main className="site flex min-h-screen flex-1 flex-col justify-center bg-ink text-white">
      <div className="wrap">
        <h1 className="text-5xl sm:text-8xl">Page not found</h1>
        <p className="mt-4 text-lg">The link may be old, or the address mistyped.</p>
        <Link href="/" className="btn btn-solid mt-8">
          Back to home
        </Link>
      </div>
    </main>
  );
}
