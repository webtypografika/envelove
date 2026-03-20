"use client";

import { useState, useEffect, useCallback, useRef } from "react";

interface DesignCategory {
  id: string;
  label: string;
  order: number;
}

interface DesignEntry {
  id: string;
  name: string;
  category: string;
  src: string;
  enabled: boolean;
  order: number;
}

export default function AdminDesignsPage() {
  const [categories, setCategories] = useState<DesignCategory[]>([]);
  const [designs, setDesigns] = useState<DesignEntry[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  // Upload state
  const [uploadCategory, setUploadCategory] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const [uploadNames, setUploadNames] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Category management
  const [newCatId, setNewCatId] = useState("");
  const [newCatLabel, setNewCatLabel] = useState("");
  const [catEditing, setCatEditing] = useState<string | null>(null);
  const [catEditLabel, setCatEditLabel] = useState("");
  const [catOpen, setCatOpen] = useState(false);

  // Inline rename
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/designs");
      const data = await res.json();
      setCategories(data.categories || []);
      setDesigns(data.designs || []);
      if (!uploadCategory && data.categories?.length) {
        setUploadCategory(data.categories[0].id);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle file selection (single or multiple)
  const handleFilesSelected = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const svgFiles = Array.from(files).filter((f) => f.name.toLowerCase().endsWith(".svg"));
    if (svgFiles.length === 0) {
      alert("Μόνο αρχεία SVG επιτρέπονται");
      return;
    }
    setUploadFiles(svgFiles);
    // Auto-generate names from filenames
    const names: Record<string, string> = {};
    svgFiles.forEach((f) => {
      names[f.name] = f.name.replace(/\.svg$/i, "").replace(/[-_]/g, " ");
    });
    setUploadNames(names);
  };

  // Remove file from upload queue
  const removeUploadFile = (fileName: string) => {
    setUploadFiles((prev) => prev.filter((f) => f.name !== fileName));
    setUploadNames((prev) => {
      const next = { ...prev };
      delete next[fileName];
      return next;
    });
  };

  // Bulk upload
  const handleBulkUpload = async () => {
    if (uploadFiles.length === 0 || !uploadCategory) return;
    setUploading(true);
    let success = 0;
    let errors = 0;
    for (const file of uploadFiles) {
      const name = uploadNames[file.name] || file.name.replace(/\.svg$/i, "");
      try {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("name", name);
        fd.append("category", uploadCategory);
        const res = await fetch("/api/admin/designs", { method: "POST", body: fd });
        const data = await res.json();
        if (data.ok) {
          success++;
        } else {
          errors++;
        }
      } catch {
        errors++;
      }
    }
    setUploading(false);
    setUploadFiles([]);
    setUploadNames({});
    if (fileInputRef.current) fileInputRef.current.value = "";
    await fetchData();
    if (errors > 0) {
      alert(`Ανέβηκαν ${success} αρχεία, ${errors} απέτυχαν.`);
    }
  };

  // Toggle enabled
  const toggleEnabled = async (design: DesignEntry) => {
    try {
      await fetch("/api/admin/designs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: design.id, enabled: !design.enabled }),
      });
      setDesigns((prev) =>
        prev.map((d) => (d.id === design.id ? { ...d, enabled: !d.enabled } : d))
      );
    } catch {
      // ignore
    }
  };

  // Rename design
  const handleRename = async (design: DesignEntry) => {
    const newName = renameValue.trim();
    if (!newName || newName === design.name) {
      setRenamingId(null);
      return;
    }
    try {
      await fetch("/api/admin/designs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: design.id, name: newName }),
      });
      setDesigns((prev) =>
        prev.map((d) => (d.id === design.id ? { ...d, name: newName } : d))
      );
    } catch {
      // ignore
    }
    setRenamingId(null);
  };

  // Delete design
  const handleDelete = async (design: DesignEntry) => {
    if (!confirm(`Διαγραφή "${design.name}";`)) return;
    try {
      const res = await fetch(`/api/admin/designs?id=${encodeURIComponent(design.id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.ok) {
        setDesigns((prev) => prev.filter((d) => d.id !== design.id));
      } else {
        alert("Σφάλμα: " + data.error);
      }
    } catch {
      // ignore
    }
  };

  // Add category
  const handleAddCategory = async () => {
    if (!newCatId || !newCatLabel) return;
    const safeId = newCatId
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-");
    try {
      const res = await fetch("/api/admin/designs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "addCategory", id: safeId, label: newCatLabel }),
      });
      const data = await res.json();
      if (data.ok) {
        setNewCatId("");
        setNewCatLabel("");
        await fetchData();
      } else {
        alert("Σφάλμα: " + data.error);
      }
    } catch {
      // ignore
    }
  };

  // Rename category
  const handleRenameCategory = async (id: string) => {
    if (!catEditLabel) return;
    try {
      await fetch("/api/admin/designs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "renameCategory", id, label: catEditLabel }),
      });
      setCatEditing(null);
      await fetchData();
    } catch {
      // ignore
    }
  };

  // Delete category
  const handleDeleteCategory = async (id: string) => {
    const designCount = designs.filter((d) => d.category === id).length;
    if (designCount > 0) {
      alert(`Η κατηγορία έχει ${designCount} σχέδια. Διαγράψτε τα πρώτα.`);
      return;
    }
    if (!confirm("Διαγραφή κατηγορίας;")) return;
    try {
      await fetch("/api/admin/designs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "deleteCategory", id }),
      });
      await fetchData();
    } catch {
      // ignore
    }
  };

  const filtered =
    filter === "all" ? designs : designs.filter((d) => d.category === filter);

  const catLabel = (id: string) => categories.find((c) => c.id === id)?.label || id;

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <p className="text-gray-400">Φόρτωση...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-700">Έτοιμα Σχέδια</h1>
          <p className="text-sm text-gray-400">
            Διαχείριση σχεδίων (SVG) που εμφανίζονται στον editor
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setCatOpen(!catOpen)}
            className={`px-3 py-2 text-sm font-medium rounded-lg transition ${
              catOpen
                ? "bg-purple-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            Κατηγορίες ({categories.length})
          </button>
          <button
            onClick={() => setUploadOpen(!uploadOpen)}
            className={`px-3 py-2 text-sm font-medium rounded-lg transition ${
              uploadOpen
                ? "bg-blue-600 text-white"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            + Ανέβασμα
          </button>
        </div>
      </div>

      {/* Category management panel */}
      {catOpen && (
        <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 mb-6">
          <h3 className="text-sm font-semibold text-purple-700 mb-3">Διαχείριση Κατηγοριών</h3>
          <div className="space-y-2 mb-4">
            {categories.map((cat) => (
              <div key={cat.id} className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 border border-purple-100">
                {catEditing === cat.id ? (
                  <>
                    <input
                      value={catEditLabel}
                      onChange={(e) => setCatEditLabel(e.target.value)}
                      className="flex-1 text-sm border border-purple-200 rounded px-2 py-1"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleRenameCategory(cat.id);
                        if (e.key === "Escape") setCatEditing(null);
                      }}
                    />
                    <button
                      onClick={() => handleRenameCategory(cat.id)}
                      className="text-xs text-purple-600 hover:text-purple-800"
                    >
                      OK
                    </button>
                    <button
                      onClick={() => setCatEditing(null)}
                      className="text-xs text-gray-400 hover:text-gray-600"
                    >
                      Ακύρωση
                    </button>
                  </>
                ) : (
                  <>
                    <span className="flex-1 text-sm text-gray-700">{cat.label}</span>
                    <span className="text-xs text-gray-400">{cat.id}</span>
                    <span className="text-xs text-purple-400">
                      {designs.filter((d) => d.category === cat.id).length} σχέδια
                    </span>
                    <button
                      onClick={() => {
                        setCatEditing(cat.id);
                        setCatEditLabel(cat.label);
                      }}
                      className="text-xs text-purple-500 hover:text-purple-700"
                    >
                      Μετονομασία
                    </button>
                    <button
                      onClick={() => handleDeleteCategory(cat.id)}
                      className="text-xs text-red-400 hover:text-red-600"
                    >
                      Διαγραφή
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>

          {/* Add new category */}
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <label className="text-xs text-purple-600 mb-1 block">ID (λατινικά)</label>
              <input
                value={newCatId}
                onChange={(e) => setNewCatId(e.target.value)}
                placeholder="px. nature"
                className="w-full text-sm border border-purple-200 rounded-md px-2 py-1.5"
              />
            </div>
            <div className="flex-1">
              <label className="text-xs text-purple-600 mb-1 block">Ετικέτα</label>
              <input
                value={newCatLabel}
                onChange={(e) => setNewCatLabel(e.target.value)}
                placeholder="πχ. Φύση"
                className="w-full text-sm border border-purple-200 rounded-md px-2 py-1.5"
              />
            </div>
            <button
              onClick={handleAddCategory}
              disabled={!newCatId || !newCatLabel}
              className="px-3 py-1.5 text-sm bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50"
            >
              Προσθήκη
            </button>
          </div>
        </div>
      )}

      {/* Upload panel */}
      {uploadOpen && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
          <h3 className="text-sm font-semibold text-blue-700 mb-3">Ανέβασμα σχεδίων</h3>

          {/* File picker + category */}
          <div className="flex gap-3 items-end mb-4">
            <div className="flex-1">
              <label className="text-xs text-blue-600 mb-1 block">Αρχεία SVG (επέλεξε πολλαπλά)</label>
              <input
                ref={fileInputRef}
                type="file"
                accept=".svg"
                multiple
                onChange={(e) => handleFilesSelected(e.target.files)}
                className="w-full text-sm border border-blue-200 rounded-md px-2 py-1.5 bg-white"
              />
            </div>
            <div>
              <label className="text-xs text-blue-600 mb-1 block">Κατηγορία</label>
              <select
                value={uploadCategory}
                onChange={(e) => setUploadCategory(e.target.value)}
                className="text-sm border border-blue-200 rounded-md px-2 py-1.5"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* File list with editable names */}
          {uploadFiles.length > 0 && (
            <div className="space-y-2 mb-4">
              <p className="text-xs text-blue-500">{uploadFiles.length} αρχεία επιλεγμένα — μπορείτε να αλλάξετε τα ονόματα:</p>
              {uploadFiles.map((file) => (
                <div key={file.name} className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 border border-blue-100">
                  <svg className="w-4 h-4 text-blue-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                  </svg>
                  <span className="text-xs text-gray-400 shrink-0 w-32 truncate">{file.name}</span>
                  <input
                    value={uploadNames[file.name] || ""}
                    onChange={(e) =>
                      setUploadNames((prev) => ({ ...prev, [file.name]: e.target.value }))
                    }
                    className="flex-1 text-sm border border-blue-200 rounded px-2 py-1"
                    placeholder="Όνομα σχεδίου"
                  />
                  <button
                    onClick={() => removeUploadFile(file.name)}
                    className="text-gray-300 hover:text-red-500"
                    title="Αφαίρεση"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Upload button */}
          <button
            onClick={handleBulkUpload}
            disabled={uploading || uploadFiles.length === 0 || !uploadCategory}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap"
          >
            {uploading
              ? "Ανέβασμα..."
              : `Ανέβασμα ${uploadFiles.length > 1 ? `${uploadFiles.length} αρχείων` : "αρχείου"}`}
          </button>
        </div>
      )}

      {/* Category filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        <button
          onClick={() => setFilter("all")}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
            filter === "all"
              ? "bg-blue-600 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          Όλα ({designs.length})
        </button>
        {categories.map((cat) => {
          const count = designs.filter((d) => d.category === cat.id).length;
          return (
            <button
              key={cat.id}
              onClick={() => setFilter(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                filter === cat.id
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {cat.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Designs grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg mb-2">Δεν υπάρχουν σχέδια</p>
          <p className="text-sm">Ανεβάστε SVG αρχεία για να εμφανιστούν εδώ</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filtered.map((design) => (
            <div
              key={design.id}
              className={`relative bg-white rounded-xl border-2 p-3 transition ${
                design.enabled
                  ? "border-gray-200 hover:border-blue-300"
                  : "border-gray-100 opacity-50"
              }`}
            >
              {/* Preview */}
              <div className="aspect-square mb-2 bg-gray-50 rounded-lg flex items-center justify-center overflow-hidden p-2">
                <img
                  src={design.src}
                  alt={design.name}
                  className="max-w-full max-h-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              </div>

              {/* Name — inline editable */}
              {renamingId === design.id ? (
                <input
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onBlur={() => handleRename(design)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleRename(design);
                    if (e.key === "Escape") setRenamingId(null);
                  }}
                  className="w-full text-xs font-medium border border-blue-300 rounded px-1.5 py-0.5 mb-1 focus:outline-none focus:ring-1 focus:ring-blue-400"
                  autoFocus
                />
              ) : (
                <p
                  className="text-xs font-medium text-gray-700 truncate mb-1 cursor-pointer hover:text-blue-600"
                  onClick={() => {
                    setRenamingId(design.id);
                    setRenameValue(design.name);
                  }}
                  title="Κλικ για μετονομασία"
                >
                  {design.name}
                </p>
              )}
              <p className="text-[10px] text-gray-400 mb-2">{catLabel(design.category)}</p>

              {/* Actions */}
              <div className="flex items-center justify-between">
                {/* Toggle */}
                <button
                  onClick={() => toggleEnabled(design)}
                  className={`relative w-9 h-5 rounded-full transition ${
                    design.enabled ? "bg-green-500" : "bg-gray-300"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${
                      design.enabled ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </button>

                {/* Delete */}
                <button
                  onClick={() => handleDelete(design)}
                  className="text-gray-300 hover:text-red-500 transition"
                  title="Διαγραφή"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
