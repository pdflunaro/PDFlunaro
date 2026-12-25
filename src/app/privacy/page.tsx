
export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-[#080817] text-white px-6 py-16">
      <div className="max-w-3xl mx-auto">
        <a href="/" className="text-purple-400 hover:text-purple-300">
          ← Back to PDFLunaro
        </a>

        <h1 className="text-4xl font-bold mt-10 mb-4">
          Privacy Policy
        </h1>

        <p className="text-gray-400 mb-10">
          Last updated: December 25, 2026
        </p>

        <section className="space-y-8 text-gray-300 leading-7">
          <div>
            <h2 className="text-xl font-semibold text-white mb-2">
              1. Introduction
            </h2>
            <p>
              Welcome to PDFLunaro. We respect your privacy and are committed
              to explaining how information is handled when you use our website.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-2">
              2. PDF File Processing
            </h2>
            <p>
              Our PDF tools are designed to process selected files directly
              in your browser. The files you select are processed locally
              on your device by the website's JavaScript code.
            </p>
            <p className="mt-2">
              We do not intentionally upload your selected PDF or image files
              to our own application server for these browser-based tools.
              However, your browser still communicates with our hosting
              provider to load the website and its resources.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-2">
              3. Information We May Collect
            </h2>
            <p>
              Our hosting provider may process technical information such as
              IP addresses, browser details, request information and security
              logs to deliver and protect the website.
            </p>
            <p className="mt-2">
              If we introduce analytics, contact forms, advertising or other
              third-party services, those services may process additional
              information. We will update this policy when our practices change.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-2">
              4. Cookies
            </h2>
            <p>
              PDFLunaro does not intentionally use advertising or analytics
              cookies at this time. Our hosting provider or other essential
              services may use technologies required for security and delivery.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-2">
              5. Third-Party Services
            </h2>
            <p>
              Our website is hosted by Cloudflare. Your browser may also
              request resources from third-party services used by our tools.
              Those providers handle information according to their own
              privacy policies.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-2">
              6. Data Security
            </h2>
            <p>
              We use browser-based processing for our PDF tools to reduce
              the need to transmit your selected documents. No website or
              internet transmission can be guaranteed completely secure.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-2">
              7. Children's Privacy
            </h2>
            <p>
              PDFLunaro is a general-purpose document utility website.
              We do not knowingly collect personal information from children
              through a dedicated registration system.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-2">
              8. Changes to This Policy
            </h2>
            <p>
              We may update this Privacy Policy as our website and services
              develop. The latest version will be published on this page.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white mb-2">
              9. Contact Us
            </h2>
            <p>
              For privacy-related questions, contact us at:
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
