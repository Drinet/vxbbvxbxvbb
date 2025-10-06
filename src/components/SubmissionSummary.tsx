import { CheckCircle2, FileText, Layers, MessageSquare } from 'lucide-react';

interface SubmissionSummaryProps {
  pages: Array<{ pageName: string; imageData: string }>;
  onSubmit: () => void;
  onCancel: () => void;
}

export function SubmissionSummary({ pages, onSubmit, onCancel }: SubmissionSummaryProps) {
  const pagesWithContent = pages.filter(p => p.imageData);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-gradient-to-br from-[#0C0F1A] to-[#1A1F2E] rounded-3xl shadow-2xl max-w-2xl w-full border border-teal/20 max-h-[90vh] overflow-y-auto">
        <div className="p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-teal/20 mb-4">
              <CheckCircle2 className="w-8 h-8 text-teal" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">Ready to Submit?</h2>
            <p className="text-gray-300">Review your sketch before we start building</p>
          </div>

          <div className="space-y-4 mb-8">
            <div className="bg-gray-800/50 rounded-xl border border-gray-700/50 p-5">
              <div className="flex items-center gap-3 mb-3">
                <Layers className="w-5 h-5 text-teal" />
                <h3 className="text-white font-semibold">Your Sketch</h3>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-300">Pages created:</span>
                  <span className="text-white font-semibold">{pagesWithContent.length}</span>
                </div>
                <div className="text-sm text-gray-400">
                  {pagesWithContent.map((page, i) => (
                    <div key={i} className="py-1">• {page.pageName}</div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-gray-800/50 rounded-xl border border-gray-700/50 p-5">
              <div className="flex items-center gap-3 mb-3">
                <FileText className="w-5 h-5 text-orange" />
                <h3 className="text-white font-semibold">Preview Thumbnails</h3>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {pagesWithContent.slice(0, 4).map((page, i) => (
                  <div key={i} className="relative">
                    <img
                      src={page.imageData}
                      alt={page.pageName}
                      className="w-full h-24 object-cover rounded-lg border border-gray-600"
                    />
                    <div className="absolute bottom-1 left-1 right-1 bg-black/70 backdrop-blur-sm rounded px-2 py-1 text-xs text-white truncate">
                      {page.pageName}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gray-800/50 rounded-xl border border-gray-700/50 p-5">
              <div className="flex items-center gap-3 mb-3">
                <MessageSquare className="w-5 h-5 text-teal" />
                <h3 className="text-white font-semibold">What Happens Next?</h3>
              </div>
              <ul className="space-y-2 text-sm text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-teal mt-0.5">✓</span>
                  <span>We'll review your sketch within 24 hours</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-teal mt-0.5">✓</span>
                  <span>Our team will email you if we need any clarifications</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-teal mt-0.5">✓</span>
                  <span>Your website will be ready within 2-5 days</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={onCancel}
              className="flex-1 px-6 py-3 rounded-xl bg-gray-800 text-gray-300 font-semibold hover:bg-gray-700 transition-all border border-gray-700"
            >
              Go Back
            </button>
            <button
              onClick={onSubmit}
              className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-teal to-teal/90 text-white font-semibold hover:shadow-lg hover:shadow-teal/50 transition-all hover:scale-105"
            >
              Submit My Sketch
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
