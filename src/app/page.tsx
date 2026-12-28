
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
};

const tools = [
  { name: "Merge PDF", description: "Combine multiple PDF files", icon: "📑", path: "/merge" },
  { name: "Split PDF", description: "Separate pages from a PDF", icon: "✂️", path: "/split" },
  { name: "Compress PDF", description: "Reduce PDF file size", icon: "📦", path: "/compress" },
  { name: "Increase PDF Size", description: "Increase PDF file size", icon: "📈", path: "/increase" },
  { name: "PDF to JPG", description: "Convert PDF pages into images", icon: "🖼️", path: "/pdf-to-jpg" },
  { name: "JPG to PDF", description: "Convert images into PDF", icon: "📷", path: "/jpg-to-pdf" },
  { name: "Rotate PDF", description: "Rotate PDF pages", icon: "🔄", path: "/rotate" },
  { name: "Word to PDF", description: "Convert Word documents", icon: "📄", path: "/word-to-pdf" },
  { name: "PDF to Word", description: "Convert PDF into editable Word documents", icon: "📝", path: "/pdf-to-word" },
  { name: "PDF Reader", description: "Open, read and search PDF documents", icon: "📖", path: "/pdf-reader" },
  { name: "Word Reader", description: "Open and read Word documents", icon: "📃", path: "/word-reader" },
];

