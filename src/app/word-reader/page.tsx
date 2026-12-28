
"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import mammoth from "mammoth";

export default function WordReader() {
  const [fileName, setFileName] = useState("");
  const [documentHTML, setDocumentHTML] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const openDocument = async (file: File) => {
    const isDocx =
      file.name.toLowerCase().endsWith(".docx") ||
      file.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

    if (!isDocx) {
      setMessage("Please select a DOCX Word document.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const arrayBuffer = await file.arrayBuffer();

      const result = await mammoth.convertToHtml(
        { arrayBuffer },
        {
          includeDefaultStyleMap: true,
        }
      );

      if (!result.value.trim()) {
        setMessage("This Word document appears to be empty.");
        return;
      }

      setDocumentHTML(result.value);
      setFileName(file.name);

      if (result.messages.length > 0) {
        console.info("Document conversion notes:", result.messages);
      }
    } catch (error) {
      console.error(error);
      setMessage(
        "Unable to open this document. It may be damaged or unsupported."
      );
    } finally {
      setLoading(false);
    }
  };

  const printDocument = () => {
    window.print();
  };

  return (
    <main className="min-h-screen bg-[#090817] px-4 py-6 text-white sm:px-6">
      <style jsx global>{`
        .word-document {
          color: #222;
          font-family: Arial, Helvetica, sans-serif;
          font-size: 15px;
          line-height: 1.75;
          overflow-wrap: anywhere;
        }

        .word-document h1 {
          font-size: 2em;
          font-weight: 700;
          margin: 0.7em 0;
        }

        .word-document h2 {
          font-size: 1.6em;
          font-weight: 700;
          margin: 0.7em 0;
        }

        .word-document h3 {
          font-size: 1.3em;
          font-weight: 700;
          margin: 0.7em 0;
        }

        .word-document p {
          margin: 0.8em 0;
        }

        .word-document ul,
        .word-document ol {
          margin: 1em 0;
          padding-left: 2em;
        }

        .word-document ul {
          list-style: disc;
        }

        .word-document ol {
          list-style: decimal;
        }

        .word-document table {
          width: 100%;
          border-collapse: collapse;
          margin: 1.2em 0;
        }

        .word-document td,
        .word-document th {
          border: 1px solid #bbb;
          padding: 8px;
          text-align: left;
        }

        .word-document img {
          max-width: 100%;
          height: auto;
        }

        .word-document blockquote {
          border-left: 4px solid #8b5cf6;
          padding-left: 14px;
          margin: 1em 0;
        }

        @media print {
          body {
            background: white !important;
          }

          body * {
            visibility: hidden;
          }

          #word-print-area,
          #word-print-area * {
            visibility: visible;
          }

          #word-print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 20px;
            background: white !important;
          }

          .word-document {
            color: black !important;
          }
        }
      `}</style>

      <div className="mx-auto max-w-4xl">
        <div className="no-print">
          <Link
            href="/"
            className="text-sm text-violet-400 hover:text-violet-300"
          >
            ← Back to PDFLunaro
          </Link>

          <div className="mt-8">
            <div className="text-4xl">📝</div>
            <h1 className="mt-3 text-3xl font-bold">Word Reader</h1>
            <p className="mt-2 text-sm leading-6 text-gray-400">
              Open and read your Word documents in a clean reading view.
            </p>
          </div>

          <button
            onClick={() => fileRef.current?.click()}
            disabled={loading}
            className="mt-8 w-full rounded-2xl border border-dashed border-violet-400/40 bg-violet-500/10 px-5 py-12 text-center transition hover:bg-violet-500/20 disabled:opacity-50"
          >
            <div className="text-4xl">📂</div>
            <p className="mt-3 font-semibold">
              {loading ? "Opening document..." : "Choose Word Document"}
            </p>
            <p className="mt-1 text-sm text-gray-400">
              Select a DOCX file from your device
            </p>
          </button>

          <input
            ref={fileRef}
            type="file"
            accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="hidden"
            onChange={(e) => {
              const selected = e.target.files?.[0];
              if (selected) void openDocument(selected);
              e.target.value = "";
            }}
          />

          {message && (
            <p className="mt-4 rounded-xl border border-violet-400/20 bg-violet-500/10 p-3 text-center text-sm text-violet-200">
              {message}
            </p>
          )}
        </div>

        {documentHTML && (
          <>
            <div className="no-print mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.05] p-4">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {fileName}
                </p>
                <p className="text-xs text-gray-400">
                  Word document opened successfully
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => fileRef.current?.click()}
                  className="rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold"
                >
                  Open another
                </button>

                <button
                  onClick={printDocument}
                  className="rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold"
                >
                  Print / Save PDF
                </button>
              </div>
            </div>

            <section
              id="word-print-area"
              className="mt-6 min-h-[600px] rounded-xl bg-white p-6 shadow-xl sm:p-12"
            >
              <article
                className="word-document"
                dangerouslySetInnerHTML={{ __html: documentHTML }}
              />
            </section>

            <p className="no-print mt-5 text-center text-xs text-gray-500">
              Your document is processed locally in your browser.
              Some advanced Word formatting may not be preserved.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
