import Link from "next/link";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/admin/orders" className="font-bold text-gray-700">
              envelove.gr Admin
            </Link>
            <Link href="/admin/orders" className="text-sm text-gray-600 hover:text-gray-900">
              Παραγγελίες
            </Link>
            <Link href="/admin/customers" className="text-sm text-gray-600 hover:text-gray-900">
              Πελάτες
            </Link>
            <Link href="/admin/products" className="text-sm text-gray-600 hover:text-gray-900">
              Προϊόντα
            </Link>
            <Link href="/admin/previews" className="text-sm text-gray-600 hover:text-gray-900">
              Previews
            </Link>
            <Link href="/admin/integrations" className="text-sm text-gray-600 hover:text-gray-900">
              Ενσωματώσεις
            </Link>
            <Link href="/admin/import" className="text-sm text-gray-600 hover:text-gray-900">
              Import
            </Link>
            <Link href="/admin/fonts" className="text-sm text-gray-600 hover:text-gray-900">
              Fonts
            </Link>
            <Link href="/admin/designs" className="text-sm text-gray-600 hover:text-gray-900">
              Σχέδια
            </Link>
            <Link href="/admin/newsletter" className="text-sm text-gray-600 hover:text-gray-900">
              Newsletter
            </Link>
            <Link href="/admin/settings" className="text-sm text-gray-600 hover:text-gray-900">
              Ρυθμίσεις
            </Link>
          </div>
          <Link
            href="/admin/logout"
            className="text-sm text-red-600 hover:text-red-800"
          >
            Αποσύνδεση
          </Link>
        </div>
      </nav>
      {children}
    </div>
  );
}