export default function Home() {
  const [search, setSearch] = useState("");
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installMessage, setInstallMessage] = useState("");
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & {
        standalone?: boolean;
      }).standalone === true;

    setIsStandalone(standalone);

    const handleBeforeInstallPrompt = (event: Event) => {
      const installEvent = event as BeforeInstallPromptEvent;
      installEvent.preventDefault();
      setInstallPrompt(installEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstall = async () => {
    setInstallMessage("");

    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;

      setInstallMessage(
        choice.outcome === "accepted"
          ? "Installation started!"
          : "Installation was cancelled."
      );

      setInstallPrompt(null);
      return;
    }

    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);

    setInstallMessage(
      isIOS
        ? 'Open Safari Share and choose "Add to Home Screen".'
        : 'Open your browser menu and select "Install app" or "Add to Home screen".'
    );
  };

  const filteredTools = tools.filter((tool) =>
    `${tool.name} ${tool.description}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-[#090817] text-white">

      {/* MOBILE DASHBOARD */}
      <div className="min-h-screen pb-28 md:hidden">

        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#090817]/95 px-5 py-4 backdrop-blur-xl">
          <Link href="/" className="flex items-center">
            <Image
              src="/pdflunaro-logo.svg"
              alt="PDFLunaro"
              width={180}
              height={45}
              priority
              className="h-auto w-[155px]"
            />
          </Link>

          {!isStandalone && (
            <button
              onClick={handleInstall}
              className="rounded-xl bg-violet-600 px-3 py-2 text-xs font-semibold"
            >
              ↓ Install
            </button>
          )}
        </header>

        {installMessage && (
          <div className="mx-4 mt-3 rounded-xl border border-violet-400/30 bg-violet-500/10 p-3 text-sm text-violet-200">
            {installMessage}
          </div>
        )}

        {/* HERO */}
        <section className="px-5 pb-5 pt-7">
          <p className="text-sm font-medium tracking-wider text-violet-300">
            YOUR PDF WORKSPACE
          </p>

          <h1 className="mt-2 text-3xl font-bold leading-tight">
            Everything you need,
            <br />
            <span className="text-violet-400">in one place.</span>
          </h1>

          <div className="mt-6">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search PDF tools..."
              className="w-full rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-4 text-sm outline-none placeholder:text-gray-500 focus:border-violet-400"
            />
          </div>
        </section>

        {/* QUICK ACTIONS */}
        <section className="px-5 pb-7">
          <h2 className="mb-4 text-lg font-semibold">Quick actions</h2>

          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/scan"
              className="rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-600/25 to-purple-900/20 p-5 text-left transition active:scale-95"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/20 text-3xl">
                📸
              </div>
              <h3 className="font-semibold">Scan PDF</h3>
              <p className="mt-1 text-xs text-gray-400">Scan documents</p>
            </Link>

            <Link
              href="/create"
              className="rounded-2xl border border-blue-400/20 bg-gradient-to-br from-blue-600/20 to-indigo-900/20 p-5 text-left transition active:scale-95"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/20 text-3xl">
                📄
              </div>
              <h3 className="font-semibold">Create PDF</h3>
              <p className="mt-1 text-xs text-gray-400">Make a new PDF</p>
            </Link>
          </div>
        </section>

        {/* ALL TOOLS */}
        <section className="px-5 pb-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">All Tools</h2>
            <span className="text-xs text-gray-500">
              {filteredTools.length} tools
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {filteredTools.map((tool) => (
              <Link
                key={tool.name}
                href={tool.path}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.045] px-3 py-3 transition active:scale-[0.98] hover:border-violet-400/50 hover:bg-violet-500/[0.08]"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-xl">
                  {tool.icon}
                </div>
                <span className="flex-1 text-sm font-semibold">{tool.name}</span>
                <span className="text-lg text-violet-400">›</span>
              </Link>
            ))}
          </div>

          {filteredTools.length === 0 && (
            <p className="py-12 text-center text-sm text-gray-400">
              No tools found. Try another search.
            </p>
          )}
        </section>

        {/* DOCUMENT STORAGE */}
        <section className="mx-5 mb-8 rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-600/20 to-indigo-600/10 p-5">
          <div className="text-2xl">✨</div>
          <h2 className="mt-3 text-lg font-semibold">
            Your documents, all in one place
          </h2>
          <p className="mt-2 text-sm leading-6 text-gray-400">
            Save and manage your scanned and created PDFs directly inside PDFLunaro.
            Access your document library anytime on this device.
          </p>
          <Link
            href="/my-pdfs"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold transition hover:bg-violet-500"
          >
            Open My PDFs <span>→</span>
          </Link>
        </section>

        {/* MOBILE BOTTOM NAVIGATION */}
        <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-[#100e20]/95 px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl">
          <div className="mx-auto grid max-w-lg grid-cols-3">
            <Link
              href="/"
              className="flex flex-col items-center gap-1 py-1 text-violet-400"
            >
              <span className="text-xl">⌂</span>
              <span className="text-xs">Home</span>
            </Link>

            <Link
              href="/my-pdfs"
              className="flex flex-col items-center gap-1 py-1 text-gray-400 transition hover:text-violet-400"
            >
              <span className="text-xl">▤</span>
              <span className="text-xs">My PDFs</span>
            </Link>

            <Link
              href="/settings"
              className="flex flex-col items-center gap-1 py-1 text-gray-400 transition hover:text-violet-400"
            >
              <span className="text-xl">⚙</span>
              <span className="text-xs">Settings</span>
            </Link>
          </div>
        </nav>
      </div>

      {/* DESKTOP WEBSITE */}
      <div className="hidden md:block">

        {/* DESKTOP HEADER */}
        <nav className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-4 md:px-12">
          <Link href="/" className="inline-flex items-center">
            <Image
              src="/pdflunaro-logo.svg"
              alt="PDFLunaro"
              width={260}
              height={60}
              priority
              className="h-auto w-[190px] md:w-[240px]"
            />
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <span className="hidden text-sm text-gray-400 lg:inline">
              Your all-in-one PDF workspace
            </span>

            <Link
              href="/my-pdfs"
              className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold transition hover:border-violet-400 hover:text-violet-300"
            >
              My PDFs
            </Link>

            <Link
              href="/settings"
              className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold transition hover:border-violet-400 hover:text-violet-300"
            >
              Settings
            </Link>

            {!isStandalone && (
              <button
                onClick={handleInstall}
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-900/20 transition hover:bg-violet-500"
              >
                <span>⬇</span> Install App
              </button>
            )}
          </div>
        </nav>

        {!isStandalone && installMessage && (
          <div className="mx-auto mt-4 max-w-3xl rounded-xl border border-violet-400/30 bg-violet-500/10 px-5 py-3 text-center text-sm text-violet-200">
            {installMessage}
          </div>
        )}

        {/* DESKTOP HERO */}
        <section className="px-6 pb-16 pt-20 text-center md:pt-28">
          <div className="mb-5 inline-block rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-2 text-sm text-violet-300">
            ✨ Simple. Smart. Powerful.
          </div>

          <h1 className="mx-auto max-w-4xl text-4xl font-bold leading-tight md:text-6xl">
            Everything PDF.
            <br />
            <span className="text-violet-400">Made effortless.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-gray-400 md:text-lg">
            All the PDF tools you need in one place. Manage your documents
            quickly with PDFLunaro.
          </p>

          <div className="mx-auto mt-9 max-w-xl">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search PDF tools..."
              className="w-full rounded-xl border border-white/10 bg-white/5 px-5 py-4 text-white outline-none transition placeholder:text-gray-500 focus:border-violet-400"
            />
          </div>
        </section>

        {/* DESKTOP TOOLS */}
        <section className="mx-auto max-w-6xl px-6 pb-24">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Explore PDF tools</h2>
            <span className="text-sm text-gray-500">
              {filteredTools.length} tools
            </span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTools.map((tool) => (
              <div
                key={tool.name}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition hover:-translate-y-1 hover:border-violet-400/50 hover:bg-violet-500/[0.07]"
              >
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-violet-500/15 text-3xl">
                  {tool.icon}
                </div>
                <h3 className="text-xl font-semibold">{tool.name}</h3>
                <p className="mt-2 min-h-12 text-sm leading-6 text-gray-400">
                  {tool.description}
                </p>
                <Link
                  href={tool.path}
                  className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-violet-600 px-4 py-3 font-medium transition hover:bg-violet-500"
                >
                  Open tool →
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* DOCUMENT ASSISTANT */}
        <section className="border-t border-white/10 px-6 py-16 text-center">
          <h2 className="text-3xl font-bold">
            Meet your document assistant
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-gray-400">
            AI-powered document assistance is part of the PDFLunaro vision.
            More features are coming soon.
          </p>
        </section>

        {/* FOOTER */}
        <footer className="border-t border-white/10 px-6 py-7 text-center text-sm text-gray-500">
          <div className="mb-4 flex flex-wrap items-center justify-center gap-6">
            <Link href="/about" className="transition hover:text-violet-400">
              About Us
            </Link>
            <Link href="/privacy" className="transition hover:text-violet-400">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition hover:text-violet-400">
              Terms & Conditions
            </Link>
            <a
              href="mailto:pdflunaro@gmail.com"
              className="transition hover:text-violet-400"
            >
              Contact Us
            </a>
          </div>
          © 2026 PDFLunaro. All rights reserved.
        </footer>
      </div>
    </main>
  );
}
