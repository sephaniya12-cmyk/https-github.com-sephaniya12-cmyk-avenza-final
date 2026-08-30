import React from 'react';
import { X, Sliders, Eye, Type, Sparkles, Moon, Sun, FastForward } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AccessibilityDrawer: React.FC = () => {
  const {
    accessibility,
    setAccessibility,
    isAccessibilityOpen,
    setIsAccessibilityOpen,
    t,
  } = useApp();

  if (!isAccessibilityOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex justify-end animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-md h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-200">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-xl bg-teal-100 text-teal-800">
                <Sliders className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">{t.accessibility}</h2>
                <p className="text-xs text-slate-500">Customize display and interaction comfort</p>
              </div>
            </div>
            <button
              onClick={() => setIsAccessibilityOpen(false)}
              className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Elder Friendly Master Switch */}
          <div className="my-6 p-4 rounded-2xl bg-teal-900 text-white space-y-2 border border-teal-700 shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-teal-300" />
                <span className="text-sm font-bold">{t.elderFriendlyTitle}</span>
              </div>
              <input
                type="checkbox"
                checked={accessibility.elderFriendlyMode}
                onChange={(e) => {
                  const enabled = e.target.checked;
                  setAccessibility({
                    elderFriendlyMode: enabled,
                    largeText: enabled ? true : accessibility.largeText,
                    largeButtons: enabled ? true : accessibility.largeButtons,
                  });
                }}
                className="w-5 h-5 text-teal-500 rounded focus:ring-teal-400 cursor-pointer"
              />
            </div>
            <p className="text-xs text-teal-100/90 leading-relaxed">
              Enables larger font scaling, high-contrast buttons, and simplified touch interaction optimized for senior adults and caregivers.
            </p>
          </div>

          {/* Granular Toggles */}
          <div className="space-y-4 text-xs">
            {/* Large Text */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <p className="font-bold text-slate-800">{t.largeText}</p>
                <p className="text-slate-500 mt-0.5">Increases body font size by 15%</p>
              </div>
              <input
                type="checkbox"
                checked={accessibility.largeText}
                onChange={(e) => setAccessibility({ largeText: e.target.checked })}
                className="w-4 h-4 text-teal-600 rounded cursor-pointer"
              />
            </div>

            {/* Large Buttons */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <p className="font-bold text-slate-800">{t.largeButtons}</p>
                <p className="text-slate-500 mt-0.5">Expands button touch targets for easier clicking</p>
              </div>
              <input
                type="checkbox"
                checked={accessibility.largeButtons}
                onChange={(e) => setAccessibility({ largeButtons: e.target.checked })}
                className="w-4 h-4 text-teal-600 rounded cursor-pointer"
              />
            </div>

            {/* High Contrast */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <p className="font-bold text-slate-800">{t.highContrast}</p>
                <p className="text-slate-500 mt-0.5">Enhances border and text contrast for low vision</p>
              </div>
              <input
                type="checkbox"
                checked={accessibility.highContrast}
                onChange={(e) => setAccessibility({ highContrast: e.target.checked })}
                className="w-4 h-4 text-teal-600 rounded cursor-pointer"
              />
            </div>

            {/* Reduced Motion */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <p className="font-bold text-slate-800">{t.reducedMotion}</p>
                <p className="text-slate-500 mt-0.5">Disables UI animations and transitions</p>
              </div>
              <input
                type="checkbox"
                checked={accessibility.reducedMotion}
                onChange={(e) => setAccessibility({ reducedMotion: e.target.checked })}
                className="w-4 h-4 text-teal-600 rounded cursor-pointer"
              />
            </div>

            {/* Simplified UI */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <p className="font-bold text-slate-800">{t.simplifiedUI}</p>
                <p className="text-slate-500 mt-0.5">Reduces visual density for maximum clarity</p>
              </div>
              <input
                type="checkbox"
                checked={accessibility.simplifiedUI}
                onChange={(e) => setAccessibility({ simplifiedUI: e.target.checked })}
                className="w-4 h-4 text-teal-600 rounded cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-6 border-t border-slate-200">
          <button
            onClick={() => setIsAccessibilityOpen(false)}
            className="w-full bg-[#0A192F] hover:bg-slate-900 text-white font-semibold py-3 px-4 rounded-xl text-xs shadow-md transition"
          >
            Apply & Close
          </button>
        </div>
      </div>
    </div>
  );
};
