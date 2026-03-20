import Link from "next/link";
import Image from "next/image";

const categories = [
  {
    name: "Γάμος",
    description: "Κλασικά, μοντέρνα, boho & floral σχέδια για τη μεγάλη σας μέρα.",
    href: "/prosklitria/gamou",
    image: "/images/categories/gamou.jpg",
  },
  {
    name: "Βάπτιση",
    description: "Χαρούμενα σχέδια για αγόρι και κορίτσι σε μοναδικές παλέτες χρωμάτων.",
    href: "/prosklitria/vaptisis",
    image: "/images/categories/vaptisis.jpg",
  },
  {
    name: "Παιδικό Πάρτυ",
    description: "Πολύχρωμα και διασκεδαστικά σχέδια για γενέθλια και γιορτές.",
    href: "/prosklitria/paidiko-party",
    image: "/images/categories/paidiko.jpg",
  },
  {
    name: "Εταιρική Πρόσκληση",
    description: "Επαγγελματικά σχέδια για events, εγκαίνια και παρουσιάσεις.",
    href: "/prosklitria/etairiki",
    image: "/images/categories/etairiki.jpg",
  },
];

const steps = [
  {
    num: "01",
    title: "Επιλέξτε σχέδιο",
    description: "Περιηγηθείτε στη συλλογή μας και βρείτε αυτό που σας ταιριάζει.",
  },
  {
    num: "02",
    title: "Σχεδιάστε online",
    description: "Προσθέστε ονόματα, ημερομηνία, τοποθεσία, QR code και χάρτη Google Maps.",
  },
  {
    num: "03",
    title: "Εκτύπωση & Αποστολή",
    description: "Premium εκτύπωση σε επιλεγμένα χαρτιά. Ασορτί φάκελος. Παράδοση πανελλαδικά.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero with background image */}
      <section className="relative min-h-[600px] flex items-center">
        <Image
          src="/images/theme images/banner-1.jpg"
          alt="Προσκλητήρια - Envelove.gr"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-white/60" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-24 w-full">
          <div className="max-w-xl">
            <p className="text-teal-600 font-semibold tracking-widest uppercase text-sm mb-5">
              share the loving news
            </p>
            <h1 className="text-5xl md:text-7xl font-bold text-gray-600 mb-6 leading-[1.1]">
              Σχεδιάστε
              <br />
              <span className="text-teal-500">την πρόσκλησή</span>
              <br />
              σας online
            </h1>
            <p className="text-xl text-gray-600 mb-10 leading-relaxed">
              Μοναδικά προσκλητήρια γάμου, βάπτισης, παιδικού πάρτυ
              και εταιρικών events. Online editor, premium εκτύπωση.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/prosklitria/gamou"
                className="bg-teal-500 text-white font-semibold px-8 py-4 rounded-full hover:bg-teal-600 transition text-lg"
              >
                Δείτε τη Συλλογή
              </Link>
              <Link
                href="/epikoinonia"
                className="border-2 border-gray-500 text-gray-600 font-semibold px-8 py-4 rounded-full hover:bg-gray-500 hover:text-white transition text-lg"
              >
                Επικοινωνία
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4 text-gray-600">
            Τι ψάχνετε;
          </h2>
          <p className="text-center text-gray-500 text-lg mb-14 max-w-2xl mx-auto">
            Επιλέξτε κατηγορία και ανακαλύψτε τη συλλογή μας
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                href={cat.href}
                className="group bg-white rounded-2xl border border-gray-200 hover:border-teal-400 hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col"
              >
                {/* Photo area — 600:713 ratio */}
                <div className="relative aspect-[600/713] bg-gray-100">
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="text-xl font-bold text-gray-600 group-hover:text-teal-600 transition mb-2">
                    {cat.name}
                  </h3>
                  <p className="text-gray-500 text-sm mb-4 flex-1 leading-relaxed">
                    {cat.description}
                  </p>
                  <span className="text-teal-500 font-semibold group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                    Δείτε σχέδια
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                    </svg>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16 text-gray-600">
            Πώς λειτουργεί
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {steps.map((step, i) => (
              <div key={step.num} className="text-center">
                <div className="w-20 h-20 rounded-full bg-teal-500 text-white text-2xl font-bold flex items-center justify-center mx-auto mb-6">
                  {step.num}
                </div>
                <h3 className="text-xl font-bold text-gray-600 mb-3">{step.title}</h3>
                <p className="text-gray-500 text-lg leading-relaxed">{step.description}</p>
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute right-0 top-1/2 text-gray-300">
                    &rarr;
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features — 2x2 grid, bold */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16 text-gray-600">
            Γιατί envelove
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                title: "Online Editor",
                desc: "Σχεδιάστε την πρόσκλησή σας σε πραγματικό χρόνο. Ελληνική τυπογραφία, πολλαπλές γραμματοσειρές, πλήρης μορφοποίηση.",
              },
              {
                title: "QR Code & Google Maps",
                desc: "Ενσωματώστε QR code με τα στοιχεία της εκδήλωσης και χάρτη Google Maps για εύκολη πρόσβαση.",
              },
              {
                title: "Premium Χαρτιά",
                desc: "Επιλέξτε ανάμεσα σε cotton, laid, smooth και kraft χαρτιά. Κάθε πρόσκληση με ασορτί φάκελο.",
              },
              {
                title: "Αποστολή Πανελλαδικά",
                desc: "Ασφαλής συσκευασία και αποστολή σε όλη την Ελλάδα. Παράδοση στην πόρτα σας μέσω courier.",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="bg-gray-50 rounded-2xl p-8 hover:bg-teal-50 transition-colors"
              >
                <h3 className="text-xl font-bold text-gray-600 mb-3">{f.title}</h3>
                <p className="text-gray-500 text-lg leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-24 bg-gray-700 text-white overflow-hidden">
        <div className="mx-auto max-w-4xl px-4 text-center relative z-10">
          <h2 className="text-3xl md:text-5xl font-bold mb-6">
            Έτοιμοι να ξεκινήσετε;
          </h2>
          <p className="text-gray-400 text-xl mb-10 max-w-xl mx-auto">
            Βρείτε το τέλειο σχέδιο και σχεδιάστε online την πρόσκλησή σας σε λίγα λεπτά.
          </p>
          <Link
            href="/prosklitria/gamou"
            className="inline-block bg-teal-500 text-white font-semibold px-10 py-4 rounded-full hover:bg-teal-400 transition text-lg"
          >
            Ξεκινήστε Τώρα
          </Link>
        </div>
      </section>
    </>
  );
}
