import { useState, FormEvent, useEffect } from 'react';
import { useLocation, useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle, Upload, Loader, Lightbulb } from 'lucide-react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { SketchCanvas } from '../components/SketchCanvas';
import { supabase } from '../lib/supabase';

export function Order() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedTemplate = location.state?.template;
  const canvasPagesFromDraw = location.state?.canvasPages;
  const selectedPackageFromDraw = location.state?.selectedPackage;

  const paymentSuccess = searchParams.get('success') === 'true';
  const paymentCanceled = searchParams.get('canceled') === 'true';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    package: selectedPackageFromDraw || 'basic',
    hosting: false,
    description: preselectedTemplate ? `I'd like to use the ${preselectedTemplate} template. ` : (canvasPagesFromDraw ? 'I have drawn my site design in the canvas.' : ''),
    domain: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [canvasPages, setCanvasPages] = useState<Array<{ pageNumber: number; imageData: string; pageName: string }>>(canvasPagesFromDraw || []);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  useEffect(() => {
    if (paymentCanceled) {
      setError('Payment was canceled. Please try again or contact us if you need help.');
    }
    if (paymentSuccess) {
      setSuccess(true);
    }
  }, [paymentSuccess, paymentCanceled]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const orderId = `ORDER-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

      const { data: orderData, error: insertError } = await supabase.from('orders').insert([
        {
          order_id: orderId,
          name: formData.name,
          email: formData.email,
          package: formData.package,
          hosting: formData.hosting,
          description: formData.description,
          domain: formData.domain || null,
        },
      ]).select().maybeSingle();

      if (insertError) {
        console.error('Database insert error:', insertError);
        throw insertError;
      }

      if (!orderData) {
        throw new Error('Order data not returned from database');
      }

      const canvasPagesData = [];
      const uploadedFilesData = [];

      if (uploadedFiles.length > 0) {
        for (const file of uploadedFiles) {
          const fileName = `${orderId}/uploads/${file.name}`;
          const { data: uploadData, error: uploadError } = await supabase.storage
            .from('canvas-images')
            .upload(fileName, file, {
              contentType: file.type,
              upsert: true
            });

          if (uploadError) {
            console.error('File upload error:', uploadError);
            throw new Error(`Failed to upload ${file.name}: ${uploadError.message}`);
          }

          const { data: publicUrlData } = supabase.storage
            .from('canvas-images')
            .getPublicUrl(fileName);

          uploadedFilesData.push({
            fileName: file.name,
            fileUrl: publicUrlData.publicUrl,
            fileType: file.type,
          });
        }
      }

      if (canvasPages.length > 0) {
        for (const page of canvasPages.filter(p => p.imageData)) {
          const base64Data = page.imageData.split(',')[1];
          const byteCharacters = atob(base64Data);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          const blob = new Blob([byteArray], { type: 'image/png' });

          const fileName = `${orderId}/page-${page.pageNumber}.png`;
          const { data: uploadData, error: uploadError } = await supabase.storage
            .from('canvas-images')
            .upload(fileName, blob, {
              contentType: 'image/png',
              upsert: true
            });

          if (uploadError) {
            console.error('Image upload error:', uploadError);
            throw new Error(`Failed to upload image: ${uploadError.message}`);
          }

          const { data: publicUrlData } = supabase.storage
            .from('canvas-images')
            .getPublicUrl(fileName);

          canvasPagesData.push({
            order_id: orderData.id,
            pageNumber: page.pageNumber,
            imagePath: publicUrlData.publicUrl,
            pageName: page.pageName,
          });
        }

        if (canvasPagesData.length > 0) {
          const { error: canvasError } = await supabase.from('canvas_pages').insert(
            canvasPagesData.map(page => ({
              order_id: page.order_id,
              page_number: page.pageNumber,
              page_name: page.pageName || null,
              image_path: page.imagePath,
            }))
          );

          if (canvasError) {
            console.error('Canvas pages insert error:', canvasError);
            throw new Error(`Failed to save canvas pages: ${canvasError.message}`);
          }
        }
      }

      const emailApiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-order-email`;
      const emailResponse = await fetch(emailApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          package: formData.package,
          hosting: formData.hosting,
          description: formData.description,
          domain: formData.domain,
          orderId: orderId,
          canvasPages: canvasPagesData,
          uploadedFiles: uploadedFilesData,
        }),
      });

      if (!emailResponse.ok) {
        const errorText = await emailResponse.text();
        console.error('Email send error status:', emailResponse.status);
        console.error('Email send error:', errorText);
        throw new Error(`Failed to send email notification: ${errorText}`);
      }

      const emailResult = await emailResponse.json();
      console.log('Email sent successfully:', emailResult);

      setSuccess(true);

    } catch (err: any) {
      console.error('Error submitting order:', err);
      const errorMessage = err.message || 'Failed to submit order. Please try again or contact us directly.';
      setError(errorMessage);
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-white font-body">
        <Header />
        <main className="pt-20 pb-32">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="bg-teal/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-teal" />
            </div>
            <h1 className="font-heading font-bold text-4xl text-navy mb-4">Payment Successful!</h1>
            <p className="text-lg text-gray-600 mb-4">
              Thank you for your order! We've received your payment and will start working on your website.
            </p>
            <p className="text-gray-500">
              Check your email at <span className="font-semibold">{formData.email}</span> for order confirmation and next steps.
            </p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-body">
      <Header />

      <main className="pt-20 pb-32">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="font-heading font-bold text-5xl text-navy mb-4">Order Your Website</h1>
            <p className="text-lg text-gray-600">
              Fill out the form below and we'll get started on your custom website
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <form onSubmit={handleSubmit} className="bg-warmgray rounded-2xl p-8 border border-gray-200">
                <div className="space-y-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-semibold text-navy mb-2">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      id="name"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent"
                      placeholder="John Doe"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-navy mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent"
                      placeholder="john@example.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-navy mb-3">
                      Choose Package *
                    </label>
                    <div className="space-y-3">
                      <label className="flex items-start gap-3 p-4 border-2 border-gray-300 rounded-lg cursor-pointer hover:border-teal transition-colors">
                        <input
                          type="radio"
                          name="package"
                          value="basic"
                          checked={formData.package === 'basic'}
                          onChange={(e) => setFormData({ ...formData, package: e.target.value })}
                          className="mt-1 text-teal focus:ring-teal"
                        />
                        <div className="flex-1">
                          <div className="font-semibold text-navy">Basic - <span className="line-through opacity-60">50</span> 42</div>
                          <div className="text-sm text-gray-600">One-page landing, 2–3 day delivery</div>
                        </div>
                      </label>

                      <label className="flex items-start gap-3 p-4 border-2 border-gray-300 rounded-lg cursor-pointer hover:border-teal transition-colors">
                        <input
                          type="radio"
                          name="package"
                          value="standard"
                          checked={formData.package === 'standard'}
                          onChange={(e) => setFormData({ ...formData, package: e.target.value })}
                          className="mt-1 text-teal focus:ring-teal"
                        />
                        <div className="flex-1">
                          <div className="font-semibold text-navy">Standard - <span className="line-through opacity-60">80</span> 68</div>
                          <div className="text-sm text-gray-600">Up to 7 pages, 2–5 day delivery</div>
                        </div>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="flex items-start gap-3 p-4 bg-white border border-gray-300 rounded-lg cursor-pointer hover:border-teal transition-colors">
                      <input
                        type="checkbox"
                        checked={formData.hosting}
                        onChange={(e) => setFormData({ ...formData, hosting: e.target.checked })}
                        className="mt-1 text-teal focus:ring-teal"
                      />
                      <div className="flex-1">
                        <div className="font-semibold text-navy">Add Hosting - $14/month</div>
                        <div className="text-sm text-gray-600">We'll host and maintain your site for you</div>
                      </div>
                    </label>
                  </div>

                  <div>
                    <label htmlFor="description" className="block text-sm font-semibold text-navy mb-2">
                      Project Description *
                    </label>
                    <textarea
                      id="description"
                      required
                      rows={6}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent"
                      placeholder="Tell us about your website... What's it for? What pages do you need? What's your style? Include any specific requirements."
                    />
                    <p className="text-sm text-gray-500 mt-2">
                      Be as detailed as possible. Include colors, fonts, examples of sites you like, etc.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="domain" className="block text-sm font-semibold text-navy mb-2">
                      Preferred Domain (optional)
                    </label>
                    <input
                      type="text"
                      id="domain"
                      value={formData.domain}
                      onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent"
                      placeholder="mywebsite.com"
                    />
                    <p className="text-sm text-gray-500 mt-2">
                      If you have a domain in mind, let us know
                    </p>
                  </div>

                  <div className="space-y-4">
                    {canvasPages.length > 0 && canvasPages.some(p => p.imageData) ? (
                      <div className="bg-gradient-to-r from-teal/10 to-green/10 border-2 border-teal rounded-xl p-6">
                        <div className="flex items-start gap-3 mb-4">
                          <CheckCircle className="w-6 h-6 text-teal flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <h4 className="font-semibold text-navy text-lg mb-2">Your Design Sketches</h4>
                            <p className="text-sm text-gray-600 mb-4">
                              We received {canvasPages.filter(p => p.imageData).length} page(s) from your canvas!
                            </p>
                            <div className="grid grid-cols-1 gap-4">
                              {canvasPages.filter(p => p.imageData).map((page, idx) => (
                                <div key={idx} className="bg-white rounded-lg p-4 border border-gray-200">
                                  <p className="text-sm font-semibold text-navy mb-2">
                                    Page {page.pageNumber}: {page.pageName}
                                  </p>
                                  <div className="bg-gray-50 rounded-lg overflow-hidden border border-gray-200">
                                    <img
                                      src={page.imageData}
                                      alt={`${page.pageName} sketch`}
                                      className="w-full h-auto"
                                      style={{ maxHeight: '400px', objectFit: 'contain' }}
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={() => navigate('/draw', { state: { canvasPages } })}
                              className="mt-4 bg-teal text-white px-6 py-2 rounded-lg font-semibold hover:bg-teal/90 transition-colors text-sm"
                            >
                              Edit in Canvas
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-gradient-to-r from-teal/10 to-orange/10 border-2 border-teal/30 rounded-xl p-6">
                        <div className="flex items-start gap-3 mb-4">
                          <Lightbulb className="w-6 h-6 text-teal flex-shrink-0 mt-0.5" />
                          <div>
                            <h4 className="font-semibold text-navy text-lg mb-2">Visualize Your Design</h4>
                            <p className="text-sm text-gray-600 mb-3">
                              Draw a quick sketch of how you want your website to look. This helps us understand your vision better!
                            </p>
                            <button
                              type="button"
                              onClick={() => navigate('/draw')}
                              className="bg-teal text-white px-6 py-2 rounded-lg font-semibold hover:bg-teal/90 transition-colors text-sm"
                            >
                              Open Canvas
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-start gap-3 mb-3">
                        <Upload className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <h4 className="font-semibold text-navy mb-1">Upload Logos or Images</h4>
                          <p className="text-sm text-gray-600 mb-3">
                            Upload any logos, images, or design assets you want to include.
                          </p>
                          <input
                            type="file"
                            multiple
                            accept="image/*,.pdf,.svg"
                            onChange={(e) => {
                              if (e.target.files) {
                                setUploadedFiles(Array.from(e.target.files));
                              }
                            }}
                            className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 file:cursor-pointer"
                          />
                          {uploadedFiles.length > 0 && (
                            <div className="mt-3 space-y-1">
                              {uploadedFiles.map((file, idx) => (
                                <div key={idx} className="flex items-center justify-between text-sm text-gray-700 bg-white px-3 py-2 rounded">
                                  <span className="truncate">{file.name}</span>
                                  <span className="text-xs text-gray-500 ml-2">{(file.size / 1024).toFixed(1)} KB</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <p className="text-red-700 text-sm">{error}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-orange text-white px-8 py-4 rounded-lg font-semibold hover:bg-orange/90 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader className="w-5 h-5 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      'Submit Order'
                    )}
                  </button>

                  <p className="text-sm text-gray-500 text-center">
                    By submitting, you agree to our{' '}
                    <a href="/terms" className="text-teal hover:underline">
                      Terms of Service
                    </a>
                  </p>
                </div>
              </form>
            </div>

            <div className="lg:col-span-1">
              <div className="bg-navy rounded-2xl p-8 text-white sticky top-24">
                <h3 className="font-heading font-bold text-2xl mb-6">What Happens Next?</h3>
                <ol className="space-y-6">
                  <li className="flex gap-4">
                    <div className="bg-teal rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 font-bold">
                      1
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Submit Order</h4>
                      <p className="text-gray-300 text-sm">Fill out this form with your requirements</p>
                    </div>
                  </li>
                  <li className="flex gap-4">
                    <div className="bg-teal rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 font-bold">
                      2
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Get Payment Link</h4>
                      <p className="text-gray-300 text-sm">We'll email you a secure payment link</p>
                    </div>
                  </li>
                  <li className="flex gap-4">
                    <div className="bg-teal rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 font-bold">
                      3
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">We Build</h4>
                      <p className="text-gray-300 text-sm">Your site is crafted in 2–5 days</p>
                    </div>
                  </li>
                  <li className="flex gap-4">
                    <div className="bg-teal rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 font-bold">
                      4
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Delivery</h4>
                      <p className="text-gray-300 text-sm">Receive your site + 1 free revision</p>
                    </div>
                  </li>
                </ol>

                <div className="mt-8 pt-6 border-t border-white/20">
                  <p className="text-sm text-gray-300">
                    Questions?{' '}
                    <a href="mailto:hello@sitesprint.app" className="text-teal hover:underline">
                      Email us
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
