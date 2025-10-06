import { useState, useEffect } from 'react';
import { Palette, Clock, CheckCircle, ArrowRight, Code, Upload, Rocket, DollarSign, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { TemplatePreview } from '../components/TemplatePreview';

export function Home() {
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [line3, setLine3] = useState('');
  const [animationComplete, setAnimationComplete] = useState(false);
  const [tagline, setTagline] = useState('');

  useEffect(() => {
    const sequence = [
      { line1: 'WE', line2: '', line3: '', delay: 0 },
      { line1: 'WE', line2: 'CREATE', line3: '', delay: 660 },
      { line1: 'WE', line2: 'CREATE', line3: 'FOR', delay: 660 },
      { line1: 'WE', line2: 'CREATE', line3: 'FOR PORTFOLIOS', delay: 250 },
      { line1: 'WE', line2: 'CREATE', line3: 'FOR COMMUNITIES', delay: 250 },
      { line1: 'WE', line2: 'CREATE', line3: 'FOR RESTAURANTS', delay: 250 },
      { line1: 'WE', line2: 'CREATE', line3: 'FOR BLOGS', delay: 250 },
      { line1: 'WE', line2: 'CREATE', line3: 'FOR COMMUNITIES', delay: 250 },
      { line1: 'WE', line2: 'CREATE', line3: 'FOR ENTREPRENEURS', delay: 250 },
      { line1: 'WE', line2: 'CREATE', line3: 'FOR EVERYONE', delay: 250 }
    ];

    let timeoutId: number;
    let currentIndex = 0;

    const animate = () => {
      if (currentIndex < sequence.length) {
        const currentDelay = sequence[currentIndex].delay;

        timeoutId = setTimeout(() => {
          setLine1(sequence[currentIndex].line1);
          setLine2(sequence[currentIndex].line2);
          setLine3(sequence[currentIndex].line3);

          currentIndex++;

          if (currentIndex >= sequence.length) {
            setAnimationComplete(true);
            typeTagline();
          } else {
            animate();
          }
        }, currentDelay) as unknown as number;
      }
    };

    const typeTagline = () => {
      const fullTagline = 'Fast, affordable, and clean websites for small businesses,\nfreelancers, and personal brands.';
      let charIndex = 0;

      const typeChar = () => {
        if (charIndex < fullTagline.length) {
          setTagline(fullTagline.substring(0, charIndex + 1));
          charIndex++;
          setTimeout(typeChar, 30);
        }
      };

      setTimeout(typeChar, 500);
    };

    setTimeout(() => animate(), 100);

    return () => clearTimeout(timeoutId);
  }, []);

  return (
    <div className="min-h-screen bg-white font-body">
      <Header />

      <main>
        <section className="relative overflow-hidden bg-gradient-to-br from-warmgray via-white to-teal/10 pt-20 pb-24 sm:pt-24 sm:pb-32 md:pt-28 md:pb-40 min-h-[500px] sm:min-h-[600px]">
          <div className="absolute -top-12 -left-16 w-[350px] h-[300px] sm:w-[550px] sm:h-[450px] bg-gradient-to-br from-teal/25 via-orange/15 to-navy/25 blur-3xl rounded-full"></div>
          <div className="absolute top-20 left-10 w-48 h-48 sm:w-80 sm:h-80 bg-teal/15 rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-64 h-64 sm:w-96 sm:h-96 bg-orange/15 rounded-full blur-3xl"></div>
          <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12 h-full">
            <div className="flex items-start justify-between gap-12 h-full">
              <div className="flex-shrink-0 pt-4 sm:pt-8 max-w-4xl">
                <div className="relative">
                  <h1 className="relative font-black text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl tracking-tight leading-[1.1]" style={{ fontFamily: 'Arial Black, sans-serif' }}>
                    <div className="bg-gradient-to-r from-navy via-teal to-orange bg-clip-text text-transparent">
                      {line1}
                    </div>
                    {line2 && (
                      <div className="bg-gradient-to-r from-navy via-teal to-orange bg-clip-text text-transparent">
                        {line2}
                      </div>
                    )}
                    {line3 && (
                      <div className="bg-gradient-to-r from-orange via-teal to-navy bg-clip-text text-transparent">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <span className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl whitespace-nowrap">{line3}</span>
                          {animationComplete && <Star className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 lg:w-14 lg:h-14 fill-orange text-orange flex-shrink-0" />}
                        </div>
                      </div>
                    )}
                    {tagline && (
                      <div className="mt-6 sm:mt-8 text-base sm:text-xl md:text-2xl text-gray-700 font-medium max-w-2xl leading-relaxed whitespace-pre-line">
                        {tagline}
                      </div>
                    )}
                  </h1>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={`py-20 bg-white transition-opacity duration-1000 ${animationComplete ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
          <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex items-center gap-2 bg-teal/15 text-teal px-4 py-2 rounded-full mb-6 border border-teal/30">
                  <span className="text-sm font-semibold">Clean, responsive, modern.</span>
                </div>
                <h2 className="font-heading font-bold text-4xl sm:text-5xl lg:text-6xl text-navy mb-6 leading-tight">
                  Get a custom website in 2–5 days
                </h2>
                <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                  Tell us what you want. We'll build it fast and deliver working code you can host or we can host for you.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link
                    to="/draw"
                    className="group bg-gradient-to-r from-orange via-coral to-orange text-white px-8 py-4 rounded-lg font-semibold hover:shadow-2xl hover:scale-105 shadow-lg inline-flex items-center justify-center gap-2 transition-all duration-300 relative overflow-hidden"
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      Draw Your Site
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-orange/80 to-coral/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </Link>
                  <Link
                    to="/templates"
                    className="bg-white text-navy px-8 py-4 rounded-lg font-semibold hover:bg-gray-50 border-2 border-navy inline-flex items-center justify-center"
                  >
                    See templates
                  </Link>
                </div>
              </div>
              <div className="relative">
                <div className="bg-gradient-to-br from-teal/10 to-orange/10 rounded-3xl p-8 border-2 border-teal/20">
                  <div className="bg-white rounded-2xl p-8 shadow-xl">
                    <div className="text-center mb-6">
                      <p className="text-sm text-gray-500 uppercase tracking-wider mb-2">Starting at</p>
                      <div className="flex items-center justify-center gap-3">
                        <span className="text-3xl font-bold text-gray-400 line-through">50</span>
                        <span className="text-6xl font-bold text-teal">42</span>
                      </div>
                      <p className="text-gray-500 mt-2">one-time payment</p>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 text-gray-600">
                        <CheckCircle className="w-5 h-5 text-teal flex-shrink-0" />
                        <span>Responsive & mobile-first</span>
                      </div>
                      <div className="flex items-center gap-3 text-gray-600">
                        <CheckCircle className="w-5 h-5 text-teal flex-shrink-0" />
                        <span>Fast 2-5 day delivery</span>
                      </div>
                      <div className="flex items-center gap-3 text-gray-600">
                        <CheckCircle className="w-5 h-5 text-teal flex-shrink-0" />
                        <span>One free revision included</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 bg-white">
          <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12">
            <div className="text-center mb-16">
              <h2 className="font-heading font-bold text-4xl sm:text-5xl text-navy mb-4">
                How It Works
              </h2>
              <p className="text-lg text-gray-500 max-w-2xl mx-auto">
                Three simple steps to your new website
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              <div className="text-center">
                <div className="bg-teal/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Upload className="w-8 h-8 text-teal" />
                </div>
                <h3 className="font-heading font-semibold text-xl text-navy mb-3">Tell us what you want</h3>
                <p className="text-gray-600 leading-relaxed">
                  Fill a short form and upload logos, images, or a sketch.
                </p>
              </div>

              <div className="text-center">
                <div className="bg-orange/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Code className="w-8 h-8 text-orange" />
                </div>
                <h3 className="font-heading font-semibold text-xl text-navy mb-3">We build it fast</h3>
                <p className="text-gray-600 leading-relaxed">
                  We craft a clean, responsive site by hand with expert polish.
                </p>
              </div>

              <div className="text-center">
                <div className="bg-navy/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Rocket className="w-8 h-8 text-navy" />
                </div>
                <h3 className="font-heading font-semibold text-xl text-navy mb-3">You get the site</h3>
                <p className="text-gray-600 leading-relaxed">
                  ZIP download or live site on your own domain. Free 1 revision.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 bg-warmgray">
          <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12">
            <div className="text-center mb-16">
              <h2 className="font-heading font-bold text-4xl sm:text-5xl text-navy mb-4">
                Why Choose SiteSprint?
              </h2>
              <p className="text-lg text-gray-500 max-w-2xl mx-auto">
                We combine speed, quality, and affordability to deliver exceptional websites
              </p>
            </div>
            <div className="grid md:grid-cols-4 gap-8">
              <div className="group bg-white rounded-2xl p-8 hover:shadow-xl transition-all duration-300 border border-gray-100">
                <div className="bg-teal/10 w-14 h-14 rounded-xl flex items-center justify-center mb-6 group-hover:bg-teal group-hover:scale-110 transition-all duration-300">
                  <Clock className="w-7 h-7 text-teal group-hover:text-white transition-colors" />
                </div>
                <h3 className="font-heading font-semibold text-xl text-navy mb-3">Fast delivery</h3>
                <p className="text-gray-600 leading-relaxed text-sm">
                  2–5 day turnaround
                </p>
              </div>

              <div className="group bg-white rounded-2xl p-8 hover:shadow-xl transition-all duration-300 border border-gray-100">
                <div className="bg-orange/10 w-14 h-14 rounded-xl flex items-center justify-center mb-6 group-hover:bg-orange group-hover:scale-110 transition-all duration-300">
                  <Code className="w-7 h-7 text-orange group-hover:text-white transition-colors" />
                </div>
                <h3 className="font-heading font-semibold text-xl text-navy mb-3">Real code</h3>
                <p className="text-gray-600 leading-relaxed text-sm">
                  Next.js + Tailwind CSS. Deploy anywhere.
                </p>
              </div>

              <div className="group bg-white rounded-2xl p-8 hover:shadow-xl transition-all duration-300 border border-gray-100">
                <div className="bg-navy/10 w-14 h-14 rounded-xl flex items-center justify-center mb-6 group-hover:bg-navy group-hover:scale-110 transition-all duration-300">
                  <DollarSign className="w-7 h-7 text-navy group-hover:text-white transition-colors" />
                </div>
                <h3 className="font-heading font-semibold text-xl text-navy mb-3">Affordable</h3>
                <p className="text-gray-600 leading-relaxed text-sm">
                  42 / 68 packages
                </p>
              </div>

              <div className="group bg-white rounded-2xl p-8 hover:shadow-xl transition-all duration-300 border border-gray-100">
                <div className="bg-teal/10 w-14 h-14 rounded-xl flex items-center justify-center mb-6 group-hover:bg-teal group-hover:scale-110 transition-all duration-300">
                  <Palette className="w-7 h-7 text-teal group-hover:text-white transition-colors" />
                </div>
                <h3 className="font-heading font-semibold text-xl text-navy mb-3">Quality control</h3>
                <p className="text-gray-600 leading-relaxed text-sm">
                  Manual finishing by a developer
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 bg-white">
          <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12">
            <div className="text-center mb-16">
              <h2 className="font-heading font-bold text-4xl sm:text-5xl text-navy mb-4">
                Simple, Transparent Pricing
              </h2>
              <p className="text-lg text-gray-500 max-w-2xl mx-auto">
                Choose the package that fits your needs
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <div className="bg-white rounded-2xl p-8 border-2 border-gray-200 hover:border-teal transition-all duration-300">
                <h3 className="font-heading font-bold text-2xl text-navy mb-2">Basic</h3>
                <div className="mb-6">
                  <span className="text-3xl font-bold text-gray-400 line-through mr-3">50</span>
                  <span className="text-5xl font-bold text-teal">42</span>
                  <span className="text-gray-500 ml-2">one-time</span>
                </div>
                <ul className="space-y-4 mb-8">
                  <li className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-teal flex-shrink-0 mt-0.5" />
                    <span className="text-gray-600">One-page landing (Hero, About, Services, Contact)</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-teal flex-shrink-0 mt-0.5" />
                    <span className="text-gray-600">Responsive & mobile-first</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-teal flex-shrink-0 mt-0.5" />
                    <span className="text-gray-600">Smooth animations</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-teal flex-shrink-0 mt-0.5" />
                    <span className="text-gray-600">2–3 day delivery</span>
                  </li>
                </ul>
                <Link
                  to="/order"
                  className="block text-center bg-gray-100 text-navy px-6 py-3 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                >
                  Order Basic
                </Link>
              </div>

              <div className="bg-teal rounded-2xl p-8 border-2 border-teal relative shadow-2xl transform md:scale-105">
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-orange text-white px-4 py-1 rounded-full text-sm font-semibold">
                  Most Popular
                </div>
                <h3 className="font-heading font-bold text-2xl text-white mb-2">Standard</h3>
                <div className="mb-6">
                  <span className="text-3xl font-bold text-white/60 line-through mr-3">80</span>
                  <span className="text-5xl font-bold text-white">68</span>
                  <span className="text-white/80 ml-2">one-time</span>
                </div>
                <ul className="space-y-4 mb-8">
                  <li className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-white flex-shrink-0 mt-0.5" />
                    <span className="text-white">Up to 7 pages (Landing + About + Services/Gallery + Contact + More)</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-white flex-shrink-0 mt-0.5" />
                    <span className="text-white">Logo integration</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-white flex-shrink-0 mt-0.5" />
                    <span className="text-white">Smooth animations</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-white flex-shrink-0 mt-0.5" />
                    <span className="text-white">Contact form + setup instructions</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-white flex-shrink-0 mt-0.5" />
                    <span className="text-white">2–5 day delivery</span>
                  </li>
                </ul>
                <Link
                  to="/order"
                  className="block text-center bg-orange text-white px-6 py-3 rounded-lg font-semibold hover:bg-orange/90 transition-colors shadow-lg"
                >
                  Order Standard
                </Link>
              </div>
            </div>
            <p className="text-center text-gray-500 mt-8">
              + $14/month optional hosting — or download the ZIP and host yourself.
            </p>
          </div>
        </section>

        <section className="py-20 bg-gradient-to-br from-warmgray to-white">
          <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12">
            <div className="text-center mb-16">
              <h2 className="font-heading font-bold text-4xl sm:text-5xl text-navy mb-4">
                Starter Templates
              </h2>
              <p className="text-lg text-gray-500 max-w-2xl mx-auto">
                Choose from our curated collection of professional designs
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              <div className="bg-white rounded-xl overflow-hidden border border-gray-200 hover:shadow-xl transition-all duration-300">
                <div className="h-48 flex items-center justify-center bg-gray-50 p-4">
                  <TemplatePreview type="minimal" />
                </div>
                <div className="p-6">
                  <h3 className="font-heading font-semibold text-xl text-navy mb-2">Minimal</h3>
                  <p className="text-gray-600 text-sm mb-4">Text-first, simple blocks</p>
                  <Link
                    to="/templates"
                    className="block text-center text-teal font-semibold hover:underline"
                  >
                    View details →
                  </Link>
                </div>
              </div>

              <div className="bg-white rounded-xl overflow-hidden border border-gray-200 hover:shadow-xl transition-all duration-300">
                <div className="h-48 flex items-center justify-center bg-gray-50 p-4">
                  <TemplatePreview type="photo-forward" />
                </div>
                <div className="p-6">
                  <h3 className="font-heading font-semibold text-xl text-navy mb-2">Photo-forward</h3>
                  <p className="text-gray-600 text-sm mb-4">Big hero image, gallery</p>
                  <Link
                    to="/templates"
                    className="block text-center text-teal font-semibold hover:underline"
                  >
                    View details →
                  </Link>
                </div>
              </div>

              <div className="bg-white rounded-xl overflow-hidden border border-gray-200 hover:shadow-xl transition-all duration-300">
                <div className="h-48 flex items-center justify-center bg-gray-50 p-4">
                  <TemplatePreview type="conversion" />
                </div>
                <div className="p-6">
                  <h3 className="font-heading font-semibold text-xl text-navy mb-2">Conversion</h3>
                  <p className="text-gray-600 text-sm mb-4">Pricing cards, email capture</p>
                  <Link
                    to="/templates"
                    className="block text-center text-teal font-semibold hover:underline"
                  >
                    View details →
                  </Link>
                </div>
              </div>
            </div>
            <div className="text-center mt-8">
              <Link
                to="/templates"
                className="inline-flex items-center gap-2 text-navy font-semibold hover:text-teal transition-colors"
              >
                View all templates
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </section>

        <section className="py-16 bg-white border-y border-gray-100">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-warmgray rounded-2xl p-8 md:p-12 text-center">
              <blockquote className="mb-6">
                <p className="text-xl text-gray-700 italic leading-relaxed mb-4">
                  "Fast, clean, and exactly what I wanted. My site looked professional and was delivered quickly."
                </p>
                <footer className="text-gray-600 font-medium">
                  — Anna, freelance photographer
                </footer>
              </blockquote>
            </div>
          </div>
        </section>

        <section className="py-16 bg-warmgray">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="font-heading font-bold text-3xl text-navy mb-4">
                Quick Questions
              </h2>
            </div>
            <div className="space-y-6">
              <div className="bg-white rounded-xl p-6 border border-gray-200">
                <h3 className="font-semibold text-navy mb-2">How do I pay?</h3>
                <p className="text-gray-600">
                  After you submit the order we'll send payment instructions (Stripe link).
                </p>
              </div>
              <div className="bg-white rounded-xl p-6 border border-gray-200">
                <h3 className="font-semibold text-navy mb-2">Can you host it?</h3>
                <p className="text-gray-600">
                  Yes — $14/month optional. We can also provide the ZIP.
                </p>
              </div>
            </div>
            <div className="text-center mt-8">
              <Link
                to="/faq"
                className="inline-flex items-center gap-2 text-navy font-semibold hover:text-teal transition-colors"
              >
                View all FAQs
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </section>

        <section className="py-20 bg-navy">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-heading font-bold text-4xl sm:text-5xl text-white mb-6">
              Ready to Launch Your Website?
            </h2>
            <p className="text-xl text-gray-300 mb-10">
              Let's build something amazing together. Get in touch today and see your vision come to life.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/draw"
                className="group bg-gradient-to-r from-orange via-coral to-orange text-white px-8 py-4 rounded-lg font-semibold hover:shadow-2xl hover:scale-105 shadow-lg inline-flex items-center justify-center gap-2 transition-all duration-300 relative overflow-hidden"
              >
                <span className="relative z-10 flex items-center gap-2">
                  Draw Your Site
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-orange/80 to-coral/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </Link>
              <a
                href="mailto:hello@sitesprint.app"
                className="bg-white/10 backdrop-blur-sm text-white px-8 py-4 rounded-lg font-semibold hover:bg-white/20 transition-all duration-200 border border-white/30 inline-flex items-center justify-center"
              >
                Contact Us
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
