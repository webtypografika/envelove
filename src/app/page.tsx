import Link from "next/link";

const categories = [
  {
    name: "Προσκλητήρια Γάμου",
    description: "Κλασικά, μοντέρνα και minimal σχέδια για τη μεγάλη σας μέρα.",
    href: "/prosklitria/gamou",
  },
  {
    name: "Προσκλητήρια Βάπτισης",
    description: "Χαρούμενα σχέδια για αγόρι και κορίτσι, σε μοναδικές παλέτες χρωμάτων.",
    href: "/prosklitria/vaptisis",
  },
  {
    name: "Προσκλητήρια Αρραβώνα",
    description: "Κομψά και ρομαντικά σχέδια για τον αρραβώνα σας.",
    href: "/prosklitria/arravona",
  },
];

const steps = [
  {
    num: "1",
    title: "Επιλέξτε σχέδιο",
    description: "Περιηγηθείτε στη συλλογή μας και βρείτε το προσκλητήριο που σας ταιριάζει.",
  },
  {
    num: "2",
    title: "Προσαρμόστε τα στοιχεία",
    description: "Προσθέστε τα ονόματα, ημερομηνία, τοποθεσία και όλες τις λεπτομέρειες της εκδήλωσής σας.",
  },
  {
    num: "3",
    title: "Παραλάβετε",
    description: "Εκτύπωση σε premium χαρτί και αποστολή σε όλη την Ελλάδα.",
  },
];

const features = [
  {
    title: "Μοναδικά Σχέδια",
    description: "Πρωτότυπα σχέδια προσκλητηρίων που ξεχωρίζουν — κλασικά, μοντέρνα, minimal, bohο και floral.",
  },
  {
    title: "Ποιοτική Εκτύπωση",
    description: "Premium χαρτιά και τεχνικές εκτύπωσης — letterpress, foil stamping, ψηφιακή εκτύπωση υψηλής ανάλυσης.",
  },
  {
    title: "Αποστολή Πανελλαδικά",
    description: "Παράδοση σε όλη την Ελλάδα μέσω courier. Ασφαλής συσκευασία για τέλεια παραλαβή.",
  },
];

const faqItems = [
  {
    question: "Πόσο νωρίς πρέπει να παραγγείλω τα προσκλητήρια;",
    answer: "Ιδανικά 2-3 μήνες πριν την εκδήλωσή σας, ώστε να υπάρχει χρόνος για δοκιμαστική εκτύπωση και τυχόν αλλαγές. Σε περίπτωση που χρειάζεστε κάτι πιο άμεσο, επικοινωνήστε μαζί μας.",
  },
  {
    question: "Μπορώ να κάνω αλλαγές στο σχέδιο;",
    answer: "Φυσικά! Μπορούμε να προσαρμόσουμε χρώματα, γραμματοσειρές, κείμενο και layout σύμφωνα με τις προτιμήσεις σας. Επικοινωνήστε μαζί μας για να συζητήσουμε τις αλλαγές.",
  },
  {
    question: "Τι χαρτί χρησιμοποιείτε;",
    answer: "Χρησιμοποιούμε premium χαρτιά — cotton, laid, smooth — σε διάφορα βάρη και υφές. Κάθε σχέδιο συνοδεύεται από προτεινόμενο χαρτί, αλλά μπορείτε να επιλέξετε διαφορετικό.",
  },
  {
    question: "Στέλνετε δείγμα πριν την τελική εκτύπωση;",
    answer: "Ναι, μπορούμε να στείλουμε δοκιμαστική εκτύπωση (proof) πριν προχωρήσουμε στην παραγωγή, ώστε να βεβαιωθείτε ότι όλα είναι ακριβώς όπως τα θέλετε.",
  },
  {
    question: "Κάνετε αποστολή σε όλη την Ελλάδα;",
    answer: "Ναι, αποστέλλουμε πανελλαδικά μέσω ACS και ΕΛΤΑ Courier. Τα προσκλητήρια συσκευάζονται προσεκτικά για ασφαλή μεταφορά.",
  },
  {
    question: "Αναλαμβάνετε και τους φακέλους;",
    answer: "Ναι, κάθε προσκλητήριο συνοδεύεται από ασορτί φάκελο. Μπορείτε να επιλέξετε χρώμα και υφή φακέλου, καθώς και εκτύπωση ονομάτων ή διευθύνσεων.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-rose-500 to-rose-600 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Προσκλητήρια
            <br />
            <span className="text-rose-100">που Ξεχωρίζουν</span>
          </h1>
          <p className="text-lg md:text-xl text-rose-100 max-w-2xl mx-auto mb-8">
            Μοναδικά σχέδια προσκλητηρίων γάμου, βάπτισης και αρραβώνα.
            Ποιοτική εκτύπωση, αποστολή πανελλαδικά.
          </p>
          <div className="flex justify-center">
            <Link
              href="/prosklitria/gamou"
              className="inline-block bg-white text-rose-600 font-semibold px-10 py-3.5 rounded-lg hover:bg-rose-100 transition text-lg"
            >
              Δείτε τη Συλλογή
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-700">
            Κατηγορίες Προσκλητηρίων
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                href={cat.href}
                className="bg-white rounded-xl border border-gray-200 hover:border-rose-300 hover:shadow-lg transition group overflow-hidden flex flex-col"
              >
                <div className="bg-rose-50 h-44 flex items-center justify-center p-4">
                  <span className="text-rose-300 text-6xl">&#9825;</span>
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 group-hover:text-rose-600 mb-2">
                    {cat.name}
                  </h3>
                  <p className="text-gray-600 text-sm mb-3 flex-1">
                    {cat.description}
                  </p>
                  <span className="text-sm text-rose-600 font-medium">
                    Δείτε σχέδια &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-700">
            Πώς λειτουργεί
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step) => (
              <div key={step.num} className="text-center">
                <div className="w-14 h-14 rounded-full bg-rose-600 text-white text-2xl font-bold flex items-center justify-center mx-auto mb-4">
                  {step.num}
                </div>
                <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
                <p className="text-gray-500">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-700">
            Γιατί envelove.gr
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature) => (
              <div key={feature.title} className="text-center">
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-gray-500">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-700">
            Συχνές Ερωτήσεις
          </h2>
          <div className="max-w-3xl mx-auto space-y-3">
            {faqItems.map((item) => (
              <details
                key={item.question}
                className="group bg-gray-50 border border-gray-200 rounded-lg"
              >
                <summary className="cursor-pointer px-6 py-4 font-medium text-gray-800 flex items-center justify-between list-none">
                  {item.question}
                  <span className="ml-2 text-gray-400 group-open:rotate-180 transition-transform">
                    &#9660;
                  </span>
                </summary>
                <div className="px-6 pb-4 text-gray-600">
                  {item.answer}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-rose-600 text-white py-12">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            Βρείτε το τέλειο προσκλητήριο
          </h2>
          <p className="text-rose-200 mb-6">
            Μοναδικά σχέδια — Ποιοτική εκτύπωση — Αποστολή πανελλαδικά
          </p>
          <Link
            href="/prosklitria/gamou"
            className="inline-block bg-white text-rose-600 font-semibold px-8 py-3 rounded-lg hover:bg-rose-100 transition"
          >
            Ξεκινήστε Τώρα
          </Link>
        </div>
      </section>

      {/* FAQPage structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqItems.map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: {
                "@type": "Answer",
                text: item.answer,
              },
            })),
          }),
        }}
      />
    </>
  );
}
