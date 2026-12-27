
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
  { name: "Merge PDF", description: "Combine multiple PDF files into one", icon: "📑", available: true },
  { name: "Split PDF", description: "Separate pages from a PDF", icon: "✂️", available: true },
  { name: "Compress PDF", description: "Reduce PDF file size", icon: "📦", available: true },
  { name: "Increase PDF Size", description: "Increase your PDF file to an exact target size.", icon: "📈", available: true },
  { name: "PDF to JPG", description: "Convert PDF pages into images", icon: "🖼️", available: true },
  { name: "JPG to PDF", description: "Convert images into PDF files", icon: "📷", available: true },
  { name: "Rotate PDF", description: "Rotate PDF pages easily", icon: "🔄", available: true },
  { name: "Word to PDF", description: "Convert Word documents into PDF files", icon: "📄", available: true },
  { name: "PDF to Word", description: "Convert PDF files into editable Word documents", icon: "📝", available: true },
];

const toolLinks: Record<string, string> = {
  "Merge PDF": "/merge",
  "Split PDF": "/split",
  "Compress PDF": "/compress",
  "Increase PDF Size": "/increase",
  "PDF to JPG": "/pdf-to-jpg",
  "JPG to PDF": "/jpg-to-pdf",
  "Rotate PDF": "/rotate",
  "Word to PDF": "/word-to-pdf",
  "PDF to Word": "/pdf-to-word",
};

export default function Home() {
  const [search, setSearch] = useState("");
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installMessage, setInstallMessage] = useState("");
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      const installEvent = event as BeforeInstallPromptEvent;

      installEvent.preventDefault();
      setInstallPrompt(installEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
      setInstallMessage("PDFLunaro has been installed successfully!");
    };

    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
    }

    window.addEventListener(
      "beforeinstallprompt",
      handleBeforeInstallPrompt
    );

    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    setInstallMessage("");

    if (isInstalled) {
      setInstallMessage("PDFLunaro is already installed!");
      return;
    }

    if (installPrompt) {
      await installPrompt.prompt();

      const choice = await installPrompt.userChoice;

      if (choice.outcome === "accepted") {
        setInstallMessage("Installation started!");
      } else {
        setInstallMessage("Installation was cancelled.");
      }

      setInstallPrompt(null);
      return;
    }

    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);

    if (isIOS) {
      setInstallMessage(
        'To install PDFLunaro, tap the Share button in Safari, then choose "Add to Home Screen".'
      );
    } else {
      setInstallMessage(
        'To install PDFLunaro, open your browser menu and select "Install app" or "Add to Home screen". If unavailable, try again after the website finishes loading.'
      );
    }
  };

  const filteredTools = tools.filter((tool) =>
    tool.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-[#090817] text-white">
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

        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-gray-400 lg:inline">
            Your all-in-one PDF workspace
          </span>

          <button
            onClick={handleInstall}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-900/20 transition hover:bg-violet-500"
          >
            <span>⬇</span>
            {isInstalled ? "Installed" : "Install App"}
          </button>
        </div>
      </nav>

      {installMessage && (
        <div
          role="status"
          className="mx-auto mt-4 max-w-3xl rounded-xl border border-violet-400/30 bg-violet-500/10 px-5 py-3 text-center text-sm text-violet-200"
        >
          {installMessage}
        </div>
      )}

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
                href={toolLinks[tool.name] || "#"}
                className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-violet-600 px-4 py-3 font-medium transition hover:bg-violet-500"
              >
                Open tool →
              </Link>
            </div>
          ))}
        </div>

        {filteredTools.length === 0 && (
          <p className="py-12 text-center text-gray-400">
            No tools found. Try another search.
          </p>
        )}
      </section>

      <section className="border-t border-white/10 px-6 py-16 text-center">
        <h2 className="text-3xl font-bold">
          Meet your document assistant
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-gray-400">
          AI-powered document assistance is part of the PDFLunaro vision.
          More features are coming soon.
        </p>
      </section>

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
    </main>
  );
}
