
"use client";

import { useState } from "react";
import Link from "next/link";
import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";

export default function SplitPDF() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [ranges, setRanges] = useState("1-3, 4-6");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleFile(selected: File | undefined) {
    if (!selected) return;

    if (
      selected.type !== "application/pdf" &&
      !selected.name.toLowerCase().endsWith(".pdf")
    ) {
      setMessage("Please select a PDF file.");
      return;
    }

    try {
      const bytes = await selected.arrayBuffer();
      const pdf = await PDFDocument.load(bytes);

      setFile(selected);
      setPageCount(pdf.getPageCount());
      setMessage(`PDF loaded successfully: ${pdf.getPageCount()} pages.`);
    } catch {
      setMessage("Unable to read this PDF. Check whether it is damaged or password-protected.");
      setFile(null);
      setPageCount(0);
    }
  }

  function parseRanges(value: string) {
    const pages = new Set<number>();

    for (const part of value.split(",")) {
      const trimmed = part.trim();
      if (!trimmed) continue;

      const match = trimmed.match(/^(\d+)\s*-\s*(\d+)$/);

      if (match) {
        const start = Number(match[1]);
        const end = Number(match[2]);

        if (start < 1 || end < start || end > pageCount) {
          throw new Error("A page range is outside the PDF page count.");
        }

        for (let page = start; page <= end; page++) {
          pages.add(page);
        }
      } else if (/^\d+$/.test(trimmed)) {
        const page = Number(trimmed);

        if (page < 1 || page > pageCount) {
          throw new Error(`Page ${page} does not exist.`);
        }

        pages.add(page);
      } else {
        throw new Error("Use a format such as 1-3, 5, 7-9.");
      }
    }

    return Array.from(pages).sort((a, b) => a - b);
  }

  async function splitPDF() {
    if (!file) {
      setMessage("Please upload a PDF first.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const selectedPages = parseRanges(ranges);

      if (selectedPages.length === 0) {
        throw new Error("Please enter at least one page or range.");
      }

      const originalBytes = await file.arrayBuffer();
      const originalPDF = await PDFDocument.load(originalBytes);
      const zip = new JSZip();

      for (const pageNumber of selectedPages) {
        const newPDF = await PDFDocument.create();
        const [copiedPage] = await newPDF.copyPages(originalPDF, [
          pageNumber - 1,
        ]);

        newPDF.addPage(copiedPage);

        const pdfBytes = await newPDF.save();

        zip.file(`Page-${pageNumber}.pdf`, pdfBytes);
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "PDFLunaro-Split.zip";
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

      setMessage(`Success! ${selectedPages.length} PDF pages downloaded in a ZIP file.`);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#090817] px-5 py-8 text-white">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm text-gray-400 hover:text-white">
          ← Back to PDFLunaro
        </Link>

        <div className="mt-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/15 text-4xl">
            ✂️
          </div>

          <h1 className="mt-6 text-4xl font-bold">Split PDF</h1>

          <p className="mt-4 text-gray-400">
            Extract individual pages from your PDF document.
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.04] p-6 md:p-8">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-violet-400/40 bg-violet-500/[0.05] px-5 py-12 text-center hover:bg-violet-500/10">
            <span className="text-5xl">📂</span>
            <span className="mt-5 text-lg font-semibold">
              Choose your PDF
            </span>
            <span className="mt-2 text-sm text-gray-400">
              Select one PDF document
            </span>
            <span className="mt-5 rounded-lg bg-violet-600 px-6 py-3 font-medium">
              Select PDF
            </span>

            <input
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => {
                handleFile(e.target.files?.[0]);
                e.currentTarget.value = "";
              }}
            />
          </label>

          {file && (
            <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <p className="break-all font-medium">{file.name}</p>
              <p className="mt-2 text-sm text-gray-400">
                {pageCount} pages · {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          )}

          <div className="mt-8">
            <label className="mb-3 block font-semibold">
              Pages to extract
            </label>

            <input
              value={ranges}
              onChange={(e) => setRanges(e.target.value)}
              placeholder="Example: 1-3, 5, 7-9"
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-4 text-white outline-none focus:border-violet-400"
            />

            <p className="mt-3 text-sm text-gray-500">
              Enter page numbers or ranges separated by commas.
              Example: 1-3, 5, 7-9
            </p>

            {pageCount > 0 && (
              <p className="mt-2 text-sm text-violet-300">
                Your PDF contains {pageCount} pages.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={splitPDF}
            disabled={loading || !file}
            className="mt-8 w-full rounded-xl bg-violet-600 px-6 py-4 font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? "Splitting PDF..." : "Split PDF"}
          </button>

          {message && (
            <p role="status" className="mt-5 rounded-xl border border-white/10 bg-white/[0.04] p-4 text-center text-sm text-gray-300">
              {message}
            </p>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-gray-500">
          Your PDF is processed locally in your browser.
        </p>
      </div>
    </main>
  );
}