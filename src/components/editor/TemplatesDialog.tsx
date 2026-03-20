"use client";

import { useState, useEffect } from "react";

interface DesignCategory {
  id: string;
  label: string;
}

interface DesignEntry {
  id: string;
  name: string;
  category: string;
  src: string;
}

interface TemplatesDialogProps {
  open: boolean;
  onClose: () => void;
  inkColor: string;
  onInsert: (imageUrl: string, inkColor: string, name?: string) => void;
}

export function TemplatesDialog({
  open,
  onClose,
  inkColor,
  onInsert,
}: TemplatesDialogProps) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [loadErrors, setLoadErrors] = useState<Set<string>>(new Set());
  const [categories, setCategories] = useState<DesignCategory[]>([]);
  const [designs, setDesigns] = useState<DesignEntry[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Fetch designs from API when dialog opens
  useEffect(() => {
    if (!open || loaded) return;
    fetch("/api/designs")
      .then((r) => r.json())
      .then((data) => {
        setCategories(data.categories || []);
        setDesigns(data.designs || []);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, [open, loaded]);

  const filtered =
    activeCategory === "all"
      ? designs
      : designs.filter((t) => t.category === activeCategory);

  const handleSelect = (src: string, name: string) => {
    onInsert(src, inkColor, name);
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl w-[520px] max-w-[95vw] max-h-[80vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 shrink-0">
          <h3 className="text-sm font-semibold text-gray-700">
            Έτοιμα Σχέδια
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Category tabs */}
        <div className="flex gap-1 px-4 py-2 border-b border-gray-100 overflow-x-auto shrink-0">
          <button
            onClick={() => setActiveCategory("all")}
            className={`px-3 py-1.5 rounded-md text-xs whitespace-nowrap transition ${
              activeCategory === "all"
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            Όλα
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3 py-1.5 rounded-md text-xs whitespace-nowrap transition ${
                activeCategory === cat.id
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {!loaded ? (
            <div className="text-center text-gray-400 text-sm py-8">
              Φόρτωση...
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center text-gray-400 text-sm py-8">
              Δεν υπάρχουν σχέδια σε αυτή την κατηγορία
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-3">
              {filtered.map((design) => (
                <button
                  key={design.id}
                  onClick={() => handleSelect(design.src, design.name)}
                  className="group flex flex-col items-center gap-1.5 p-2 rounded-lg border border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition"
                >
                  <div className="w-16 h-16 flex items-center justify-center bg-gray-50 rounded-md overflow-hidden">
                    {loadErrors.has(design.id) ? (
                      <div className="text-gray-300 text-xs text-center px-1">
                        Μη διαθέσιμο
                      </div>
                    ) : (
                      <img
                        src={design.src}
                        alt={design.name}
                        className="max-w-full max-h-full object-contain"
                        onError={() =>
                          setLoadErrors((prev) => new Set(prev).add(design.id))
                        }
                      />
                    )}
                  </div>
                  <span className="text-[10px] text-gray-500 group-hover:text-blue-600 truncate max-w-full">
                    {design.name}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="px-4 py-2 border-t border-gray-100 bg-gray-50 shrink-0">
          <p className="text-[10px] text-gray-400 text-center">
            Κλικ σε σχέδιο για εισαγωγή στη σφραγίδα — Μπορείτε να το μετακινήσετε και να αλλάξετε μέγεθος
          </p>
        </div>
      </div>
    </div>
  );
}
