
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as pdfjsLib from "pdfjs-dist";
import {
  SavedPDF,
  getSavedPDFs,
  deleteSavedPDF,
  renameSavedPDF,
  formatFileSize,
} from "@/lib/pdf-library";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

type PDFDocument = pdfjsLib.PDFDocumentProxy;

export default function MyPDFsPage() {
  const [documents, setDocuments] = useState<SavedPDF[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [previewDocument, setPreviewDocument] =
    useState<SavedPDF | null>(null);
  const [previewPdf, setPreviewPdf] =
    useState<PDFDocument | null>(null);

  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewMessage, setPreviewMessage] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [zoom, setZoom] = useState(1);

  const canvasRef = useRef<HTMLCanvasElement>(null);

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
    void loadDocuments();
  }, []);

  // Load the selected saved PDF using PDF.js.
  useEffect(() => {
    if (!previewDocument) {
      setPreviewPdf(null);
      setTotalPages(0);
      setPageNumber(1);
      setPreviewLoading(false);
      return;
    }

    let cancelled = false;
    let loadingTask: ReturnType<typeof pdfjsLib.getDocument> | null =
      null;

    async function openSavedPDF() {
      try {
        setPreviewLoading(true);
        setPreviewMessage("");
        setPreviewPdf(null);
        setPageNumber(1);
        setTotalPages(0);

        const bytes = await previewDocument!.file.arrayBuffer();

        if (cancelled) return;

        loadingTask = pdfjsLib.getDocument({
          data: new Uint8Array(bytes),
        });

        const loadedPDF = await loadingTask.promise;

        if (cancelled) {
          await loadingTask.destroy();
          return;
        }

        setPreviewPdf(loadedPDF);
        setTotalPages(loadedPDF.numPages);
      } catch (err) {
        console.error(err);

        if (!cancelled) {
          setPreviewMessage(
            "Unable to open this PDF. The file may be damaged or protected."
          );
        }
      } finally {
        if (!cancelled) {
          setPreviewLoading(false);
        }
      }
    }

    void openSavedPDF();

    return () => {
      cancelled = true;

      if (loadingTask) {
        void loadingTask.destroy();
      }
    };
  }, [previewDocument]);

  // Render the current PDF page onto the canvas.
  useEffect(() => {
    if (!previewPdf || !canvasRef.current) return;

    let cancelled = false;
    let renderTask: { cancel: () => void } | null = null;

    async function renderPage() {
      try {
        const page = await previewPdf!.getPage(pageNumber);

        if (cancelled) return;

        const viewport = page.getViewport({ scale: zoom });
        const canvas = canvasRef.current;

        if (!canvas) return;

        const context = canvas.getContext("2d");

        if (!context) return;

        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);

        const task = page.render({
          canvas,
          canvasContext: context,
          viewport,
        });

        renderTask = task;

        await task.promise;
      } catch (err) {
        if (!cancelled) {
          console.error(err);
          setPreviewMessage("Unable to display this PDF page.");
        }
      }
    }

    void renderPage();

    return () => {
      cancelled = true;

      if (renderTask) {
        try {
          renderTask.cancel();
        } catch {
          // Rendering may already have completed.
        }
      }
    };
  }, [previewPdf, pageNumber, zoom]);

  function closePreview() {
    setPreviewDocument(null);
    setPreviewPdf(null);
    setPreviewMessage("");
  }

  function downloadPDF(document: SavedPDF) {
    const url = URL.createObjectURL(document.file);
    const link = window.document.createElement("a");

    link.href = url;
    link.download = document.name;
    window.document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  async function handleDelete(document: SavedPDF) {
    if (!window.confirm(`Delete "${document.name}"?`)) return;

    try {
      await deleteSavedPDF(document.id);

      if (previewDocument?.id === document.id) {
        closePreview();
      }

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

  function changePage(next: number) {
    if (next >= 1 && next <= totalPages) {
      setPageNumber(next);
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
                    onClick={() => setPreviewDocument(document)}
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

      {previewDocument && (
        <div className="fixed inset-0 z-50 flex flex-col bg-[#090817]">
          <header className="flex items-center gap-3 border-b border-white/10 px-4 py-4">
            <button
              onClick={closePreview}
              className="text-2xl text-violet-400"
              aria-label="Close PDF preview"
            >
              ‹
            </button>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                {previewDocument.name}
              </p>

              {totalPages > 0 && (
                <p className="text-xs text-gray-400">
                  {totalPages} pages
                </p>
              )}
            </div>

            <button
              onClick={() => downloadPDF(previewDocument)}
              className="rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold"
            >
              Download
            </button>
          </header>

          {previewPdf && (
            <div className="flex flex-wrap items-center justify-center gap-3 border-b border-white/10 px-3 py-3">
              <button
                onClick={() => setZoom((z) => Math.max(0.5, z - 0.2))}
                className="rounded-lg bg-white/10 px-3 py-2 text-sm"
              >
                −
              </button>

              <span className="min-w-12 text-center text-xs text-gray-300">
                {Math.round(zoom * 100)}%
              </span>

              <button
                onClick={() => setZoom((z) => Math.min(3, z + 0.2))}
                className="rounded-lg bg-white/10 px-3 py-2 text-sm"
              >
                +
              </button>
            </div>
          )}

          <div className="min-h-0 flex-1 overflow-auto bg-[#171528] p-3 sm:p-5">
            {previewLoading ? (
              <p className="py-16 text-center text-gray-400">
                Opening your PDF...
              </p>
            ) : previewPdf ? (
              <div className="mx-auto w-fit">
                <canvas
                  ref={canvasRef}
                  className="max-w-full bg-white shadow-xl"
                  style={{ height: "auto" }}
                />
              </div>
            ) : (
              !previewMessage && (
                <p className="py-16 text-center text-gray-400">
                  Preparing PDF preview...
                </p>
              )
            )}

            {previewMessage && (
              <p className="mx-auto mt-4 max-w-lg rounded-xl border border-violet-400/20 bg-violet-500/10 p-3 text-center text-sm text-violet-200">
                {previewMessage}
              </p>
            )}
          </div>

          {previewPdf && (
            <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-[#090817] p-3">
              <button
                onClick={() => changePage(pageNumber - 1)}
                disabled={pageNumber <= 1}
                className="rounded-lg bg-white/10 px-4 py-3 text-sm disabled:opacity-30"
              >
                ← Previous
              </button>

              <div className="text-center">
                <p className="text-xs text-gray-400">Page</p>
                <p className="font-semibold tabular-nums">
                  {pageNumber} / {totalPages}
                </p>
              </div>

              <button
                onClick={() => changePage(pageNumber + 1)}
                disabled={pageNumber >= totalPages}
                className="rounded-lg bg-violet-600 px-4 py-3 text-sm disabled:opacity-30"
              >
                Next →
              </button>
            </div>
          )}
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
