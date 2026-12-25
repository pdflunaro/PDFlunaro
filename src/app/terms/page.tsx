export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#080817] text-white px-6 py-16">
      <div className="max-w-3xl mx-auto">
        <a href="/" className="text-purple-400 hover:text-purple-300">
          ← Back to PDFLunaro
        </a>

        <h1 className="text-4xl font-bold mt-10 mb-4">
          Terms & Conditions
        </h1>

        <p className="text-gray-400 mb-10">
          Last updated: December 25, 2026
        </p>

        <section className="space-y-8 text-gray-300 leading-7">
          <div>
            <h2 className="text-xl font-semibold text-white mb-2">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or using PDFLunaro, you agree to these Terms &
              Conditions. If you do not agree, please do not use the website.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-2">
              2. Our Services
            </h2>
            <p>
              PDFLunaro provides online document tools, including PDF merging,
              splitting, compression, rotation and image conversion. Features
              may change, be added or be removed over time.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-2">
              3. User Responsibilities
            </h2>
            <p>
              You are responsible for ensuring that you have the necessary
              rights and permissions to use any documents or images you process
              through PDFLunaro. You must not use the website for unlawful
              activities or to violate another person's rights.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-2">
              4. File Processing
            </h2>
            <p>
              Our tools are designed to process files in your browser where
              supported. Processing behaviour may vary depending on your
              browser, device and the selected tool. You should keep your own
              backup copies of important files.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-2">
              5. Accuracy and Availability
            </h2>
            <p>
              We aim to make our tools useful and reliable, but we do not
              guarantee that every operation will work with every file or
              produce a perfect result. The website may occasionally be
              unavailable for maintenance, updates or technical reasons.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-2">
              6. Prohibited Use
            </h2>
            <p>
              You must not use PDFLunaro to break the law, infringe copyrights
              or other rights, distribute harmful content, interfere with the
              website, or attempt to access systems without permission.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-2">
              7. Intellectual Property
            </h2>
            <p>
              The PDFLunaro name, branding, website design and original website
              content are protected by applicable intellectual property laws.
              You may not copy or reuse them without permission, except where
              permitted by law.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-2">
              8. Third-Party Services
            </h2>
            <p>
              PDFLunaro may rely on third-party services, including website
              hosting providers. Their services are subject to their own
              terms and policies. We are not responsible for services operated
              independently by third parties.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-2">
              9. Limitation of Liability
            </h2>
            <p>
              To the extent permitted by applicable law, PDFLunaro is not
              responsible for losses arising from the use of the website,
              including file corruption, processing errors, temporary
              unavailability or loss of data. Nothing in these terms excludes
              liability that cannot legally be excluded.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-2">
              10. Changes to These Terms
            </h2>
            <p>
              We may update these Terms & Conditions as our website develops.
              Updated terms will be published on this page with a revised
              update date.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-2">
              11. Contact Us
            </h2>
            <p>
              If you have questions about these terms, contact us at:
            </p>
            <a
              href="mailto:pdflunaro@gmail.com"
              className="text-purple-400 hover:underline"
            >
              pdflunaro@gmail.com
            </a>
          </div>
        </section>

        <footer className="border-t border-white/10 mt-16 pt-6 text-sm text-gray-500">
          © 2026 PDFLunaro. All rights reserved.
        </footer>
      </div>
    </main>
  );
}