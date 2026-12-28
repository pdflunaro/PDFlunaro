
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

type PDFDocument = pdfjsLib.PDFDocumentProxy;
type PDFLoadingTask = ReturnType<typeof pdfjsLib.getDocument>;

export default function PDFReader() {
  const [file, setFile] = useState<File | null>(null);
  const [pdf, setPdf] = useState<PDFDocument | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [search, setSearch] = useState("");
  const [matches, setMatches] = useState<number[]>([]);
  const [currentMatch, setCurrentMatch] = useState(0);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [fullScreen, setFullScreen] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const loadingTaskRef = useRef<PDFLoadingTask | null>(null);

  // Clean up PDF loading task when the reader is closed.
  useEffect(() => {
    return () => {
      if (loadingTaskRef.current) {
        void loadingTaskRef.current.destroy();
        loadingTaskRef.current = null;
      }
    };
  }, []);

  // Render the current PDF page.
  useEffect(() => {
    if (!pdf || !canvasRef.current) return;

    let cancelled = false;
    let renderTask: ReturnType<
      ReturnType<typeof pdf.getPage> extends Promise<infer P>
        ? P extends { render: (...args: never[]) => infer R }
          ? () => R
          : never
        : never
    > | null = null;

    const renderPage = async () => {
      try {
        const page = await pdf.getPage(pageNumber);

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

      } catch (error) {
        if (!cancelled) {
          console.error(error);
          setMessage("Unable to display this PDF page.");
        }
      }
    };

    void renderPage();

    return () => {
      cancelled = true;

      if (renderTask) {
        try {
          renderTask.cancel();
        } catch {
          // Rendering may already have finished.
        }
      }
    };
  }, [pdf, pageNumber, zoom]);

  // Search text throughout the PDF.
  useEffect(() => {
    if (!pdf || !search.trim()) {
      setMatches([]);
      setCurrentMatch(0);
      return;
    }

    let cancelled = false;

    const findMatches = async () => {
      const found: number[] = [];
      const term = search.trim().toLowerCase();

      for (let i = 1; i <= pdf.numPages; i++) {
        if (cancelled) return;

        const page = await pdf.getPage(i);
        const content = await page.getTextContent();

        const text = content.items
          .map((item) => ("str" in item ? item.str : ""))
          .join(" ")
          .toLowerCase();

        if (text.includes(term)) {
          found.push(i);
        }
      }

      if (!cancelled) {
        setMatches(found);
        setCurrentMatch(0);

        if (found.length > 0) {
          setPageNumber(found[0]);
          setMessage(`${found.length} matching page(s) found.`);
        } else {
          setMessage("No matching text found.");
        }
      }
    };

    findMatches().catch((error) => {
      console.error(error);

      if (!cancelled) {
        setMessage("Unable to search this PDF.");
      }
    });

    return () => {
      cancelled = true;
    };
  }, [pdf, search]);

  const openPDF = async (selectedFile: File) => {
    if (
      selectedFile.type !== "application/pdf" &&
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setMessage("Please select a PDF file.");
      return;
    }

    let task: PDFLoadingTask | null = null;

    try {
      setLoading(true);
      setMessage("");

      // Close the previously opened PDF.
      if (loadingTaskRef.current) {
        await loadingTaskRef.current.destroy();
        loadingTaskRef.current = null;
      }

      setPdf(null);
      setFile(null);
      setTotalPages(0);

      const bytes = await selectedFile.arrayBuffer();

      task = pdfjsLib.getDocument({
        data: new Uint8Array(bytes),
      });

      loadingTaskRef.current = task;

      const document = await task.promise;

      setPdf(document);
      setFile(selectedFile);
      setTotalPages(document.numPages);
      setPageNumber(1);
      setZoom(1);
      setSearch("");
      setMatches([]);
      setCurrentMatch(0);

    } catch (error) {
      console.error(error);

      if (task && loadingTaskRef.current === task) {
        loadingTaskRef.current = null;
        void task.destroy();
      }

      setMessage(
        "Unable to open this PDF. The file may be damaged or protected."
      );

    } finally {
      setLoading(false);
    }
  };

  const changePage = (next: number) => {
    if (next >= 1 && next <= totalPages) {
      setPageNumber(next);
    }
  };

  const nextMatch = () => {
    if (!matches.length) return;

    const next = (currentMatch + 1) % matches.length;

    setCurrentMatch(next);
    setPageNumber(matches[next]);
  };

  const toggleFullScreen = async () => {
    if (!containerRef.current) return;

    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
        setFullScreen(true);
      } else {
        await document.exitFullscreen();
        setFullScreen(false);
      }
    } catch {
      setMessage("Full-screen mode is not available in this browser.");
    }
  };

  return (
    <main
      ref={containerRef}
      className="min-h-screen bg-[#090817] px-4 py-6 text-white sm:px-6"
    >
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="text-sm text-violet-400 hover:text-violet-300"
        >
          ← Back to PDFLunaro
        </Link>

        <div className="mt-8">
          <div className="text-4xl">📖</div>

          <h1 className="mt-3 text-3xl font-bold">
            PDF Reader
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Open, read, search and navigate your PDF documents.
          </p>
        </div>

        {!pdf && (
          <button
            onClick={() => fileRef.current?.click()}
            disabled={loading}
            className="mt-8 w-full rounded-2xl border border-dashed border-violet-400/40 bg-violet-500/10 px-5 py-12 text-center transition hover:bg-violet-500/20 disabled:opacity-50"
          >
            <div className="text-4xl">📂</div>

            <p className="mt-3 font-semibold">
              {loading ? "Opening PDF..." : "Choose PDF Document"}
            </p>

            <p className="mt-1 text-sm text-gray-400">
              Select a PDF file from your device
            </p>
          </button>
        )}

        <input
          ref={fileRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            const selected = e.target.files?.[0];

            if (selected) {
              void openPDF(selected);
            }

            e.target.value = "";
          }}
        />

        {pdf && (
          <>
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.05] p-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {file?.name}
                  </p>

                  <p className="text-xs text-gray-400">
                    {totalPages} pages
                  </p>
                </div>

                <button
                  onClick={() => fileRef.current?.click()}
                  className="rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold"
                >
                  Open another
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  onClick={() =>
                    setZoom((z) => Math.max(0.5, z - 0.2))
                  }
                  className="rounded-lg bg-white/10 px-3 py-2 text-sm"
                >
                  −
                </button>

                <span className="min-w-12 text-center text-xs text-gray-300">
                  {Math.round(zoom * 100)}%
                </span>

                <button
                  onClick={() =>
                    setZoom((z) => Math.min(3, z + 0.2))
                  }
                  className="rounded-lg bg-white/10 px-3 py-2 text-sm"
                >
                  +
                </button>

                <button
                  onClick={toggleFullScreen}
                  className="rounded-lg bg-white/10 px-3 py-2 text-sm"
                >
                  {fullScreen ? "Exit full screen" : "Full screen"}
                </button>
              </div>

              <div className="mt-4 flex gap-2">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search text in PDF..."
                  className="min-w-0 flex-1 rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm outline-none focus:border-violet-400"
                />

                <button
                  onClick={nextMatch}
                  disabled={matches.length === 0}
                  className="rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold disabled:opacity-40"
                >
                  Next
                </button>
              </div>

              {search.trim() && (
                <p className="mt-2 text-xs text-gray-400">
                  {matches.length
                    ? `${matches.length} matching page(s) · Match ${currentMatch + 1}`
                    : "Searching or no matches found"}
                </p>
              )}
            </div>

            <div className="mt-5 overflow-auto rounded-2xl border border-white/10 bg-[#171528] p-3 sm:p-5">
              <div className="mx-auto w-fit">
                <canvas
                  ref={canvasRef}
                  className="max-w-full bg-white shadow-xl"
                  style={{ height: "auto" }}
                />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.05] p-3">
              <button
                onClick={() => changePage(pageNumber - 1)}
                disabled={pageNumber <= 1}
                className="rounded-lg bg-white/10 px-4 py-3 text-sm disabled:opacity-30"
              >
                ← Previous
              </button>

              <div className="text-center">
                <p className="text-xs text-gray-400">
                  Page
                </p>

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

            <div className="mt-4 flex items-center justify-center gap-3">
              <span className="text-sm text-gray-400">
                Go to page:
              </span>

              <input
                type="number"
                min="1"
                max={totalPages}
                value={pageNumber}
                onChange={(e) => {
                  const value = Number(e.target.value);

                  if (Number.isInteger(value)) {
                    changePage(value);
                  }
                }}
                className="w-20 rounded-lg border border-white/10 bg-white/10 px-3 py-2 text-center text-sm outline-none"
              />
            </div>
          </>
        )}

        {message && (
          <p className="mt-4 rounded-xl border border-violet-400/20 bg-violet-500/10 p-3 text-center text-sm text-violet-200">
            {message}
          </p>
        )}

        <p className="mt-6 text-center text-xs text-gray-500">
          Your PDF is opened and processed in your browser.
          It is not uploaded to PDFLunaro servers.
        </p>
      </div>
    </main>
  );
}
