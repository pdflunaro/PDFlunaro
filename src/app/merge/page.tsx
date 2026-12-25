
"use client";

import { useState } from "react";
import Link from "next/link";
import { PDFDocument } from "pdf-lib";

export default function MergePDF() {
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [dragging, setDragging] = useState(false);

  function addFiles(selected: FileList | File[]) {
    const selectedFiles = Array.from(selected);
    const validFiles = selectedFiles.filter(
      (file) =>
        file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf")
    );

    if (validFiles.length !== selectedFiles.length) {
      setMessage("Some files were skipped. Please select PDF files only.");
    } else {
      setMessage("");
    }

    setFiles((previous) => [...previous, ...validFiles]);
  }

  function removeFile(index: number) {
    setFiles((previous) => previous.filter((_, i) => i !== index));
    setMessage("");
  }

  function moveFile(index: number, direction: number) {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= files.length) return;

    const updated = [...files];
    [updated[index], updated[newIndex]] = [
      updated[newIndex],
      updated[index],
    ];
    setFiles(updated);
  }

  async function mergePDFs() {
    if (files.length < 2) {
      setMessage("Please select at least 2 PDF files.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const mergedPDF = await PDFDocument.create();

      for (const file of files) {
        const bytes = await file.arrayBuffer();
        const pdf = await PDFDocument.load(bytes);
        const pages = await mergedPDF.copyPages(
          pdf,
          pdf.getPageIndices()
        );

        pages.forEach((page) => mergedPDF.addPage(page));
      }
const mergedBytes = await mergedPDF.save();
      const blob = new Blob([new Uint8Array(mergedBytes).buffer], {
  type: "application/pdf",
});

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "PDFLunaro-Merged.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage("Success! Your merged PDF has been downloaded.");
    } catch (error) {
      console.error(error);
      setMessage(
        "Unable to merge. Please check that your PDFs are valid and not password-protected."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#090817] px-5 py-8 text-white">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="text-sm text-gray-400 hover:text-white"
        >
          ← Back to PDFLunaro
        </Link>

        <div className="mt-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/15 text-4xl">
            📑
          </div>

          <h1 className="mt-6 text-4xl font-bold">Merge PDF files</h1>

          <p className="mt-4 text-gray-400">
            Combine multiple PDF documents into one file.
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.04] p-6 md:p-8">
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              addFiles(e.dataTransfer.files);
            }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-5 py-12 text-center transition ${
              dragging
                ? "border-violet-400 bg-violet-500/20"
                : "border-violet-400/40 bg-violet-500/[0.05] hover:bg-violet-500/10"
            }`}
          >
            <span className="text-5xl">📂</span>

            <span className="mt-5 text-lg font-semibold">
              Drop PDF files here
            </span>

            <span className="mt-2 text-sm text-gray-400">
              Or click below to browse your device
            </span>

            <span className="mt-5 rounded-lg bg-violet-600 px-6 py-3 font-medium">
              Select PDFs
            </span>

            <input
              type="file"
              accept=".pdf,application/pdf"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files) addFiles(e.target.files);
                e.currentTarget.value = "";
              }}
            />
          </label>

          <div className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold">Selected files</h2>
              <span className="text-sm text-gray-400">
                {files.length} files
              </span>
            </div>

            {files.length === 0 ? (
              <div className="rounded-xl border border-white/10 px-4 py-8 text-center text-sm text-gray-500">
                No files selected yet.
              </div>
            ) : (
              <div className="space-y-3">
                {files.map((file, index) => (
                  <div
                    key={`${file.name}-${index}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="text-2xl">📄</span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {file.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveFile(index, -1)}
                        disabled={index === 0}
                        aria-label="Move file up"
                        className="rounded-lg px-2 py-2 text-gray-300 hover:bg-white/10 disabled:opacity-30"
                      >
                        ↑
                      </button>

                      <button
                        type="button"
                        onClick={() => moveFile(index, 1)}
                        disabled={index === files.length - 1}
                        aria-label="Move file down"
                        className="rounded-lg px-2 py-2 text-gray-300 hover:bg-white/10 disabled:opacity-30"
                      >
                        ↓
                      </button>

                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="rounded-lg px-3 py-2 text-sm text-red-400 hover:bg-red-500/10"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={mergePDFs}
            disabled={loading || files.length < 2}
            className="mt-8 w-full rounded-xl bg-violet-600 px-6 py-4 font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? "Merging PDFs..." : "Merge PDF files"}
          </button>

          {message && (
            <p
              role="status"
              className="mt-5 rounded-xl border border-white/10 bg-white/[0.04] p-4 text-center text-sm text-gray-300"
            >
              {message}
            </p>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-gray-500">
          Your files are processed in your browser in this prototype.
        </p>
      </div>
    </main>
  );
}
