import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <h3 className="text-white text-lg font-bold mb-2">envelove</h3>
            <p className="text-sm leading-relaxed">
              share the loving news
            </p>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-white font-semibold mb-4">Κατηγορίες</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/prosklitria/gamou" className="hover:text-white transition">Γάμος</Link></li>
              <li><Link href="/prosklitria/vaptisis" className="hover:text-white transition">Βάπτιση</Link></li>
              <li><Link href="/prosklitria/paidiko-party" className="hover:text-white transition">Παιδικό Πάρτυ</Link></li>
              <li><Link href="/prosklitria/etairiki" className="hover:text-white transition">Εταιρική Πρόσκληση</Link></li>
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="text-white font-semibold mb-4">Πληροφορίες</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/blog" className="hover:text-white transition">Blog</Link></li>
              <li><Link href="/epikoinonia" className="hover:text-white transition">Επικοινωνία</Link></li>
              <li><Link href="/privacy" className="hover:text-white transition">Πολιτική Απορρήτου</Link></li>
              <li><Link href="/terms" className="hover:text-white transition">Όροι Χρήσης</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4">Επικοινωνία</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="tel:2106728760" className="hover:text-white transition">210 67 28 760</a></li>
              <li><a href="mailto:info@envelove.gr" className="hover:text-white transition">info@envelove.gr</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-8 flex flex-col sm:flex-row justify-between items-center text-xs text-gray-500">
          <p>&copy; {new Date().getFullYear()} envelove.gr</p>
          <p className="mt-2 sm:mt-0">
            Design by{" "}
            <a href="https://typografika.gr" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">
              TYPOGRAFIKA
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
