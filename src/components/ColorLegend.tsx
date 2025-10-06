export function ColorLegend() {
  const colorMeanings = [
    { color: '#ef4444', label: 'Images', emoji: '🖼️' },
    { color: '#14b8a6', label: 'Sections', emoji: '📦' },
    { color: '#f59e0b', label: 'Buttons', emoji: '🔘' },
    { color: '#8b5cf6', label: 'Text', emoji: '📝' },
    { color: '#ec4899', label: 'Headers', emoji: '📋' },
    { color: '#3b82f6', label: 'Links', emoji: '🔗' },
  ];

  return (
    <div className="bg-gradient-to-r from-gray-800/90 to-gray-900/90 backdrop-blur-sm rounded-xl border border-gray-700/50 p-4 shadow-lg">
      <h4 className="text-sm font-semibold text-gray-200 mb-3">Color Guide</h4>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {colorMeanings.map((item) => (
          <div key={item.color} className="flex items-center gap-2">
            <div
              className="w-6 h-6 rounded-full border-2 border-gray-600 shadow-sm flex-shrink-0"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-xs text-gray-300">
              {item.emoji} {item.label}
            </span>
          </div>
        ))}
      </div>
      <p className="text-xs text-gray-400 mt-3 leading-relaxed">
        Use these colors to help us understand your layout better
      </p>
    </div>
  );
}
