import { useRef, useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Trash2, Pencil, Eraser, Square, Circle, Minus, Plus, ChevronLeft, ChevronRight, X, Undo, ChevronDown, Paintbrush, Upload, Move, Type, Sparkles, Save, LayoutGrid as Layout } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { OnboardingModal } from '../components/OnboardingModal';
import { ColorLegend } from '../components/ColorLegend';
import { SubmissionSummary } from '../components/SubmissionSummary';
import { templates } from '../data/templates';

interface CanvasPage {
  pageNumber: number;
  imageData: string;
  pageName: string;
}

interface CanvasImage {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  src: string;
}

interface TextLabel {
  id: string;
  x: number;
  y: number;
  text: string;
  fontSize: number;
  color: string;
}

export function DrawYourSite() {
  const navigate = useNavigate();
  const location = useLocation();
  const initialPages = location.state?.canvasPages;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [context, setContext] = useState<CanvasRenderingContext2D | null>(null);
  const [tool, setTool] = useState<'pen' | 'eraser' | 'rectangle' | 'circle' | 'line' | 'fill' | 'move' | 'text'>('pen');
  const [images, setImages] = useState<CanvasImage[]>([]);
  const [textLabels, setTextLabels] = useState<TextLabel[]>([]);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [resizing, setResizing] = useState(false);
  const resizeCornerRef = useRef<string | null>(null);
  const [color, setColor] = useState('#14b8a6');
  const [customColor, setCustomColor] = useState('#14b8a6');
  const [lineWidth, setLineWidth] = useState(3);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null);
  const [canvasHeight, setCanvasHeight] = useState(1200);
  const [history, setHistory] = useState<string[]>([]);
  const [historyStep, setHistoryStep] = useState(-1);
  const [showShapesDropdown, setShowShapesDropdown] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [showSubmissionSummary, setShowSubmissionSummary] = useState(false);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [textInput, setTextInput] = useState('');
  const [showTextInput, setShowTextInput] = useState(false);
  const [textInputPos, setTextInputPos] = useState<{ x: number; y: number } | null>(null);
  const [textFontSize, setTextFontSize] = useState(24);
  const [textFontFamily, setTextFontFamily] = useState('Inter');
  const [textBold, setTextBold] = useState(false);
  const [textItalic, setTextItalic] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showHelpPanel, setShowHelpPanel] = useState(false);

  const [pages, setPages] = useState<CanvasPage[]>(initialPages && initialPages.length > 0 ? initialPages : [{ pageNumber: 1, imageData: '', pageName: 'Front Page' }]);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);

  const MAX_PAGES = 7;

  const colors = [
    { name: 'Teal (Sections)', value: '#14b8a6' },
    { name: 'Blue (Images)', value: '#3b82f6' },
    { name: 'Orange (Buttons)', value: '#fb923c' },
    { name: 'Gray (Text)', value: '#6b7280' },
    { name: 'Navy', value: '#1e3a5f' },
    { name: 'Black', value: '#000000' },
    { name: 'Red', value: '#ef4444' },
    { name: 'Green', value: '#10b981' },
    { name: 'Yellow', value: '#fbbf24' },
    { name: 'White', value: '#ffffff' },
  ];

  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem('hasSeenOnboarding');
    if (hasSeenOnboarding) {
      setShowOnboarding(false);
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = canvasHeight;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawGrid(ctx, canvas.width, canvas.height);

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    setContext(ctx);

    const currentPageData = pages[currentPageIndex]?.imageData;
    if (currentPageData) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
        const imageData = canvas.toDataURL('image/png');
        setHistory([imageData]);
        setHistoryStep(0);
      };
      img.src = currentPageData;
    } else {
      const imageData = canvas.toDataURL('image/png');
      setHistory([imageData]);
      setHistoryStep(0);
    }
  }, [canvasHeight, currentPageIndex]);

  const drawGrid = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.save();
    ctx.strokeStyle = '#E5E7EB';
    ctx.lineWidth = 0.5;
    ctx.globalAlpha = 0.5;

    const gridSize = 20;
    for (let x = 0; x <= width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    for (let y = 0; y <= height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    ctx.restore();
  };

  const saveToHistory = () => {
    const canvas = canvasRef.current;
    if (!canvas || !context) return;

    const imageData = canvas.toDataURL('image/png');
    const newHistory = history.slice(0, historyStep + 1);
    newHistory.push(imageData);

    if (newHistory.length > 50) {
      newHistory.shift();
    } else {
      setHistoryStep(prev => prev + 1);
    }

    setHistory(newHistory);
  };

  const undo = () => {
    if (historyStep <= 0 || !context || !canvasRef.current) return;

    const newStep = historyStep - 1;
    setHistoryStep(newStep);

    const canvas = canvasRef.current;
    const img = new Image();
    img.onload = () => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(img, 0, 0);
      saveCurrentPage();
    };
    img.src = history[newStep];
  };

  const saveCurrentPage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const imageData = canvas.toDataURL('image/png');

    const updatedPages = [...pages];
    updatedPages[currentPageIndex] = {
      ...updatedPages[currentPageIndex],
      imageData,
    };
    setPages(updatedPages);

    setIsAutoSaving(true);
    setLastSaved(new Date());
    setTimeout(() => setIsAutoSaving(false), 1000);
  };

  const addPage = () => {
    if (pages.length >= MAX_PAGES) return;

    saveCurrentPage();

    const newPage: CanvasPage = {
      pageNumber: pages.length + 1,
      imageData: '',
      pageName: `Page ${pages.length + 1}`,
    };

    setPages([...pages, newPage]);
    setCurrentPageIndex(pages.length);
    setHasDrawn(false);
  };

  const removePage = (index: number) => {
    if (pages.length === 1) return;

    const updatedPages = pages.filter((_, i) => i !== index).map((page, i) => ({
      ...page,
      pageNumber: i + 1,
    }));

    setPages(updatedPages);
    setCurrentPageIndex(Math.max(0, index - 1));
  };

  const goToPage = (index: number) => {
    saveCurrentPage();
    setCurrentPageIndex(index);
    setHasDrawn(pages[index]?.imageData ? true : false);
  };

  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    return { x, y };
  };

  const floodFill = (x: number, y: number, fillColor: string) => {
    const canvas = canvasRef.current;
    if (!canvas || !context) return;

    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;
    const startPos = (Math.floor(y) * canvas.width + Math.floor(x)) * 4;

    const startR = pixels[startPos];
    const startG = pixels[startPos + 1];
    const startB = pixels[startPos + 2];
    const startA = pixels[startPos + 3];

    const fillR = parseInt(fillColor.slice(1, 3), 16);
    const fillG = parseInt(fillColor.slice(3, 5), 16);
    const fillB = parseInt(fillColor.slice(5, 7), 16);

    if (startR === fillR && startG === fillG && startB === fillB) return;

    const stack: [number, number][] = [[Math.floor(x), Math.floor(y)]];
    const visited = new Set<string>();

    while (stack.length > 0) {
      const [currentX, currentY] = stack.pop()!;
      const key = `${currentX},${currentY}`;

      if (visited.has(key)) continue;
      if (currentX < 0 || currentX >= canvas.width || currentY < 0 || currentY >= canvas.height) continue;

      const pos = (currentY * canvas.width + currentX) * 4;
      const r = pixels[pos];
      const g = pixels[pos + 1];
      const b = pixels[pos + 2];
      const a = pixels[pos + 3];

      if (r !== startR || g !== startG || b !== startB || a !== startA) continue;

      visited.add(key);
      pixels[pos] = fillR;
      pixels[pos + 1] = fillG;
      pixels[pos + 2] = fillB;
      pixels[pos + 3] = 255;

      stack.push([currentX + 1, currentY]);
      stack.push([currentX - 1, currentY]);
      stack.push([currentX, currentY + 1]);
      stack.push([currentX, currentY - 1]);
    }

    context.putImageData(imageData, 0, 0);
  };

  const getResizeCorner = (x: number, y: number, img: CanvasImage): string | null => {
    const cornerSize = 20;
    if (x >= img.x + img.width - cornerSize && x <= img.x + img.width &&
        y >= img.y + img.height - cornerSize && y <= img.y + img.height) {
      return 'br';
    }
    if (x >= img.x && x <= img.x + cornerSize &&
        y >= img.y && y <= img.y + cornerSize) {
      return 'tl';
    }
    if (x >= img.x + img.width - cornerSize && x <= img.x + img.width &&
        y >= img.y && y <= img.y + cornerSize) {
      return 'tr';
    }
    if (x >= img.x && x <= img.x + cornerSize &&
        y >= img.y + img.height - cornerSize && y <= img.y + img.height) {
      return 'bl';
    }
    return null;
  };

  const handleImageClick = (x: number, y: number) => {
    for (let i = images.length - 1; i >= 0; i--) {
      const img = images[i];
      if (x >= img.x && x <= img.x + img.width && y >= img.y && y <= img.y + img.height) {
        setSelectedImageId(img.id);
        const corner = getResizeCorner(x, y, img);
        if (corner) {
          setResizing(true);
          resizeCornerRef.current = corner;
        } else {
          setDragOffset({ x: x - img.x, y: y - img.y });
        }
        return true;
      }
    }
    return false;
  };

  const redrawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !context) return;

    if (pages[currentPageIndex]?.imageData) {
      const img = new Image();
      img.onload = () => {
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.drawImage(img, 0, 0);

        images.forEach(imgData => {
          const image = new Image();
          image.onload = () => {
            context.drawImage(image, imgData.x, imgData.y, imgData.width, imgData.height);
            if (imgData.id === selectedImageId) {
              context.strokeStyle = '#0ea5e9';
              context.lineWidth = 3;
              context.strokeRect(imgData.x, imgData.y, imgData.width, imgData.height);

              const cornerSize = 15;
              context.fillStyle = '#0ea5e9';
              context.fillRect(imgData.x + imgData.width - cornerSize, imgData.y + imgData.height - cornerSize, cornerSize, cornerSize);
              context.fillRect(imgData.x, imgData.y, cornerSize, cornerSize);
              context.fillRect(imgData.x + imgData.width - cornerSize, imgData.y, cornerSize, cornerSize);
              context.fillRect(imgData.x, imgData.y + imgData.height - cornerSize, cornerSize, cornerSize);
            }
          };
          image.src = imgData.src;
        });
      };
      img.src = pages[currentPageIndex].imageData;
    }
  };

  useEffect(() => {
    redrawCanvas();
  }, [images, selectedImageId]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!context) return;

    e.preventDefault();
    const { x, y } = getCoordinates(e);

    if (tool === 'text') {
      setTextInputPos({ x, y });
      setShowTextInput(true);
      return;
    }

    if (tool === 'fill') {
      floodFill(x, y, color);
      saveToHistory();
      saveCurrentPage();
      return;
    }

    if (tool === 'move') {
      if (handleImageClick(x, y)) {
        setIsDrawing(true);
        return;
      }
      setSelectedImageId(null);
      return;
    }

    setIsDrawing(true);
    setHasDrawn(true);

    if (tool === 'pen' || tool === 'eraser') {
      context.beginPath();
      context.moveTo(x, y);
    } else {
      setStartPos({ x, y });
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !context || !canvasRef.current) return;

    e.preventDefault();

    const { x, y } = getCoordinates(e);

    if (tool === 'move' && selectedImageId) {
      if (resizing && resizeCornerRef.current) {
        const updatedImages = images.map(img => {
          if (img.id === selectedImageId) {
            const corner = resizeCornerRef.current;
            let newWidth = img.width;
            let newHeight = img.height;
            let newX = img.x;
            let newY = img.y;

            if (corner === 'br') {
              newWidth = Math.max(50, x - img.x);
              newHeight = Math.max(50, y - img.y);
            } else if (corner === 'tl') {
              newWidth = Math.max(50, img.width + (img.x - x));
              newHeight = Math.max(50, img.height + (img.y - y));
              newX = x;
              newY = y;
            } else if (corner === 'tr') {
              newWidth = Math.max(50, x - img.x);
              newHeight = Math.max(50, img.height + (img.y - y));
              newY = y;
            } else if (corner === 'bl') {
              newWidth = Math.max(50, img.width + (img.x - x));
              newHeight = Math.max(50, y - img.y);
              newX = x;
            }

            return { ...img, x: newX, y: newY, width: newWidth, height: newHeight };
          }
          return img;
        });
        setImages(updatedImages);
        requestAnimationFrame(redrawCanvas);
        return;
      } else if (dragOffset) {
        const updatedImages = images.map(img =>
          img.id === selectedImageId
            ? { ...img, x: x - dragOffset.x, y: y - dragOffset.y }
            : img
        );
        setImages(updatedImages);
        requestAnimationFrame(redrawCanvas);
        return;
      }
    }

    if (tool === 'pen') {
      context.globalCompositeOperation = 'source-over';
      context.strokeStyle = color;
      context.lineWidth = lineWidth;
      context.lineTo(x, y);
      context.stroke();
    } else if (tool === 'eraser') {
      context.globalCompositeOperation = 'destination-out';
      context.lineWidth = lineWidth * 3;
      context.lineTo(x, y);
      context.stroke();
    } else if (startPos && historyStep >= 0) {
      const canvas = canvasRef.current;
      const img = new Image();
      img.onload = () => {
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.drawImage(img, 0, 0);

        context.globalCompositeOperation = 'source-over';
        context.strokeStyle = color;
        context.lineWidth = lineWidth;

        if (tool === 'rectangle') {
          const width = x - startPos.x;
          const height = y - startPos.y;
          context.strokeRect(startPos.x, startPos.y, width, height);
        } else if (tool === 'circle') {
          const radius = Math.sqrt(Math.pow(x - startPos.x, 2) + Math.pow(y - startPos.y, 2));
          context.beginPath();
          context.arc(startPos.x, startPos.y, radius, 0, 2 * Math.PI);
          context.stroke();
        } else if (tool === 'line') {
          context.beginPath();
          context.moveTo(startPos.x, startPos.y);
          context.lineTo(x, y);
          context.stroke();
        }
      };
      img.src = history[historyStep];
    }
  };

  const stopDrawing = () => {
    if (!context) return;
    setIsDrawing(false);
    context.closePath();
    setStartPos(null);
    setDragOffset(null);
    setResizing(false);
    resizeCornerRef.current = null;
    saveToHistory();
    saveCurrentPage();
  };

  const handleTextSubmit = () => {
    if (!textInput.trim() || !textInputPos || !context || !canvasRef.current) {
      setShowTextInput(false);
      setTextInput('');
      return;
    }

    const newLabel: TextLabel = {
      id: Math.random().toString(36).substring(2),
      x: textInputPos.x,
      y: textInputPos.y,
      text: textInput,
      fontSize: 16,
      color: color,
    };

    setTextLabels(prev => [...prev, newLabel]);

    const fontWeight = textBold ? 'bold' : 'normal';
    const fontStyle = textItalic ? 'italic' : 'normal';
    context.font = `${fontStyle} ${fontWeight} ${textFontSize}px ${textFontFamily}, sans-serif`;
    context.fillStyle = color;
    context.textAlign = 'left';
    context.textBaseline = 'top';
    context.fillText(textInput, textInputPos.x, textInputPos.y);

    saveToHistory();
    saveCurrentPage();

    setShowTextInput(false);
    setTextInput('');
    setTextInputPos(null);
    setHasDrawn(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('canvas-images')
          .upload(fileName, file);

        if (uploadError) {
          console.error('Upload error:', uploadError);
          continue;
        }

        const { data: { publicUrl } } = supabase.storage
          .from('canvas-images')
          .getPublicUrl(fileName);

        const img = new Image();
        img.onload = () => {
          const maxWidth = 300;
          const maxHeight = 300;
          let width = img.width;
          let height = img.height;

          if (width > maxWidth || height > maxHeight) {
            const ratio = Math.min(maxWidth / width, maxHeight / height);
            width *= ratio;
            height *= ratio;
          }

          const newImage: CanvasImage = {
            id: Math.random().toString(36).substring(2),
            x: 50,
            y: 50,
            width,
            height,
            src: publicUrl,
          };

          setImages(prev => [...prev, newImage]);
          setHasDrawn(true);
        };
        img.src = publicUrl;
      }
    } catch (error) {
      console.error('Error uploading files:', error);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const clearCanvas = () => {
    if (!context || !canvasRef.current) return;

    context.fillStyle = '#FFFFFF';
    context.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    drawGrid(context, canvasRef.current.width, canvasRef.current.height);
    setHasDrawn(false);
    saveToHistory();
    saveCurrentPage();
    setShowClearConfirm(false);
  };

  const increaseHeight = () => {
    saveCurrentPage();
    setCanvasHeight(prev => prev + 300);
  };

  const handleDone = () => {
    saveCurrentPage();
    setShowSubmissionSummary(true);
  };

  const handleConfirmSubmit = () => {
    const pagesWithContent = pages.filter(p => p.imageData);
    const selectedPackage = pagesWithContent.length > 1 ? 'standard' : 'basic';

    navigate('/order', {
      state: {
        canvasPages: pages,
        selectedPackage
      }
    });
  };

  const handleCloseOnboarding = () => {
    setShowOnboarding(false);
    localStorage.setItem('hasSeenOnboarding', 'true');
  };

  const handleShowExample = () => {
    handleCloseOnboarding();
  };

  const loadTemplate = (templateId: string) => {
    const template = templates.find(t => t.id === templateId);
    if (!template || !context || !canvasRef.current) return;

    const canvas = canvasRef.current;
    context.fillStyle = '#FFFFFF';
    context.fillRect(0, 0, canvas.width, canvas.height);
    drawGrid(context, canvas.width, canvas.height);

    template.objects.forEach(obj => {
      context.strokeStyle = obj.color;
      context.fillStyle = obj.color;
      context.lineWidth = obj.lineWidth;

      if (obj.type === 'rectangle') {
        context.strokeRect(obj.x, obj.y, obj.width, obj.height);
      } else if (obj.type === 'circle') {
        context.beginPath();
        context.arc(obj.x, obj.y, obj.radius, 0, 2 * Math.PI);
        context.stroke();
      } else if (obj.type === 'line') {
        context.beginPath();
        context.moveTo(obj.x1, obj.y1);
        context.lineTo(obj.x2, obj.y2);
        context.stroke();
      } else if (obj.type === 'text') {
        context.font = `${obj.fontSize}px Inter, sans-serif`;
        context.textAlign = 'center';
        context.fillText(obj.text, obj.x, obj.y);
      }
    });

    setHasDrawn(true);
    setShowTemplates(false);
    saveToHistory();
    saveCurrentPage();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0C0F1A] to-[#1A1F2E] font-body">
      {showOnboarding && (
        <OnboardingModal
          onClose={handleCloseOnboarding}
          onShowExample={handleShowExample}
        />
      )}

      {showSubmissionSummary && (
        <SubmissionSummary
          pages={pages}
          onSubmit={handleConfirmSubmit}
          onCancel={() => setShowSubmissionSummary(false)}
        />
      )}

      <div className="fixed top-0 left-0 right-0 bg-gradient-to-r from-gray-900/95 to-gray-800/95 backdrop-blur-md border-b-2 border-teal/30 z-50 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/')}
                className="flex items-center gap-3 hover:opacity-80 transition-opacity"
              >
                <h1 className="font-heading font-bold text-2xl text-white">SiteSprint</h1>
              </button>
              <div className="hidden sm:flex items-center gap-2 text-sm">
                {isAutoSaving ? (
                  <span className="text-teal flex items-center gap-1.5">
                    <Save className="w-4 h-4 animate-pulse" />
                    Saving...
                  </span>
                ) : lastSaved ? (
                  <span className="text-gray-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                    Saved
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="mb-4 bg-gray-800/60 backdrop-blur-sm rounded-2xl border border-teal/20 p-4">
            <div className="text-center">
              <p className="text-white text-lg font-semibold">
                <span className="inline-flex items-center gap-2 px-4 py-2 bg-teal/20 rounded-lg text-teal font-bold">Step 1:</span>
                <span className="mx-3 text-gray-400">Draw</span>
                <span className="mx-1 text-gray-600">→</span>
                <span className="inline-flex items-center gap-2 px-4 py-2 bg-gray-700/50 rounded-lg text-gray-300 font-bold mx-3">Step 2:</span>
                <span className="mx-3 text-gray-400">Submit</span>
                <span className="mx-1 text-gray-600">→</span>
                <span className="inline-flex items-center gap-2 px-4 py-2 bg-gray-700/50 rounded-lg text-gray-300 font-bold mx-3">Step 3:</span>
                <span className="mx-3 text-gray-400">We build your site</span>
              </p>
            </div>
          </div>

          <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700/50 p-4 mb-4 shadow-xl">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => goToPage(Math.max(0, currentPageIndex - 1))}
                  disabled={currentPageIndex === 0}
                  className="p-2 rounded-xl bg-gray-700/50 border border-gray-600/50 hover:bg-gray-600/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105"
                >
                  <ChevronLeft className="w-5 h-5 text-white" />
                </button>

                <input
                  type="text"
                  value={pages[currentPageIndex]?.pageName || ''}
                  onChange={(e) => {
                    const updatedPages = [...pages];
                    updatedPages[currentPageIndex].pageName = e.target.value;
                    setPages(updatedPages);
                  }}
                  className="px-4 py-2 text-sm bg-gray-700/50 text-white border border-gray-600/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent transition-all"
                  placeholder="Page name"
                />

                <button
                  onClick={() => goToPage(Math.min(pages.length - 1, currentPageIndex + 1))}
                  disabled={currentPageIndex === pages.length - 1}
                  className="p-2 rounded-xl bg-gray-700/50 border border-gray-600/50 hover:bg-gray-600/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105"
                >
                  <ChevronRight className="w-5 h-5 text-white" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={addPage}
                  disabled={pages.length >= MAX_PAGES}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-teal text-white hover:bg-teal/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105"
                >
                  <Plus className="w-4 h-4" />
                  Add Page {pages.length >= MAX_PAGES ? '(Max 7)' : ''}
                </button>

                {pages.length > 1 && (
                  <button
                    onClick={() => removePage(currentPageIndex)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-red-600/90 text-white hover:bg-red-700 transition-all hover:scale-105"
                  >
                    <X className="w-4 h-4" />
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700/50 p-4 mb-4 shadow-xl">
            <div className="flex items-center gap-2 flex-wrap mb-4">
              <button
                onClick={() => setTool('pen')}
                title="Draw freehand"
                className={`group flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all hover:scale-105 ${
                  tool === 'pen'
                    ? 'bg-teal text-white shadow-lg shadow-teal/30'
                    : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50'
                }`}
              >
                <Pencil className="w-4 h-4" />
                Pen
              </button>

              <button
                onClick={() => setTool('eraser')}
                title="Erase parts of your drawing"
                className={`group flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all hover:scale-105 ${
                  tool === 'eraser'
                    ? 'bg-orange text-white shadow-lg shadow-orange/30'
                    : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50'
                }`}
              >
                <Eraser className="w-4 h-4" />
                Eraser
              </button>

              <button
                onClick={() => {
                  setTool('text');
                  setShowTextInput(false);
                }}
                title="Add text labels"
                className={`group flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all hover:scale-105 ${
                  tool === 'text'
                    ? 'bg-teal text-white shadow-lg shadow-teal/30'
                    : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50'
                }`}
              >
                <Type className="w-4 h-4" />
                Text
              </button>

              <button
                onClick={() => setTool('fill')}
                title="Fill enclosed areas with color"
                className={`group flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all hover:scale-105 ${
                  tool === 'fill'
                    ? 'bg-teal text-white shadow-lg shadow-teal/30'
                    : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50'
                }`}
              >
                <Paintbrush className="w-4 h-4" />
                Fill
              </button>

              <div className="relative">
                <button
                  onClick={() => setShowShapesDropdown(!showShapesDropdown)}
                  title="Draw shapes"
                  className={`group flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all hover:scale-105 ${
                    ['line', 'rectangle', 'circle'].includes(tool)
                      ? 'bg-teal text-white shadow-lg shadow-teal/30'
                      : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50'
                  }`}
                >
                  {tool === 'line' && <Minus className="w-4 h-4" />}
                  {tool === 'rectangle' && <Square className="w-4 h-4" />}
                  {tool === 'circle' && <Circle className="w-4 h-4" />}
                  {!['line', 'rectangle', 'circle'].includes(tool) && <Square className="w-4 h-4" />}
                  Shapes
                  <ChevronDown className="w-4 h-4" />
                </button>

                {showShapesDropdown && (
                  <div className="absolute top-full left-0 mt-1 bg-gray-700/95 backdrop-blur-sm border border-gray-600/50 rounded-xl shadow-lg z-10 min-w-[140px] overflow-hidden">
                    <button
                      onClick={() => {
                        setTool('line');
                        setShowShapesDropdown(false);
                      }}
                      className="flex items-center gap-2 px-4 py-2 w-full text-sm font-medium text-gray-300 hover:bg-teal hover:text-white transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                      Line
                    </button>
                    <button
                      onClick={() => {
                        setTool('rectangle');
                        setShowShapesDropdown(false);
                      }}
                      className="flex items-center gap-2 px-4 py-2 w-full text-sm font-medium text-gray-300 hover:bg-teal hover:text-white transition-colors"
                    >
                      <Square className="w-4 h-4" />
                      Rectangle
                    </button>
                    <button
                      onClick={() => {
                        setTool('circle');
                        setShowShapesDropdown(false);
                      }}
                      className="flex items-center gap-2 px-4 py-2 w-full text-sm font-medium text-gray-300 hover:bg-teal hover:text-white transition-colors"
                    >
                      <Circle className="w-4 h-4" />
                      Circle
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-700/50">
                <label className="text-sm font-medium text-gray-300">Size:</label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={lineWidth}
                  onChange={(e) => setLineWidth(Number(e.target.value))}
                  className="w-24"
                />
                <span className="text-sm text-gray-400 w-8">{lineWidth}px</span>
              </div>

              <button
                onClick={() => setTool('move')}
                title="Move and resize images"
                className={`group flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all hover:scale-105 ${
                  tool === 'move'
                    ? 'bg-teal text-white shadow-lg shadow-teal/30'
                    : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50'
                }`}
              >
                <Move className="w-4 h-4" />
                Move
              </button>

              <label className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium bg-gray-700/50 text-gray-300 hover:bg-gray-600/50 transition-all hover:scale-105 cursor-pointer">
                <Upload className="w-4 h-4" />
                {uploading ? 'Uploading...' : 'Upload'}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>

              <button
                onClick={undo}
                disabled={historyStep <= 0}
                title="Undo last action"
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium bg-gray-700/50 text-gray-300 hover:bg-gray-600/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105"
              >
                <Undo className="w-4 h-4" />
                Undo
              </button>

              <button
                onClick={() => setShowClearConfirm(true)}
                title="Clear entire canvas"
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium bg-red-600/90 text-white hover:bg-red-700 transition-all hover:scale-105"
              >
                <Trash2 className="w-4 h-4" />
                Clear
              </button>
            </div>

            {tool !== 'eraser' && tool !== 'move' && (
              <div className="pt-4 border-t border-gray-700/50">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium text-gray-300">Color:</span>
                  {colors.map((c) => (
                    <button
                      key={c.value}
                      onClick={() => {
                        setColor(c.value);
                        setCustomColor(c.value);
                      }}
                      className={`w-10 h-10 rounded-full border-2 transition-all hover:scale-110 ${
                        color === c.value ? 'border-teal scale-110 ring-2 ring-teal ring-offset-2 ring-offset-gray-800' : 'border-gray-600/50 hover:border-gray-500'
                      }`}
                      style={{ backgroundColor: c.value }}
                      title={c.name}
                    />
                  ))}
                  <input
                    type="color"
                    value={customColor}
                    onChange={(e) => {
                      setCustomColor(e.target.value);
                      setColor(e.target.value);
                    }}
                    className="w-10 h-10 rounded-full border-2 border-gray-600/50 cursor-pointer hover:scale-110 transition-all"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="mb-4 space-y-4">
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700/50 p-4 shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-gray-200 flex items-center gap-2">
                  <Layout className="w-4 h-4 text-teal" />
                  Start with a Template
                </h3>
                <button
                  onClick={() => setShowTemplates(!showTemplates)}
                  className="text-sm text-teal hover:text-teal/80 transition-colors"
                >
                  {showTemplates ? 'Hide' : 'Show Templates'}
                </button>
              </div>

              {showTemplates && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {templates.map((template) => (
                    <button
                      key={template.id}
                      onClick={() => loadTemplate(template.id)}
                      className="group relative bg-gray-700/50 hover:bg-gray-600/50 border border-gray-600/50 hover:border-teal/50 rounded-xl p-3 transition-all hover:scale-105"
                    >
                      <div className="text-center">
                        <Layout className="w-6 h-6 text-gray-400 group-hover:text-teal mx-auto mb-2 transition-colors" />
                        <p className="text-xs font-medium text-gray-300 group-hover:text-white transition-colors">
                          {template.name}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {template.category}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <p className="text-xs text-gray-400 mt-3">
                Templates give you a head start. You can customize everything after loading.
              </p>
            </div>

            <ColorLegend />
          </div>

          <div className="flex gap-4 relative">
            <div className="flex-1 bg-white rounded-2xl border-2 border-gray-700 overflow-hidden shadow-2xl" style={{ minHeight: `${canvasHeight}px` }}>
              <canvas
                ref={canvasRef}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
                className="w-full cursor-crosshair touch-none"
                style={{ touchAction: 'none', height: `${canvasHeight}px` }}
              />
              {!hasDrawn && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="text-center">
                    <p className="text-gray-400 text-lg font-medium mb-2">Start drawing your website layout here</p>
                    <p className="text-gray-300 text-sm">It doesn't have to be perfect!</p>
                  </div>
                </div>
              )}

            {showClearConfirm && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl shadow-2xl p-6 max-w-sm mx-4 border border-gray-700">
                  <h3 className="font-semibold text-lg text-white mb-2">Clear Canvas?</h3>
                  <p className="text-sm text-gray-300 mb-4">This will erase all your work on this page. This action cannot be undone.</p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowClearConfirm(false)}
                      className="flex-1 px-4 py-2 bg-gray-700 text-gray-300 rounded-xl font-medium hover:bg-gray-600 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={clearCanvas}
                      className="flex-1 px-4 py-2 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              </div>
            )}

            {showTextInput && textInputPos && (
              <div
                className="absolute z-10"
                style={{
                  left: `${Math.min((textInputPos.x / (canvasRef.current?.width || 1)) * 100, 80)}%`,
                  top: `${Math.min((textInputPos.y / (canvasRef.current?.height || 1)) * 100, 85)}%`,
                }}
              >
                <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl shadow-2xl border-2 border-teal p-4 min-w-[360px]">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={textInput}
                        onChange={(e) => setTextInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleTextSubmit();
                          if (e.key === 'Escape') {
                            setShowTextInput(false);
                            setTextInput('');
                          }
                        }}
                        placeholder="Type your text..."
                        autoFocus
                        className="flex-1 px-3 py-2 text-sm bg-gray-700 text-white border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal placeholder-gray-400"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-xs text-gray-400 mb-1 block">Font</label>
                        <select
                          value={textFontFamily}
                          onChange={(e) => setTextFontFamily(e.target.value)}
                          className="w-full px-2 py-1.5 text-sm bg-gray-700 text-white border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal"
                        >
                          <option value="Inter">Inter</option>
                          <option value="Arial">Arial</option>
                          <option value="Georgia">Georgia</option>
                          <option value="Times New Roman">Times New Roman</option>
                          <option value="Courier New">Courier New</option>
                          <option value="Verdana">Verdana</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs text-gray-400 mb-1 block">Size</label>
                        <input
                          type="number"
                          value={textFontSize}
                          onChange={(e) => setTextFontSize(Number(e.target.value))}
                          min="8"
                          max="72"
                          className="w-full px-2 py-1.5 text-sm bg-gray-700 text-white border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setTextBold(!textBold)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-all ${
                          textBold
                            ? 'bg-teal text-white'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                      >
                        B
                      </button>
                      <button
                        onClick={() => setTextItalic(!textItalic)}
                        className={`px-3 py-1.5 rounded-lg text-sm italic transition-all ${
                          textItalic
                            ? 'bg-teal text-white'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                      >
                        I
                      </button>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setShowTextInput(false);
                          setTextInput('');
                        }}
                        className="flex-1 px-3 py-2 bg-gray-700 text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-600 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleTextSubmit}
                        className="flex-1 px-3 py-2 bg-teal text-white rounded-lg text-sm font-medium hover:bg-teal/90 transition-colors"
                      >
                        Add Text
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={increaseHeight}
            className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-3 bg-gray-800/50 backdrop-blur-sm text-gray-300 rounded-xl hover:bg-gray-700/50 transition-all font-medium text-sm border border-gray-700/50 hover:border-teal/30"
          >
            <Plus className="w-4 h-4" />
            Add More Vertical Space
          </button>

          {showHelpPanel && (
            <div className="w-80 bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700/50 p-6 shadow-xl sticky top-20 h-fit">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white">Help & Tips</h3>
                <button
                  onClick={() => setShowHelpPanel(false)}
                  className="p-1 rounded-lg hover:bg-gray-700/50 transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
              <div className="space-y-4 text-sm text-gray-300">
                <div>
                  <h4 className="font-semibold text-teal mb-2">Color Guide</h4>
                  <ul className="space-y-1 text-xs">
                    <li>• Teal = Sections/Containers</li>
                    <li>• Blue = Images/Media</li>
                    <li>• Orange = Buttons/CTAs</li>
                    <li>• Gray = Text blocks</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-teal mb-2">Quick Tips</h4>
                  <ul className="space-y-1 text-xs">
                    <li>• Draw rough boxes, not perfect designs</li>
                    <li>• Label important sections</li>
                    <li>• Use templates for inspiration</li>
                    <li>• Add multiple pages for complex sites</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-teal mb-2">Tools</h4>
                  <ul className="space-y-1 text-xs">
                    <li>• Pen: Draw freehand</li>
                    <li>• Shapes: Create boxes/circles</li>
                    <li>• Text: Add labels</li>
                    <li>• Fill: Color enclosed areas</li>
                    <li>• Move: Reposition images</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="fixed bottom-8 right-8 flex flex-col gap-3 z-40">
          <button
            onClick={() => setShowHelpPanel(!showHelpPanel)}
            className="flex items-center gap-2 bg-gray-800/90 backdrop-blur-md text-white px-5 py-3 rounded-xl font-semibold hover:bg-gray-700/90 transition-all shadow-lg border border-gray-700/50"
          >
            <Sparkles className="w-5 h-5" />
            {showHelpPanel ? 'Hide Help' : 'Show Help'}
          </button>
          <button
            onClick={() => saveCurrentPage()}
            className="flex items-center gap-2 bg-blue-600/90 backdrop-blur-md text-white px-5 py-3 rounded-xl font-semibold hover:bg-blue-700/90 transition-all shadow-lg border border-blue-500/50"
          >
            <Save className="w-5 h-5" />
            Save Draft
          </button>
          <button
            onClick={handleDone}
            className="flex items-center gap-2 bg-gradient-to-r from-teal to-teal/90 text-white px-6 py-3.5 rounded-xl font-bold hover:shadow-xl hover:shadow-teal/50 transition-all hover:scale-105 text-lg"
          >
            Submit My Sketch
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}
