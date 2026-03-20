import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company */}
          <div>
            <h3 className="text-white text-lg font-bold mb-4">stamp.gr</h3>
            <p className="text-sm leading-relaxed">
              Σχεδιάστε και παραγγείλετε τη σφραγίδα σας online.
              Αποστολή εντός 24 ωρών πανελλαδικά.
            </p>
          </div>

          {/* Products */}
          <div>
            <h4 className="text-white font-semibold mb-4">Σφραγίδες</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/sfragides/aftomates" className="hover:text-white">Αυτόματες</Link></li>
              <li><Link href="/sfragides/stroggyles" className="hover:text-white">Στρογγυλές</Link></li>
              <li><Link href="/sfragides/tsepis" className="hover:text-white">Τσέπης</Link></li>
              <li><Link href="/sfragides/tetragones" className="hover:text-white">Τετράγωνες</Link></li>
              <li><Link href="/sfragides/stylo" className="hover:text-white">Στυλό</Link></li>
              <li><Link href="/sfragides/epigrafes" className="hover:text-white">Επιγραφές</Link></li>
            </ul>
          </div>

          {/* Information */}
          <div>
            <h4 className="text-white font-semibold mb-4">Πληροφορίες</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/blog" className="hover:text-white">Blog</Link></li>
              <li><Link href="/epikoinonia" className="hover:text-white">Επικοινωνία</Link></li>
              <li><Link href="/privacy" className="hover:text-white">Πολιτική Απορρήτου</Link></li>
              <li><Link href="/terms" className="hover:text-white">Όροι Χρήσης</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4">Επικοινωνία</h4>
            <ul className="space-y-1 text-sm">
              <li>
                <a href="tel:2106728760" className="hover:text-white inline-block py-1.5">
                  210 67 28 760
                </a>
              </li>
              <li>
                <a href="tel:6932545983" className="hover:text-white inline-block py-1.5">
                  693 254 5983
                </a>
              </li>
              <li>
                <a href="mailto:orders@stamp.gr" className="hover:text-white">
                  orders@stamp.gr
                </a>
              </li>
              <li className="pt-2">
                Καπετάν Χρονά 17<br />
                Αθήνα (Ελληνορώσων), 11525
              </li>
              <li className="pt-1 text-xs">
                Δε-Τρ-Πε-Πα: 08:00-15:00<br />
                Τε: 09:00-17:00
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8 flex flex-col sm:flex-row justify-between items-center text-sm">
          <p>&copy; {new Date().getFullYear()} stamp.gr - Όλα τα δικαιώματα κατοχυρωμένα</p>
          <p className="mt-2 sm:mt-0">
            Design by{" "}
            <a
              href="https://typografika.gr"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white"
            >
              TYPOGRAFIKA
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
