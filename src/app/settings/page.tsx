"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getSavedPDFs,
  clearSavedPDFs,
  formatFileSize,
} from "@/lib/pdf-library";

export default function SettingsPage() {
  const [storage, setStorage] = useState("Calculating...");
  const [documentCount, setDocumentCount] = useState(0);

  async function loadStorage() {
    try {
      const documents = await getSavedPDFs();

      const total = documents.reduce(
        (sum, document) => sum + document.size,
        0
      );

      setDocumentCount(documents.length);
      setStorage(formatFileSize(total));
    } catch {
      setStorage("Unavailable");
    }
  }

  useEffect(() => {
    loadStorage();
  }, []);

  async function handleClearStorage() {
    const confirmed = window.confirm(
      "This will permanently delete all PDFs saved in My PDFs on this device. Continue?"
    );

    if (!confirmed) return;

    try {
      await clearSavedPDFs();
      await loadStorage();
      alert("Your saved PDF library has been cleared.");
    } catch {
      alert("Unable to clear your saved documents.");
    }
  }

  return (
    <main className="min-h-screen bg-[#090817] pb-28 text-white">
      <header className="sticky top-0 z-30 flex items-center gap-4 border-b border-white/10 bg-[#090817]/95 px-5 py-4 backdrop-blur-xl">
        <Link href="/" className="text-2xl text-violet-400">
          ‹
        </Link>

        <div>
          <h1 className="text-lg font-bold">Settings</h1>
          <p className="text-xs text-gray-400">
            Manage your PDFLunaro app
          </p>
        </div>
      </header>

      <section className="mx-auto max-w-2xl px-5 py-7">
        <div className="mb-6 rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-600/20 to-indigo-600/10 p-5">
          <h2 className="text-xl font-bold">PDFLunaro</h2>
          <p className="mt-2 text-sm text-gray-400">
            Your all-in-one PDF workspace.
          </p>
          <p className="mt-4 text-xs text-violet-300">
            Version 1.0
          </p>
        </div>

        <h2 className="mb-3 text-sm font-semibold text-gray-400">
          STORAGE
        </h2>

        <div className="mb-7 rounded-2xl border border-white/10 bg-white/[0.045] p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm">Saved documents</span>
            <span className="font-semibold">{documentCount}</span>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-sm">Storage used by My PDFs</span>
            <span className="font-semibold">{storage}</span>
          </div>

          <Link
            href="/my-pdfs"
            className="mt-5 block rounded-xl bg-violet-600 px-4 py-3 text-center text-sm font-semibold"
          >
            Open My PDFs
          </Link>

          <button
            onClick={handleClearStorage}
            className="mt-3 w-full rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            Clear saved documents
          </button>
        </div>

        <h2 className="mb-3 text-sm font-semibold text-gray-400">
          INFORMATION
        </h2>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.045]">
          <Link
            href="/about"
            className="flex items-center justify-between border-b border-white/10 p-4 text-sm"
          >
            About PDFLunaro <span className="text-gray-500">›</span>
          </Link>

          <Link
            href="/privacy"
            className="flex items-center justify-between border-b border-white/10 p-4 text-sm"
          >
            Privacy Policy <span className="text-gray-500">›</span>
          </Link>

          <Link
            href="/terms"
            className="flex items-center justify-between border-b border-white/10 p-4 text-sm"
          >
            Terms & Conditions <span className="text-gray-500">›</span>
          </Link>

          <a
            href="mailto:pdflunaro@gmail.com"
            className="flex items-center justify-between p-4 text-sm"
          >
            Contact Support <span className="text-gray-500">›</span>
          </a>
        </div>

        <p className="mt-8 text-center text-xs text-gray-600">
          © 2026 PDFLunaro. All rights reserved.
        </p>
      </section>

      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-[#100e20]/95 px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl">
        <div className="mx-auto grid max-w-lg grid-cols-3">
          <Link
            href="/"
            className="flex flex-col items-center gap-1 py-1 text-gray-500"
          >
            <span className="text-xl">⌂</span>
            <span className="text-xs">Home</span>
          </Link>

          <Link
            href="/my-pdfs"
            className="flex flex-col items-center gap-1 py-1 text-gray-500"
          >
            <span className="text-xl">▤</span>
            <span className="text-xs">My PDFs</span>
          </Link>

          <Link
            href="/settings"
            className="flex flex-col items-center gap-1 py-1 text-violet-400"
          >
            <span className="text-xl">⚙</span>
            <span className="text-xs">Settings</span>
          </Link>
        </div>
      </nav>
    </main>
  );
}