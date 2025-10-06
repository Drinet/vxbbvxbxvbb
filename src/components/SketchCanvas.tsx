import { useRef, useState, useEffect } from 'react';
import { Download, Trash2, Pencil, Eraser, Square, Circle, Minus, Plus, ChevronLeft, ChevronRight, X, Undo, ChevronDown, Paintbrush, Upload, Move } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface CanvasPage {
  pageNumber: number;
  imageData: string;
  pageName: string;
}

interface SketchCanvasProps {
  packageType: 'basic' | 'standard';
  onPagesChange: (pages: CanvasPage[]) => void;
  initialPages?: CanvasPage[];
}

interface CanvasImage {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  src: string;
  imageElement?: HTMLImageElement;
}

export function SketchCanvas({ packageType, onPagesChange, initialPages }: SketchCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [context, setContext] = useState<CanvasRenderingContext2D | null>(null);
  const [tool, setTool] = useState<'pen' | 'eraser' | 'rectangle' | 'circle' | 'line' | 'fill' | 'move'>('pen');
  const [images, setImages] = useState<CanvasImage[]>([]);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [color, setColor] = useState('#1e3a5f');
  const [customColor, setCustomColor] = useState('#1e3a5f');
  const [lineWidth, setLineWidth] = useState(3);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null);
  const [canvasHeight, setCanvasHeight] = useState(600);
  const [savedCanvas, setSavedCanvas] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [historyStep, setHistoryStep] = useState(-1);
  const [showShapesDropdown, setShowShapesDropdown] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const [pages, setPages] = useState<CanvasPage[]>(initialPages && initialPages.length > 0 ? initialPages : [{ pageNumber: 1, imageData: '', pageName: 'Front Page' }]);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);

  const MAX_STANDARD_PAGES = 7;

  const colors = [
    { name: 'Navy', value: '#1e3a5f' },
    { name: 'Teal', value: '#14b8a6' },
    { name: 'Orange', value: '#fb923c' },
    { name: 'Black', value: '#000000' },
    { name: 'Gray', value: '#6b7280' },
    { name: 'Red', value: '#ef4444' },
    { name: 'Blue', value: '#3b82f6' },
    { name: 'Green', value: '#10b981' },
    { name: 'Yellow', value: '#fbbf24' },
    { name: 'Pink', value: '#ec4899' },
    { name: 'Purple', value: '#a855f7' },
    { name: 'White', value: '#ffffff' },
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvasHeight;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    setContext(ctx);

    if (savedCanvas) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
      };
      img.src = savedCanvas;
    } else if (pages[currentPageIndex]?.imageData) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
      };
      img.src = pages[currentPageIndex].imageData;
    }

    saveToHistory();
  }, [canvasHeight, currentPageIndex]);

  const saveToHistory = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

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
    if (historyStep > 0) {
      const newStep = historyStep - 1;
      setHistoryStep(newStep);

      const canvas = canvasRef.current;
      const ctx = context;
      if (!canvas || !ctx) return;

      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        saveCurrentPage();
      };
      img.src = history[newStep];
    }
  };

  const saveCurrentPage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const imageData = canvas.toDataURL('image/png');
    setSavedCanvas(imageData);

    const updatedPages = [...pages];
    updatedPages[currentPageIndex] = {
      ...updatedPages[currentPageIndex],
      imageData,
    };
    setPages(updatedPages);
    onPagesChange(updatedPages);
  };

  const addPage = () => {
    if (packageType === 'basic' || pages.length >= MAX_STANDARD_PAGES) return;

    saveCurrentPage();

    const newPage: CanvasPage = {
      pageNumber: pages.length + 1,
      imageData: '',
      pageName: `Page ${pages.length + 1}`,
    };

    setPages([...pages, newPage]);
    setCurrentPageIndex(pages.length);
    setHasDrawn(false);
    setSavedCanvas(null);
    setHistory([]);
    setHistoryStep(-1);
  };

  const removePage = (index: number) => {
    if (pages.length === 1 || packageType === 'basic') return;

    const updatedPages = pages.filter((_, i) => i !== index).map((page, i) => ({
      ...page,
      pageNumber: i + 1,
    }));

    setPages(updatedPages);
    setCurrentPageIndex(Math.max(0, index - 1));
    onPagesChange(updatedPages);
  };

  const goToPage = (index: number) => {
    saveCurrentPage();
    setCurrentPageIndex(index);
    setHasDrawn(pages[index]?.imageData ? true : false);
    setSavedCanvas(pages[index]?.imageData || null);
    setHistory([]);
    setHistoryStep(-1);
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

  const handleImageClick = (x: number, y: number) => {
    for (let i = images.length - 1; i >= 0; i--) {
      const img = images[i];
      if (x >= img.x && x <= img.x + img.width && y >= img.y && y <= img.y + img.height) {
        setSelectedImageId(img.id);
        setDragOffset({ x: x - img.x, y: y - img.y });
        return true;
      }
    }
    return false;
  };

  const redrawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !context) return;

    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);

    if (pages[currentPageIndex]?.imageData) {
      const img = new Image();
      img.onload = () => {
        context.drawImage(img, 0, 0);

        const loadedImages: { [key: string]: HTMLImageElement } = {};
        let loadedCount = 0;

        images.forEach(imgData => {
          if (!loadedImages[imgData.src]) {
            const image = new Image();
            image.onload = () => {
              loadedImages[imgData.src] = image;
              loadedCount++;

              if (loadedCount === images.length) {
                images.forEach(img => {
                  const loadedImg = loadedImages[img.src];
                  if (loadedImg) {
                    context.drawImage(loadedImg, img.x, img.y, img.width, img.height);
                    if (img.id === selectedImageId) {
                      context.strokeStyle = '#0ea5e9';
                      context.lineWidth = 3;
                      context.strokeRect(img.x, img.y, img.width, img.height);
                    }
                  }
                });
              }
            };
            image.src = imgData.src;
          }
        });

        if (images.length === 0) {
          return;
        }
      };
      img.src = pages[currentPageIndex].imageData;
    } else {
      const loadedImages: { [key: string]: HTMLImageElement } = {};
      let loadedCount = 0;

      if (images.length === 0) return;

      images.forEach(imgData => {
        if (!loadedImages[imgData.src]) {
          const image = new Image();
          image.onload = () => {
            loadedImages[imgData.src] = image;
            loadedCount++;

            if (loadedCount === images.length) {
              images.forEach(img => {
                const loadedImg = loadedImages[img.src];
                if (loadedImg) {
                  context.drawImage(loadedImg, img.x, img.y, img.width, img.height);
                  if (img.id === selectedImageId) {
                    context.strokeStyle = '#0ea5e9';
                    context.lineWidth = 3;
                    context.strokeRect(img.x, img.y, img.width, img.height);
                  }
                }
              });
            }
          };
          image.src = imgData.src;
        }
      });
    }
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!context) return;

    e.preventDefault();
    const { x, y } = getCoordinates(e);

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

    if (tool === 'move' && selectedImageId && dragOffset) {
      const updatedImages = images.map(img =>
        img.id === selectedImageId
          ? { ...img, x: x - dragOffset.x, y: y - dragOffset.y }
          : img
      );
      setImages(updatedImages);
      return;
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
    } else if (startPos) {
      const canvas = canvasRef.current;

      if (historyStep >= 0 && history[historyStep]) {
        const img = new Image();
        img.onload = () => {
          context.clearRect(0, 0, canvas.width, canvas.height);
          context.drawImage(img, 0, 0);

          context.globalCompositeOperation = 'source-over';
          context.strokeStyle = color;
          context.fillStyle = color;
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
    }
  };

  const stopDrawing = () => {
    if (!context) return;

    if (tool === 'move' && selectedImageId && isDrawing) {
      setImages(prev => prev.map(img => img));
      redrawCanvas();
    }

    setIsDrawing(false);
    context.closePath();
    setStartPos(null);
    setDragOffset(null);
    saveToHistory();
    saveCurrentPage();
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

  useEffect(() => {
    redrawCanvas();
  }, [images, selectedImageId]);

  const clearCanvas = () => {
    if (!context || !canvasRef.current) return;

    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    setHasDrawn(false);
    setHistory([]);
    setHistoryStep(-1);
    saveToHistory();
    saveCurrentPage();
    setShowClearConfirm(false);
  };

  const increaseHeight = () => {
    saveCurrentPage();
    setCanvasHeight(prev => prev + 200);
  };

  const downloadAllPages = () => {
    saveCurrentPage();

    pages.forEach((page) => {
      if (page.imageData) {
        const link = document.createElement('a');
        link.download = `${page.pageName.replace(/\s+/g, '-')}-${Date.now()}.png`;
        link.href = page.imageData;
        link.click();
      }
    });
  };

  useEffect(() => {
    if (packageType === 'basic' && pages.length > 1) {
      const firstPage = pages[0];
      setPages([firstPage]);
      setCurrentPageIndex(0);
      onPagesChange([firstPage]);
    }
  }, [packageType]);

  return (
    <div className="bg-white rounded-xl border-2 border-gray-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-heading font-semibold text-lg text-navy flex items-center gap-2">
          <Pencil className="w-5 h-5 text-teal" />
          Sketch Your Design
        </h3>
        {hasDrawn && (
          <button
            type="button"
            onClick={downloadAllPages}
            className="flex items-center gap-2 text-sm text-teal hover:text-teal/80 font-semibold transition-colors"
          >
            <Download className="w-4 h-4" />
            Download All
          </button>
        )}
      </div>

      {packageType === 'standard' && (
        <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goToPage(Math.max(0, currentPageIndex - 1))}
                disabled={currentPageIndex === 0}
                className="p-2 rounded-lg bg-white border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="text-sm font-semibold text-navy">
                Page {currentPageIndex + 1} of {pages.length}
              </span>

              <button
                type="button"
                onClick={() => goToPage(Math.min(pages.length - 1, currentPageIndex + 1))}
                disabled={currentPageIndex === pages.length - 1}
                className="p-2 rounded-lg bg-white border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <input
                type="text"
                value={pages[currentPageIndex]?.pageName || ''}
                onChange={(e) => {
                  const updatedPages = [...pages];
                  updatedPages[currentPageIndex].pageName = e.target.value;
                  setPages(updatedPages);
                }}
                className="ml-2 px-3 py-1 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal"
                placeholder="Page name"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={addPage}
                disabled={pages.length >= MAX_STANDARD_PAGES}
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium bg-teal text-white hover:bg-teal/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Page {pages.length >= MAX_STANDARD_PAGES ? '(Max 7)' : ''}
              </button>

              {pages.length > 1 && (
                <button
                  type="button"
                  onClick={() => removePage(currentPageIndex)}
                  className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                >
                  <X className="w-4 h-4" />
                  Remove Page
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <p className="text-sm text-gray-600 mb-4">
        Draw your website layout. Use shapes, lines, and colors to visualize your design.
      </p>

      <div className="space-y-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTool('pen')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                tool === 'pen'
                  ? 'bg-teal text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Pencil className="w-4 h-4" />
              Pen
            </button>

            <button
              type="button"
              onClick={() => setTool('eraser')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                tool === 'eraser'
                  ? 'bg-orange text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Eraser className="w-4 h-4" />
              Eraser
            </button>

            <button
              type="button"
              onClick={() => setTool('fill')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                tool === 'fill'
                  ? 'bg-teal text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Paintbrush className="w-4 h-4" />
              Fill
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowShapesDropdown(!showShapesDropdown)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  ['line', 'rectangle', 'circle'].includes(tool)
                    ? 'bg-teal text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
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
                <div className="absolute top-full left-0 mt-1 bg-white border-2 border-gray-200 rounded-lg shadow-lg z-50 min-w-[140px]">
                  <button
                    type="button"
                    onClick={() => {
                      setTool('line');
                      setShowShapesDropdown(false);
                    }}
                    className="flex items-center gap-2 px-4 py-2 w-full text-sm font-medium text-gray-700 hover:bg-teal hover:text-white transition-colors rounded-t-lg"
                  >
                    <Minus className="w-4 h-4" />
                    Line
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTool('rectangle');
                      setShowShapesDropdown(false);
                    }}
                    className="flex items-center gap-2 px-4 py-2 w-full text-sm font-medium text-gray-700 hover:bg-teal hover:text-white transition-colors"
                  >
                    <Square className="w-4 h-4" />
                    Rectangle
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTool('circle');
                      setShowShapesDropdown(false);
                    }}
                    className="flex items-center gap-2 px-4 py-2 w-full text-sm font-medium text-gray-700 hover:bg-teal hover:text-white transition-colors rounded-b-lg"
                  >
                    <Circle className="w-4 h-4" />
                    Circle
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">Size:</label>
            <input
              type="range"
              min="1"
              max="10"
              value={lineWidth}
              onChange={(e) => setLineWidth(Number(e.target.value))}
              className="w-24"
            />
            <span className="text-sm text-gray-600 w-8">{lineWidth}px</span>
          </div>

          <button
            type="button"
            onClick={() => setTool('move')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              tool === 'move'
                ? 'bg-teal text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Move className="w-4 h-4" />
            Move Images
          </button>

          <label className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors cursor-pointer">
            <Upload className="w-4 h-4" />
            {uploading ? 'Uploading...' : 'Upload Image'}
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
            type="button"
            onClick={undo}
            disabled={historyStep <= 0}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Undo className="w-4 h-4" />
            Undo
          </button>

          <button
            type="button"
            onClick={() => setShowClearConfirm(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Clear
          </button>
        </div>

        {tool !== 'eraser' && tool !== 'move' && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium text-gray-700">Color:</span>
              {colors.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => {
                    setColor(c.value);
                    setCustomColor(c.value);
                  }}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${
                    color === c.value ? 'border-navy scale-110 ring-2 ring-navy ring-offset-2' : 'border-gray-300 hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.value }}
                  title={c.name}
                />
              ))}
            </div>

            <div className="flex items-center gap-3">
              <label className="text-sm font-medium text-gray-700">Custom Color:</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={customColor}
                  onChange={(e) => {
                    setCustomColor(e.target.value);
                    setColor(e.target.value);
                  }}
                  className="w-12 h-10 rounded border border-gray-300 cursor-pointer"
                />
                <input
                  type="text"
                  value={customColor}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (/^#[0-9A-Fa-f]{0,6}$/.test(value)) {
                      setCustomColor(value);
                      if (/^#[0-9A-Fa-f]{6}$/.test(value)) {
                        setColor(value);
                      }
                    }
                  }}
                  placeholder="#1e3a5f"
                  className="w-28 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal font-mono"
                />
              </div>
            </div>
          </div>
        )}

        <div className="relative bg-white rounded-lg border-2 border-dashed border-gray-300 overflow-hidden shadow-inner">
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
              <p className="text-gray-400 text-sm">Start drawing your website layout here</p>
            </div>
          )}

          {showClearConfirm && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
              <div className="bg-white rounded-xl shadow-2xl p-6 max-w-sm mx-4">
                <h3 className="font-semibold text-lg text-navy mb-2">Clear Canvas?</h3>
                <p className="text-sm text-gray-600 mb-4">This will erase all your work on this page. This action cannot be undone.</p>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowClearConfirm(false)}
                    className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={clearCanvas}
                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={increaseHeight}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium text-sm"
        >
          <Plus className="w-4 h-4" />
          Add More Vertical Space
        </button>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-gray-700">
            <span className="font-semibold text-navy">Tips:</span> Draw boxes for sections, add labels for headers/navigation, indicate where images should go, mark button locations, and use shapes and colors to show different elements.
          </p>
        </div>
      </div>
    </div>
  );
}
