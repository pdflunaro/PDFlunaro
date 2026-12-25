
"use client";

import { useState } from "react";
import Link from "next/link";

const tools = [
  {
    name: "Merge PDF",
    description: "Combine multiple PDF files into one",
    icon: "📑",
    available: true,
  },
  {
    name: "Split PDF",
    description: "Separate pages from a PDF",
    icon: "✂️",
    available: true,
  },
  {
    name: "Compress PDF",
    description: "Reduce PDF file size",
    icon: "📦",
    available: true,
  },
  {
    name: "Increase PDF Size",
    description: "Increase your PDF file to an exact target size.",
    icon: "📈",
    available: true,
  },
  {
    name: "PDF to JPG",
    description: "Convert PDF pages into images",
    icon: "🖼️",
    available: true,
  },
  {
    name: "JPG to PDF",
    description: "Convert images into PDF files",
    icon: "📷",
    available: true,
  },
  {
    name: "Rotate PDF",
    description: "Rotate PDF pages easily",
    icon: "🔄",
    available: true,
  },
];

export default function Home() {
  const [search, setSearch] = useState("");

  const filteredTools = tools.filter((tool) =>
    tool.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-[#090817] text-white">
      <nav className="flex items-center justify-between border-b border-white/10 px-6 py-5 md:px-12">
        <Link href="/" className="text-2xl font-bold tracking-tight">
          PDF<span className="text-violet-400">Lunaro</span>
        </Link>

        <span className="text-sm text-gray-400">
          Your all-in-one PDF workspace
        </span>
      </nav>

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

              {tool.available ? (
                <Link
                  href={
                    tool.name === "Merge PDF"
                      ? "/merge"
                      : tool.name === "Split PDF"
                      ? "/split"
                      : tool.name === "Compress PDF"
                      ? "/compress"
                      : tool.name === "Increase PDF Size"
                      ? "/increase"
                      : tool.name === "PDF to JPG"
                      ? "/pdf-to-jpg"
                      : tool.name === "JPG to PDF"
                      ? "/jpg-to-pdf"
                      : tool.name === "Rotate PDF"
                      ? "/rotate"
                      : "#"
                  }
                  className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-violet-600 px-4 py-3 font-medium transition hover:bg-violet-500"
                >
                  Open tool →
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="mt-5 w-full cursor-not-allowed rounded-xl border border-white/10 px-4 py-3 text-gray-500"
                >
                  Coming soon
                </button>
              )}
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
        <div className="flex flex-wrap items-center justify-center gap-6 mb-4">
          <Link
            href="/privacy"
            className="transition hover:text-violet-400"
          >
            Privacy Policy
          </Link>

          <Link
            href="/terms"
            className="transition hover:text-violet-400"
          >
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
