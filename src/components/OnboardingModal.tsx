import { X, Pencil, Tag, Rocket } from 'lucide-react';

interface OnboardingModalProps {
  onClose: () => void;
  onShowExample: () => void;
}

export function OnboardingModal({ onClose, onShowExample }: OnboardingModalProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
      <div className="bg-gradient-to-br from-[#0C0F1A] to-[#1A1F2E] rounded-3xl shadow-2xl max-w-2xl w-full border border-teal/20 animate-scale-in">
        <div className="relative p-8">
          <button
            onClick={onClose}
            className="absolute top-6 right-6 p-2 rounded-full bg-gray-800/50 hover:bg-gray-700/50 transition-all hover:rotate-90 duration-300"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-gray-300" />
          </button>

          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-3">Welcome to Draw Your Site</h2>
            <p className="text-gray-300 text-lg">Let's get you started in three simple steps</p>
          </div>

          <div className="space-y-6 mb-8">
            <div className="flex items-start gap-4 p-4 rounded-xl bg-gray-800/50 border border-gray-700/50 hover:border-teal/30 transition-colors">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-teal/20 flex items-center justify-center">
                <Pencil className="w-6 h-6 text-teal" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-lg mb-1">1. Draw Your Layout</h3>
                <p className="text-gray-300 text-sm leading-relaxed">
                  Draw boxes and shapes for the sections you want on your site. Think headers, hero sections, image galleries, contact forms—anything you envision.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-xl bg-gray-800/50 border border-gray-700/50 hover:border-orange/30 transition-colors">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-orange/20 flex items-center justify-center">
                <Tag className="w-6 h-6 text-orange" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-lg mb-1">2. Label Each Part</h3>
                <p className="text-gray-300 text-sm leading-relaxed">
                  Use the text tool to label what each section should be. Add notes like "Hero Section," "About Us," or "Image Gallery" so we know exactly what you want.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-xl bg-gray-800/50 border border-gray-700/50 hover:border-teal/30 transition-colors">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-teal/20 flex items-center justify-center">
                <Rocket className="w-6 h-6 text-teal" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-lg mb-1">3. Submit Your Sketch</h3>
                <p className="text-gray-300 text-sm leading-relaxed">
                  When you're done, hit submit. Our team will turn your sketch into a fully functional, professional website.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={onShowExample}
              className="flex-1 px-6 py-3 rounded-xl bg-gray-800 text-gray-300 font-semibold hover:bg-gray-700 transition-all hover:scale-105 border border-gray-700"
            >
              Show Me an Example
            </button>
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-teal to-teal/90 text-white font-semibold hover:shadow-lg hover:shadow-teal/50 transition-all hover:scale-105"
            >
              Got It, Let's Start!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
