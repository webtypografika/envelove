"use client";

import { useState, useEffect, useCallback, useRef } from "react";

interface CustomColor {
  hex: string;
  name: string;
}

interface CustomBodyColor {
  image: string;
  name: string;
}

interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  widthMm: number;
  heightMm: number;
  maxLines: number;
  shape: string;
  category: string;
  price: number;
  image: string;
  woodBasePrice?: number;
  goldSurcharge?: number;
  designServicePrice?: number;
  availableColors?: CustomColor[];
  customBodyColors?: CustomBodyColor[];
}

const categoryLabels: Record<string, string> = {
  classic: "Αυτόματες",
  round: "Στρογγυλές",
  pocket: "Τσέπης",
  square: "Τετράγωνες",
  pen: "Στυλό",
  signs: "Επιγραφές",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [editing, setEditing] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("all");
  const [newColorHex, setNewColorHex] = useState("#000000");
  const [newColorName, setNewColorName] = useState("");
  // newBodyName removed — name is now edited inline in the list
  const [uploadingBody, setUploadingBody] = useState(false);
  const bodyFileRef = useRef<HTMLInputElement>(null);

  const fetchProducts = useCallback(async () => {
    const res = await fetch("/api/admin/products");
    const data = await res.json();
    setProducts(data.products);
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  async function handleSave() {
    if (!editing) return;
    setSaving(true);

    await fetch("/api/admin/products", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editing.id,
        name: editing.name,
        description: editing.description,
        price: editing.price,
        image: editing.image,
        widthMm: editing.widthMm,
        heightMm: editing.heightMm,
        maxLines: editing.maxLines,
        ...(editing.category === "signs" && {
          woodBasePrice: editing.woodBasePrice,
          goldSurcharge: editing.goldSurcharge,
        }),
        designServicePrice: editing.designServicePrice ?? 0,
        availableColors: editing.availableColors ?? [],
        customBodyColors: editing.customBodyColors ?? [],
      }),
    });

    await fetchProducts();
    setEditing(null);
    setSaving(false);
  }

  const filtered =
    filter === "all" ? products : products.filter((p) => p.category === filter);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-700">Διαχείριση Προϊόντων</h1>
        <span className="text-sm text-gray-400">{products.length} προϊόντα</span>
      </div>

      {/* Category filter */}
      <div className="flex gap-2 mb-6 flex-wrap">
        <button
          onClick={() => setFilter("all")}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
            filter === "all" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          Όλα
        </button>
        {Object.entries(categoryLabels).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
              filter === key ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Products table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Προϊόν</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Κατηγορία</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Διαστάσεις</th>
              <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase">Τιμή</th>
              <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map((product) => (
              <tr key={product.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-10 h-10 object-contain rounded bg-gray-100"
                    />
                    <div>
                      <p className="font-medium text-gray-700 text-sm">{product.name}</p>
                      <p className="text-xs text-gray-400 truncate max-w-xs">{product.description}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                    {categoryLabels[product.category] || product.category}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">
                  {product.widthMm}x{product.heightMm}mm
                </td>
                <td className="px-4 py-3 text-right font-semibold text-gray-700">
                  {product.price.toFixed(2)}€
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => setEditing({ ...product })}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    Επεξεργασία
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-[520px] max-w-[95vw] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h3 className="font-semibold text-gray-700">Επεξεργασία: {editing.name}</h3>
              <button
                onClick={() => setEditing(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Όνομα</label>
                <input
                  type="text"
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Περιγραφή</label>
                <textarea
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Τιμή (€)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editing.price}
                    onChange={(e) => setEditing({ ...editing, price: parseFloat(e.target.value) || 0 })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Χρέωση σχεδιασμού (€)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editing.designServicePrice ?? 0}
                    onChange={(e) => setEditing({ ...editing, designServicePrice: parseFloat(e.target.value) || 0 })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Εικόνα (path)</label>
                  <input
                    type="text"
                    value={editing.image}
                    onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Πλάτος (mm)</label>
                  <input
                    type="number"
                    value={editing.widthMm}
                    onChange={(e) => setEditing({ ...editing, widthMm: parseInt(e.target.value) || 0 })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ύψος (mm)</label>
                  <input
                    type="number"
                    value={editing.heightMm}
                    onChange={(e) => setEditing({ ...editing, heightMm: parseInt(e.target.value) || 0 })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Μέγ. γραμμές</label>
                  <input
                    type="number"
                    value={editing.maxLines}
                    onChange={(e) => setEditing({ ...editing, maxLines: parseInt(e.target.value) || 1 })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              {editing.category === "signs" && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ξύλινη βάση (€)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={editing.woodBasePrice ?? 35}
                      onChange={(e) => setEditing({ ...editing, woodBasePrice: parseFloat(e.target.value) || 0 })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Χρυσό επιπλέον (€)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={editing.goldSurcharge ?? 0}
                      onChange={(e) => setEditing({ ...editing, goldSurcharge: parseFloat(e.target.value) || 0 })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Text color management */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Χρώματα κειμένου
                  {(editing.availableColors ?? []).length > 0 && (
                    <span className="ml-2 text-xs font-normal text-gray-400">({editing.availableColors!.length} χρώματα)</span>
                  )}
                </label>
                {(editing.availableColors ?? []).length > 0 && (
                  <div className="space-y-1.5 mb-3">
                    {editing.availableColors!.map((c, i) => (
                      <div key={i} className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-1.5 border border-gray-200">
                        <div className="flex flex-col">
                          <button type="button" disabled={i === 0} onClick={() => {
                            const arr = [...editing.availableColors!]; [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
                            setEditing({ ...editing, availableColors: arr });
                          }} className="text-gray-400 hover:text-gray-600 disabled:opacity-20 leading-none text-xs">&#9650;</button>
                          <button type="button" disabled={i === editing.availableColors!.length - 1} onClick={() => {
                            const arr = [...editing.availableColors!]; [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
                            setEditing({ ...editing, availableColors: arr });
                          }} className="text-gray-400 hover:text-gray-600 disabled:opacity-20 leading-none text-xs">&#9660;</button>
                        </div>
                        <span className="w-6 h-6 rounded-full border border-gray-300 flex-shrink-0" style={{ backgroundColor: c.hex }} />
                        <span className="text-sm text-gray-700 flex-1">{c.name}</span>
                        <button type="button" onClick={() => {
                          const colors = [...(editing.availableColors ?? [])]; colors.splice(i, 1);
                          setEditing({ ...editing, availableColors: colors });
                        }} className="text-gray-400 hover:text-red-500">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    className="w-9 h-9 rounded border border-gray-300 cursor-pointer p-0.5"
                  />
                  <input
                    type="text"
                    value={newColorName}
                    onChange={(e) => setNewColorName(e.target.value)}
                    placeholder="Όνομα χρώματος (π.χ. Μαύρο)"
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && newColorName.trim()) {
                        e.preventDefault();
                        const colors = [...(editing.availableColors ?? []), { hex: newColorHex, name: newColorName.trim() }];
                        setEditing({ ...editing, availableColors: colors });
                        setNewColorName("");
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newColorName.trim()) return;
                      const colors = [...(editing.availableColors ?? []), { hex: newColorHex, name: newColorName.trim() }];
                      setEditing({ ...editing, availableColors: colors });
                      setNewColorName("");
                    }}
                    className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200 font-medium"
                  >
                    +
                  </button>
                </div>
                {/* Copy text colors from another product */}
                {products.some((p) => p.id !== editing.id && (p.availableColors ?? []).length > 0) && (
                  <select
                    value=""
                    onChange={(e) => {
                      const source = products.find((p) => p.id === e.target.value);
                      if (source?.availableColors) {
                        setEditing({ ...editing, availableColors: [...source.availableColors] });
                      }
                    }}
                    className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  >
                    <option value="">Αντιγραφή από άλλο προϊόν...</option>
                    {products.filter((p) => p.id !== editing.id && (p.availableColors ?? []).length > 0).map((p) => (
                      <option key={p.id} value={p.id}>{p.name} ({p.availableColors!.length} χρώματα)</option>
                    ))}
                  </select>
                )}
                <p className="text-xs text-gray-400 mt-1">Αν δεν ορίσετε χρώματα, θα χρησιμοποιηθούν τα default.</p>
              </div>

              {/* Body color management */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Χρώματα συσκευής
                  {(editing.customBodyColors ?? []).length > 0 && (
                    <span className="ml-2 text-xs font-normal text-gray-400">({editing.customBodyColors!.length} χρώματα)</span>
                  )}
                </label>

                {/* List of existing body colors — editable name inline */}
                {(editing.customBodyColors ?? []).length > 0 && (
                  <div className="space-y-2 mb-3">
                    {editing.customBodyColors!.map((c, i) => (
                      <div key={i} className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 border border-gray-200">
                        <div className="flex flex-col">
                          <button type="button" disabled={i === 0} onClick={() => {
                            const arr = [...editing.customBodyColors!]; [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
                            setEditing({ ...editing, customBodyColors: arr });
                          }} className="text-gray-400 hover:text-gray-600 disabled:opacity-20 leading-none text-xs">&#9650;</button>
                          <button type="button" disabled={i === editing.customBodyColors!.length - 1} onClick={() => {
                            const arr = [...editing.customBodyColors!]; [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
                            setEditing({ ...editing, customBodyColors: arr });
                          }} className="text-gray-400 hover:text-gray-600 disabled:opacity-20 leading-none text-xs">&#9660;</button>
                        </div>
                        <img src={c.image} alt={c.name} className="w-12 h-12 rounded object-cover border border-gray-300 flex-shrink-0" />
                        <input
                          type="text"
                          value={c.name}
                          onChange={(e) => {
                            const arr = [...editing.customBodyColors!];
                            arr[i] = { ...arr[i], name: e.target.value };
                            setEditing({ ...editing, customBodyColors: arr });
                          }}
                          placeholder="Όνομα..."
                          className="flex-1 border border-gray-200 rounded px-2 py-1 text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
                        />
                        <button type="button" onClick={() => {
                          const colors = [...(editing.customBodyColors ?? [])]; colors.splice(i, 1);
                          setEditing({ ...editing, customBodyColors: colors });
                        }} className="text-gray-400 hover:text-red-500">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add new body color — photo first */}
                <input
                  ref={bodyFileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  disabled={uploadingBody}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploadingBody(true);
                    try {
                      const reader = new FileReader();
                      reader.onload = () => {
                        const dataUrl = reader.result as string;
                        const colors = [...(editing.customBodyColors ?? []), { image: dataUrl, name: "" }];
                        setEditing({ ...editing, customBodyColors: colors });
                        setUploadingBody(false);
                        if (bodyFileRef.current) bodyFileRef.current.value = "";
                      };
                      reader.onerror = () => {
                        alert("Σφάλμα ανάγνωσης αρχείου");
                        setUploadingBody(false);
                        if (bodyFileRef.current) bodyFileRef.current.value = "";
                      };
                      reader.readAsDataURL(file);
                    } catch {
                      alert("Σφάλμα");
                      setUploadingBody(false);
                      if (bodyFileRef.current) bodyFileRef.current.value = "";
                    }
                  }}
                />
                <button
                  type="button"
                  disabled={uploadingBody}
                  onClick={() => bodyFileRef.current?.click()}
                  className="w-full px-3 py-2 bg-blue-50 text-blue-600 border border-blue-200 border-dashed rounded-lg text-sm hover:bg-blue-100 font-medium disabled:opacity-40 transition"
                >
                  {uploadingBody ? "Ανέβασμα..." : "+ Προσθήκη εικόνας"}
                </button>

                {/* Copy body colors from another product */}
                {products.some((p) => p.id !== editing.id && (p.customBodyColors ?? []).length > 0) && (
                  <select
                    value=""
                    onChange={(e) => {
                      const source = products.find((p) => p.id === e.target.value);
                      if (source?.customBodyColors) {
                        setEditing({ ...editing, customBodyColors: [...source.customBodyColors] });
                      }
                    }}
                    className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  >
                    <option value="">Αντιγραφή από άλλο προϊόν...</option>
                    {products.filter((p) => p.id !== editing.id && (p.customBodyColors ?? []).length > 0).map((p) => (
                      <option key={p.id} value={p.id}>{p.name} ({p.customBodyColors!.length} χρώματα)</option>
                    ))}
                  </select>
                )}
                <p className="text-xs text-gray-400 mt-1">Αν δεν ορίσετε χρώματα, θα χρησιμοποιηθούν τα default.</p>
              </div>

              <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-500">
                <p><strong>ID:</strong> {editing.id} | <strong>Κατηγορία:</strong> {categoryLabels[editing.category]} | <strong>Σχήμα:</strong> {editing.shape}</p>
              </div>
            </div>

            <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-200 bg-gray-50">
              <button
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                Ακύρωση
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? "Αποθήκευση..." : "Αποθήκευση"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
