"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  SavedPDF,
  getSavedPDFs,
  deleteSavedPDF,
  renameSavedPDF,
  formatFileSize,
} from "@/lib/pdf-library";

export default function MyPDFsPage() {
  const [documents, setDocuments] = useState<SavedPDF[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [previewURL, setPreviewURL] = useState("");
  const [previewName, setPreviewName] = useState("");

  async function loadDocuments() {
    try {
      setError("");
      const saved = await getSavedPDFs();
      setDocuments(saved);
    } catch {
      setError("Unable to load your saved documents.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDocuments();
  }, []);

  useEffect(() => {
    return () => {
      if (previewURL) URL.revokeObjectURL(previewURL);
    };
  }, [previewURL]);

  function closePreview() {
    setPreviewURL("");
    setPreviewName("");
  }

  function openPreview(document: SavedPDF) {
    if (previewURL) URL.revokeObjectURL(previewURL);

    setPreviewURL(URL.createObjectURL(document.file));
    setPreviewName(document.name);
  }

  function downloadPDF(document: SavedPDF) {
    const url = URL.createObjectURL(document.file);
    const link = window.document.createElement("a");

    link.href = url;
    link.download = document.name;
    link.click();

    URL.revokeObjectURL(url);
  }

  async function handleDelete(document: SavedPDF) {
    if (!window.confirm(`Delete "${document.name}"?`)) return;

    try {
      await deleteSavedPDF(document.id);
      await loadDocuments();
    } catch {
      setError("Unable to delete this document.");
    }
  }

  async function handleRename(document: SavedPDF) {
    const newName = window.prompt(
      "Enter the new document name:",
      document.name.replace(/\.pdf$/i, "")
    );

    if (!newName?.trim()) return;

    try {
      await renameSavedPDF(document.id, newName.trim());
      await loadDocuments();
    } catch {
      setError("Unable to rename this document.");
    }
  }

  return (
    <main className="min-h-screen bg-[#090817] pb-28 text-white">
      <header className="sticky top-0 z-30 flex items-center gap-4 border-b border-white/10 bg-[#090817]/95 px-5 py-4 backdrop-blur-xl">
        <Link href="/" className="text-2xl text-violet-400">
          ‹
        </Link>

        <div>
          <h1 className="text-lg font-bold">My PDFs</h1>
          <p className="text-xs text-gray-400">
            Your saved documents
          </p>
        </div>

        <span className="ml-auto rounded-lg bg-violet-500/15 px-3 py-1 text-xs text-violet-300">
          {documents.length} files
        </span>
      </header>

      <section className="mx-auto max-w-2xl px-5 py-7">
        <div className="mb-6 rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-600/20 to-indigo-600/10 p-5">
          <div className="text-3xl">📁</div>
          <h2 className="mt-3 text-xl font-bold">
            Your document library
          </h2>
          <p className="mt-2 text-sm leading-6 text-gray-400">
            Keep your PDFs together in one place on this device.
          </p>
        </div>

        {error && (
          <p className="mb-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </p>
        )}

        {loading ? (
          <p className="py-12 text-center text-gray-400">
            Loading your documents...
          </p>
        ) : documents.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-12 text-center">
            <div className="text-5xl">📄</div>
            <h2 className="mt-4 text-lg font-semibold">
              No saved PDFs yet
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              PDFs saved from Scan PDF and Create PDF will appear here.
            </p>

            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/scan"
                className="rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold"
              >
                Scan PDF
              </Link>

              <Link
                href="/create"
                className="rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold"
              >
                Create PDF
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {documents.map((document) => (
              <div
                key={document.id}
                className="rounded-2xl border border-white/10 bg-white/[0.045] p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-2xl">
                    📄
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="break-words font-semibold">
                      {document.name}
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      {formatFileSize(document.size)} ·{" "}
                      {new Date(document.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-4 gap-2">
                  <button
                    onClick={() => openPreview(document)}
                    className="rounded-lg bg-violet-600 px-2 py-2 text-xs font-semibold"
                  >
                    Open
                  </button>

                  <button
                    onClick={() => downloadPDF(document)}
                    className="rounded-lg bg-white/10 px-2 py-2 text-xs"
                  >
                    Download
                  </button>

                  <button
                    onClick={() => handleRename(document)}
                    className="rounded-lg bg-white/10 px-2 py-2 text-xs"
                  >
                    Rename
                  </button>

                  <button
                    onClick={() => handleDelete(document)}
                    className="rounded-lg bg-red-500/10 px-2 py-2 text-xs text-red-300"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {previewURL && (
        <div className="fixed inset-0 z-50 flex flex-col bg-[#090817]">
          <header className="flex items-center gap-3 border-b border-white/10 px-4 py-4">
            <button
              onClick={closePreview}
              className="text-2xl text-violet-400"
            >
              ‹
            </button>

            <p className="min-w-0 flex-1 truncate text-sm font-semibold">
              {previewName}
            </p>

            <a
              href={previewURL}
              download={previewName}
              className="rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold"
            >
              Download
            </a>
          </header>

          <iframe
            src={previewURL}
            title={previewName}
            className="min-h-0 flex-1 bg-white"
          />
        </div>
      )}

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
            className="flex flex-col items-center gap-1 py-1 text-violet-400"
          >
            <span className="text-xl">▤</span>
            <span className="text-xs">My PDFs</span>
          </Link>

          <Link
            href="/settings"
            className="flex flex-col items-center gap-1 py-1 text-gray-500"
          >
            <span className="text-xl">⚙</span>
            <span className="text-xs">Settings</span>
          </Link>
        </div>
      </nav>
    </main>
  );
}