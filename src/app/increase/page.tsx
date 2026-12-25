"use client";

import { useState } from "react";
import Link from "next/link";

export default function IncreasePDFPage() {
  const [file, setFile] = useState<File | null>(null);
  const [targetSize, setTargetSize] = useState("1");
  const [unit, setUnit] = useState("MB");
  const [message, setMessage] = useState("");
  const [resultUrl, setResultUrl] = useState("");
  const [resultSize, setResultSize] = useState(0);
  const [loading, setLoading] = useState(false);

  function formatSize(bytes: number) {
    return `${(bytes / 1024).toFixed(2)} KB`;
  }

  function handleFile(selectedFile: File | undefined) {
    if (!selectedFile) return;

    setResultUrl("");
    setResultSize(0);
    setMessage("");

    if (!selectedFile.name.toLowerCase().endsWith(".pdf")) {
      setMessage("Please select a PDF file.");
      return;
    }

    if (selectedFile.size > 50 * 1024 * 1024) {
      setMessage("Please select a PDF smaller than 50 MB.");
      return;
    }

    setFile(selectedFile);
  }

  async function increaseSize() {
    if (!file) {
      setMessage("Please select a PDF first.");
      return;
    }

    const amount = Number(targetSize);
    const multiplier = unit === "MB" ? 1024 * 1024 : 1024;
    const targetBytes = Math.floor(amount * multiplier);

    if (!Number.isFinite(amount) || amount <= 0) {
      setMessage("Enter a valid target size.");
      return;
    }

    if (targetBytes <= file.size) {
      setMessage("Target size must be larger than the original PDF.");
      return;
    }

    if (targetBytes > 100 * 1024 * 1024) {
      setMessage("For browser safety, choose a target up to 100 MB.");
      return;
    }

    setLoading(true);
    setMessage("");
    setResultUrl("");

    try {
      const originalBytes = new Uint8Array(await file.arrayBuffer());
      const output = new Uint8Array(targetBytes);

      output.set(originalBytes);
      output.fill(0x20, originalBytes.length);

      const blob = new Blob([output], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);

      setResultUrl(url);
      setResultSize(blob.size);
      setMessage("PDF size increased successfully!");
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#080617] text-white px-5 py-8">
      <div className="max-w-3xl mx-auto">
        <Link
          href="/"
          className="text-purple-300 hover:text-white transition"
        >
          ← Back to PDFLunaro
        </Link>

        <div className="text-center mt-12 mb-10">
          <div className="text-5xl mb-5">📈</div>
          <h1 className="text-4xl font-bold mb-4">
            Increase PDF Size
          </h1>
          <p className="text-gray-400">
            Increase your PDF file size to your chosen target.
          </p>
        </div>

        <div className="bg-[#15112b] border border-purple-900/60 rounded-2xl p-6 md:p-8">
          <label className="block text-sm font-medium mb-3">
            Select your PDF
          </label>

          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="block w-full text-sm text-gray-300 file:mr-4 file:rounded-lg file:border-0 file:bg-purple-600 file:px-4 file:py-3 file:text-white hover:file:bg-purple-700"
          />

          {file && (
            <div className="mt-4 rounded-xl bg-[#0d0a1c] p-4">
              <p className="font-medium break-all">{file.name}</p>
              <p className="text-sm text-gray-400 mt-1">
                Original size: {formatSize(file.size)}
              </p>
            </div>
          )}

          <div className="mt-7">
            <label className="block text-sm font-medium mb-3">
              Desired PDF size
            </label>

            <div className="flex gap-3">
              <input
                type="number"
                min="0.01"
                step="any"
                value={targetSize}
                onChange={(e) => setTargetSize(e.target.value)}
                placeholder="Enter size"
                className="min-w-0 flex-1 rounded-xl bg-[#0d0a1c] border border-purple-900 p-4 text-white outline-none focus:border-purple-500"
              />

              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="rounded-xl bg-[#0d0a1c] border border-purple-900 px-4 text-white"
              >
                <option value="KB">KB</option>
                <option value="MB">MB</option>
              </select>
            </div>
          </div>

          <button
            onClick={increaseSize}
            disabled={loading}
            className="w-full mt-7 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 py-4 font-semibold transition"
          >
            {loading ? "Increasing PDF Size..." : "Increase PDF Size"}
          </button>

          {message && (
            <p className="mt-5 text-center text-sm text-purple-200">
              {message}
            </p>
          )}

          {resultUrl && (
            <div className="mt-6 rounded-xl border border-green-700/50 bg-green-950/20 p-5 text-center">
              <p className="font-semibold text-green-300">
                Your PDF is ready!
              </p>

              <p className="text-sm text-gray-300 mt-2">
                Final size: {formatSize(resultSize)}
              </p>

              <a
                href={resultUrl}
                download="PDFLunaro-Increased.pdf"
                className="inline-block mt-5 rounded-xl bg-green-600 hover:bg-green-700 px-6 py-3 font-semibold transition"
              >
                Download PDF
              </a>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-gray-500 mt-7 leading-6">
          This tool adds invisible padding to increase file size. It does
          not improve PDF quality, resolution, or print clarity. Your
          original PDF content is kept unchanged.
        </p>
      </div>
    </main>
  );
}