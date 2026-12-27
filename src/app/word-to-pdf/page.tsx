
"use client";

import { useRef, useState } from "react";

export default function WordToPdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const [html, setHtml] = useState("");
  const [loading, setLoading] = useState(false);
  const [converting, setConverting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  async function handleFile(file: File) {
    setError("");
    setSuccess("");
    setHtml("");
    setFile(null);

    if (!file.name.toLowerCase().endsWith(".docx")) {
      setError("Please select a Microsoft Word .docx file.");
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setError("File size must be below 15 MB.");
      return;
    }

    setLoading(true);

    try {
      const mammoth = await import("mammoth");
      const arrayBuffer = await file.arrayBuffer();

      const result = await mammoth.convertToHtml({ arrayBuffer });

      if (!result.value.trim()) {
        throw new Error("No readable document content was found.");
      }

      setFile(file);
      setHtml(result.value);
    } catch (err) {
      console.error(err);
      setError("We couldn't read this document. Please try another DOCX file.");
    } finally {
      setLoading(false);
    }
  }

  async function convertToPdf() {
    if (!previewRef.current || !file) return;

    setConverting(true);
    setError("");
    setSuccess("");

    try {
      const html2pdf = (await import("html2pdf.js")).default;

      const safeName = file.name
        .replace(/\.docx$/i, "")
        .replace(/[<>:"/\\|?*]/g, "-");

      await html2pdf()
        .set({
          margin: [12, 12, 12, 12],
          filename: `${safeName}.pdf`,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: {
            scale: 2,
            useCORS: true,
            backgroundColor: "#ffffff",
            logging: false,
          },
          jsPDF: {
            unit: "mm",
            format: "a4",
            orientation: "portrait",
          },
          pagebreak: {
            mode: ["css", "legacy"],
          },
        })
        .from(previewRef.current)
        .save();

      setSuccess("Your PDF has been created and downloaded!");
    } catch (err) {
      console.error(err);
      setError("PDF conversion failed. Please try a smaller or simpler document.");
    } finally {
      setConverting(false);
    }
  }

  function resetTool() {
    setFile(null);
    setHtml("");
    setError("");
    setSuccess("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  return (
    <main className="min-h-screen bg-[#080814] px-4 py-12 text-white sm:px-6">
      <div className="mx-auto max-w-4xl">
        <div className="mb-10 text-center">
          <div className="mb-4 inline-flex rounded-2xl bg-violet-500/15 p-4 text-3xl">
            📄
          </div>

          <h1 className="mb-4 text-3xl font-bold sm:text-4xl">
            Word to PDF Converter
          </h1>

          <p className="mx-auto max-w-2xl text-gray-400">
            Convert your Word documents into PDF files quickly and easily.
            Free to use, with no account required.
          </p>
        </div>

        <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-2xl sm:p-8">
          {!file && (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const droppedFile = e.dataTransfer.files?.[0];
                if (droppedFile) handleFile(droppedFile);
              }}
              className="rounded-2xl border-2 border-dashed border-violet-400/40 bg-violet-500/[0.04] px-5 py-12 text-center transition hover:border-violet-400"
            >
              <div className="mb-4 text-5xl">📁</div>

              <h2 className="mb-2 text-xl font-semibold">
                Upload your Word document
              </h2>

              <p className="mb-6 text-sm text-gray-400">
                Drag and drop a DOCX file here, or choose a file from your device.
              </p>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
                className="rounded-xl bg-violet-600 px-7 py-3 font-semibold transition hover:bg-violet-500 disabled:opacity-50"
              >
                {loading ? "Reading document..." : "Choose Word File"}
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="hidden"
                onChange={(e) => {
                  const selected = e.target.files?.[0];
                  if (selected) handleFile(selected);
                }}
              />

              <p className="mt-5 text-xs text-gray-500">
                DOCX format only · Maximum file size: 15 MB
              </p>
            </div>
          )}

          {file && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="rounded-xl bg-blue-500/15 p-3 text-2xl">
                    📘
                  </div>

                  <div className="min-w-0">
                    <p className="truncate font-semibold">{file.name}</p>
                    <p className="text-sm text-gray-400">
                      {(file.size / 1024 / 1024).toFixed(2)} MB · Ready to convert
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={resetTool}
                  className="rounded-lg border border-white/15 px-4 py-2 text-sm text-gray-300 transition hover:bg-white/10"
                >
                  Remove
                </button>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={convertToPdf}
                  disabled={converting}
                  className="flex-1 rounded-xl bg-violet-600 px-6 py-3 font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {converting ? "Converting..." : "Convert to PDF ↓"}
                </button>

                <button
                  type="button"
                  onClick={resetTool}
                  disabled={converting}
                  className="rounded-xl border border-white/15 px-6 py-3 font-medium transition hover:bg-white/10"
                >
                  Choose Another File
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
              {error}
            </div>
          )}

          {success && (
            <div className="mt-5 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">
              {success}
            </div>
          )}
        </section>

        <section className="mt-10 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="mb-3 text-2xl">⚡</div>
            <h3 className="mb-2 font-semibold">Quick conversion</h3>
            <p className="text-sm text-gray-400">
              Convert your DOCX documents into downloadable PDFs.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="mb-3 text-2xl">🔒</div>
            <h3 className="mb-2 font-semibold">Private processing</h3>
            <p className="text-sm text-gray-400">
              Your selected document is processed in your browser, not uploaded to our server.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="mb-3 text-2xl">📱</div>
            <h3 className="mb-2 font-semibold">Easy to use</h3>
            <p className="text-sm text-gray-400">
              Use the converter on supported desktop and mobile browsers.
            </p>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="mb-3 text-2xl font-bold">How to convert Word to PDF</h2>
          <ol className="list-inside list-decimal space-y-2 text-gray-400">
            <li>Select your DOCX Word document.</li>
            <li>Wait for the document to be read.</li>
            <li>Click Convert to PDF.</li>
            <li>Your PDF will download automatically.</li>
          </ol>
        </section>

        {html && (
          <section className="mt-10">
            <h2 className="mb-3 text-xl font-bold">Document preview</h2>
            <p className="mb-4 text-sm text-gray-400">
              Check the preview before downloading. Some Word formatting may
              look different after conversion.
            </p>

            <div className="max-h-[600px] overflow-auto rounded-xl bg-gray-200 p-3 sm:p-6">
              <div
                ref={previewRef}
                className="mx-auto min-h-[500px] max-w-[794px] bg-white p-8 text-black shadow-lg sm:p-12"
                style={{
                  fontFamily: "Arial, sans-serif",
                  fontSize: "12px",
                  lineHeight: 1.6,
                  overflowWrap: "break-word",
                }}
              >
                <style>{`
                  #word-document h1 { font-size: 26px; font-weight: bold; margin: 16px 0; }
                  #word-document h2 { font-size: 21px; font-weight: bold; margin: 14px 0; }
                  #word-document h3 { font-size: 17px; font-weight: bold; margin: 12px 0; }
                  #word-document p { margin: 0 0 10px; }
                  #word-document ul, #word-document ol { padding-left: 25px; margin: 10px 0; }
                  #word-document img { max-width: 100%; height: auto; }
                  #word-document table { width: 100%; border-collapse: collapse; margin: 12px 0; }
                  #word-document td, #word-document th { border: 1px solid #999; padding: 6px; }
                  #word-document tr { page-break-inside: avoid; }
                `}</style>
                <div
                  id="word-document"
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
