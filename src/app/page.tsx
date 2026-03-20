import Image from "next/image";
import Link from "next/link";
import { stampModels, categoryLabels, categoryDescriptions, categorySlug } from "@/data/stamps";
import type { StampCategory } from "@/types/stamp";

const categories: { key: StampCategory; count: number; image: string }[] = [
  { key: "classic", count: 7, image: "/images/stamps/printy-4912.jpg" },
  { key: "round", count: 3, image: "/images/stamps/printy-4642.jpg" },
  { key: "pocket", count: 4, image: "/images/stamps/mobile-9411.jpg" },
  { key: "square", count: 4, image: "/images/stamps/printy-4923.jpg" },
  { key: "pen", count: 2, image: "/images/stamps/smart-silver.jpg" },
];

const features = [
  {
    title: "Online Editor",
    description: "Σχεδιάστε σε πραγματικό χρόνο με τον μοναδικό WYSIWYG editor — κείμενο, λογότυπο, QR code, κυκλικό κείμενο. Βλέπετε ακριβώς τι θα αποτυπωθεί.",
  },
  {
    title: "Αποστολή σε 24 ώρες",
    description: "Κατασκευή αυθημερόν & αποστολή εντός 24 ωρών σε όλη την Ελλάδα μέσω ACS / ΕΛΤΑ Courier.",
  },
  {
    title: "Trodat Ποιότητα",
    description: "Εξουσιοδοτημένος dealer Trodat στην Ελλάδα — χρησιμοποιούμε αποκλειστικά Trodat & Goldring, τους κορυφαίους κατασκευαστές παγκοσμίως.",
  },
];

const steps = [
  {
    num: "1",
    title: "Επιλέξτε μοντέλο σφραγίδας",
    description: "Αυτόματες, στρογγυλές, τσέπης, στυλό — βρείτε αυτό που ταιριάζει στις ανάγκες σας.",
  },
  {
    num: "2",
    title: "Σχεδιάστε στον online editor",
    description: "Γράψτε κείμενο, ανεβάστε λογότυπο, προσθέστε QR code, κυκλικό κείμενο — βλέπετε live το αποτέλεσμα. Δωρεάν, χωρίς εγγραφή.",
  },
  {
    num: "3",
    title: "Παραλάβετε σε 24 ώρες",
    description: "Κατασκευάζουμε και αποστέλλουμε την ίδια ημέρα σε όλη την Ελλάδα.",
  },
];

const testimonials = [
  {
    name: "Stavros Malliaris",
    text: "Πολύ εύκολη δημιουργία σφραγίδας online, σε λογική τιμή και με άριστη εξυπηρέτηση. Αφού έστειλα την παραγγελία, επικοινώνησαν μαζί μου και προσάρμοσαν την σφραγίδα δωρεάν για να δείχνει καλύτερη.",
    rating: 5,
  },
  {
    name: "Αριστείδης Καρασιώτας",
    text: "Καταπληκτική ιδέα να μπορείς να φτιάξεις στον υπολογιστή σου ακριβώς αυτό που θες να εμφανίζει η σφραγίδα. Εκτός αυτού η παράδοσή της γίνεται μέσα σε λίγες ώρες!",
    rating: 5,
  },
  {
    name: "Markos Torpillas",
    text: "Πάρα πολύ καλή δουλειά με άμεση ανταπόκριση με επαγγελματικό τρόπο. Μεγάλες δυνατότητες και πάρα πολύ καλή δουλειά και αποτέλεσμα στην καλύτερη δυνατή τιμή.",
    rating: 5,
  },
  {
    name: "Αγγελική Σαλαπατάρα",
    text: "Άψογη δουλειά! Άμεση εξυπηρέτηση, συνεχές ενδιαφέρον για αλλαγές και τροποποιήσεις. Εξαιρετική απόδοση του λογοτύπου, ακόμα και σε μικρή σφραγίδα. Τρομερή σχέση τιμής-ποιότητας!",
    rating: 5,
  },
  {
    name: "Konstantinos Davios Filaretos",
    text: "Παράδοση σε λιγότερο από μία ημέρα, σε νησί των Κυκλάδων. Well done guys!",
    rating: 5,
  },
];

const faqItems = [
  {
    question: "Πώς φτιάχνω σφραγίδα online;",
    answer: "Επιλέγετε το μοντέλο σφραγίδας που θέλετε, σχεδιάζετε το αποτύπωμα στον online editor μας σε πραγματικό χρόνο, και ολοκληρώνετε την παραγγελία. Δεν χρειάζεται κανένα πρόγραμμα — όλα γίνονται από τον browser σας.",
  },
  {
    question: "Πόσο κοστίζει μια σφραγίδα;",
    answer: "Οι τιμές ξεκινούν από €14 για αυτόματες σφραγίδες Trodat. Η τελική τιμή εξαρτάται από το μοντέλο και το μέγεθος. Ο σχεδιασμός στον editor μας είναι δωρεάν.",
  },
  {
    question: "Πόσο γρήγορα θα την παραλάβω;",
    answer: "Οι παραγγελίες που ολοκληρώνονται εντός του ωραρίου κατασκευάζονται και αποστέλλονται την ίδια ημέρα. Η παράδοση γίνεται εντός 24 ωρών σε όλη την Ελλάδα μέσω courier (ACS/ΕΛΤΑ).",
  },
  {
    question: "Τι σφραγίδα χρειάζομαι για εταιρεία;",
    answer: "Για εταιρική χρήση συνήθως επιλέγεται μια αυτόματη σφραγίδα Trodat (π.χ. Printy 4912 ή 4913) με την επωνυμία, ΑΦΜ, διεύθυνση και τηλέφωνο της εταιρείας. Στρογγυλές σφραγίδες χρησιμοποιούνται για λογότυπα.",
  },
  {
    question: "Μπορώ να βάλω λογότυπο στη σφραγίδα;",
    answer: "Ναι, ο editor μας υποστηρίζει ανέβασμα λογοτύπου σε μορφή εικόνας (PNG, JPG). Μπορείτε να τοποθετήσετε το λογότυπο δίπλα ή πάνω από το κείμενο της σφραγίδας.",
  },
  {
    question: "Τι ποιότητα σφραγίδες χρησιμοποιείτε;",
    answer: "Χρησιμοποιούμε αποκλειστικά σφραγίδες Trodat και Goldring, τους κορυφαίους κατασκευαστές σφραγίδων παγκοσμίως. Είμαστε εξουσιοδοτημένος dealer Trodat στην Ελλάδα.",
  },
  {
    question: "Πώς αλλάζω μελάνι/ταμπόν;",
    answer: "Κάθε σφραγίδα Trodat έχει αντικαταστάσιμο ταμπόν μελανιού. Απλά σύρετε το παλιό ταμπόν προς τα έξω και τοποθετήστε το καινούριο. Τα ανταλλακτικά ταμπόν διαρκούν χιλιάδες αποτυπώματα.",
  },
  {
    question: "Κάνετε αποστολή σε όλη την Ελλάδα;",
    answer: "Ναι, αποστέλλουμε πανελλαδικά μέσω ACS και ΕΛΤΑ Courier. Η αποστολή γίνεται εντός 24 ωρών από την ολοκλήρωση της παραγγελίας. Παραδίδουμε σε κατοικίες, γραφεία και σημεία παραλαβής.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-600 to-blue-700 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Σφραγίδες Online
            <br />
            <span className="text-blue-100">σε Πραγματικό Χρόνο</span>
          </h1>
          <p className="text-lg md:text-xl text-blue-100 max-w-2xl mx-auto mb-8">
            Ο μοναδικός ελληνικός online editor σφραγίδων — σχεδιάστε, δείτε
            live preview και παραγγείλετε. Αποστολή εντός 24 ωρών σε όλη την Ελλάδα.
          </p>
          <div className="flex justify-center">
            <Link
              href="/sfragides/aftomates"
              className="inline-block bg-white text-blue-600 font-semibold px-10 py-3.5 rounded-lg hover:bg-blue-100 transition text-lg"
            >
              Δοκιμάστε τον Editor
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-700">
            Κατηγορίες Σφραγίδων
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.key}
                href={`/sfragides/${categorySlug[cat.key]}`}
                className="bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-lg transition group overflow-hidden flex flex-col"
              >
                <div className="bg-white h-44 flex items-center justify-center p-4">
                  <Image
                    src={cat.image}
                    alt={categoryLabels[cat.key]}
                    width={200}
                    height={200}
                    className="object-contain h-full w-auto"
                    priority={cat.key === "classic"}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                </div>
                <div className="p-5 bg-blue-50 flex flex-col flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 group-hover:text-blue-600 mb-2">
                    {categoryLabels[cat.key]}
                  </h3>
                  <p className="text-gray-600 text-sm mb-3 flex-1">
                    {categoryDescriptions[cat.key]}
                  </p>
                  <span className="text-sm text-blue-600 font-medium">
                    {cat.count} μοντέλα &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Editor Showcase */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center mb-12">
            <span className="inline-block bg-blue-100 text-blue-700 text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
              Μοναδικό στην Ελλάδα
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              Σχεδιάστε τη σφραγίδα σας
              <span className="text-blue-600"> σε πραγματικό χρόνο</span>
            </h2>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto">
              Ο online editor μας σας δίνει πλήρη έλεγχο — βλέπετε ακριβώς το αποτέλεσμα πριν παραγγείλετε. Χωρίς κόστος σχεδιασμού, χωρίς αναμονή.
            </p>
          </div>

          {/* Editor screenshot */}
          <div className="mb-12 rounded-xl overflow-hidden shadow-2xl border border-gray-200">
            <Image
              src="/images/editor-screenshot.png"
              alt="Online editor σφραγίδων - Σχεδιάστε τη σφραγίδα σας σε πραγματικό χρόνο"
              width={1386}
              height={644}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 1060px"
              className="w-full h-auto"
              priority
            />
          </div>

          {/* Feature grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 mb-12">
            {[
              {
                icon: (
                  <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="3" y="4" width="30" height="28" rx="3" stroke="#3B82F6" strokeWidth="2"/>
                    <path d="M12 24L18 10L24 24" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M14 20H22" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round"/>
                    <path d="M8 28H11" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round"/>
                    <path d="M14 28H20" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                ),
                title: "Κείμενο & Γραμματοσειρές",
                desc: "20+ γραμματοσειρές, πλήρης μορφοποίηση, προσαρμογή μεγέθους γράμμα-γράμμα",
              },
              {
                icon: (
                  <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="18" cy="18" r="14" stroke="#3B82F6" strokeWidth="2" strokeDasharray="4 3"/>
                    <circle cx="18" cy="18" r="8" stroke="#93C5FD" strokeWidth="1.5"/>
                    <path d="M9 12.5C11 9.5 14.5 8 18 8" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round"/>
                    <path d="M18 28C21.5 28 25 26.5 27 23.5" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round"/>
                  </svg>
                ),
                title: "Κυκλικό Κείμενο",
                desc: "Τοποθετήστε κείμενο σε καμπύλη — ιδανικό για στρογγυλές σφραγίδες & λογότυπα",
              },
              {
                icon: (
                  <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="4" y="6" width="28" height="24" rx="3" stroke="#3B82F6" strokeWidth="2"/>
                    <circle cx="13" cy="15" r="3" stroke="#93C5FD" strokeWidth="1.5"/>
                    <path d="M4 24L12 18L18 22L24 16L32 22" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M22 6V2M22 2L19 4.5M22 2L25 4.5" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ),
                title: "Ανέβασμα Λογοτύπου",
                desc: "Ανεβάστε εικόνα PNG/JPG και τοποθετήστε τη οπουδήποτε στη σφραγίδα",
              },
              {
                icon: (
                  <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="4" y="4" width="10" height="10" rx="1" stroke="#3B82F6" strokeWidth="2"/>
                    <rect x="22" y="4" width="10" height="10" rx="1" stroke="#3B82F6" strokeWidth="2"/>
                    <rect x="4" y="22" width="10" height="10" rx="1" stroke="#3B82F6" strokeWidth="2"/>
                    <rect x="8" y="8" width="2" height="2" fill="#3B82F6"/>
                    <rect x="26" y="8" width="2" height="2" fill="#3B82F6"/>
                    <rect x="8" y="26" width="2" height="2" fill="#3B82F6"/>
                    <rect x="22" y="22" width="4" height="4" fill="#93C5FD"/>
                    <rect x="28" y="22" width="4" height="4" fill="#3B82F6"/>
                    <rect x="22" y="28" width="4" height="4" fill="#3B82F6"/>
                    <rect x="28" y="28" width="4" height="4" fill="#93C5FD"/>
                  </svg>
                ),
                title: "QR Code στη Σφραγίδα",
                desc: "Ενσωματώστε QR code απευθείας στη σφραγίδα — URL, vCard, Wi-Fi",
              },
              {
                icon: (
                  <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M2 18C2 18 8 8 18 8C28 8 34 18 34 18C34 18 28 28 18 28C8 28 2 18 2 18Z" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="18" cy="18" r="5" stroke="#3B82F6" strokeWidth="2"/>
                    <circle cx="18" cy="18" r="2" fill="#93C5FD"/>
                  </svg>
                ),
                title: "WYSIWYG Preview",
                desc: "Αυτό που βλέπετε στην οθόνη είναι ακριβώς αυτό που θα αποτυπωθεί",
              },
              {
                icon: (
                  <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20 4L16 20" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round"/>
                    <path d="M28 12L16 20L20 32" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="16" cy="20" r="3" fill="#93C5FD"/>
                    <path d="M6 16L10 14" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round"/>
                    <path d="M6 24L10 22" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                ),
                title: "Άμεσο Αποτέλεσμα",
                desc: "Κάθε αλλαγή εμφανίζεται αμέσως — δεν περιμένετε proof ή email",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="bg-gray-50 rounded-xl p-5 border border-gray-100 hover:border-blue-200 hover:shadow-md transition"
              >
                <div className="mb-3">{f.icon}</div>
                <h3 className="font-semibold text-gray-800 mb-1.5">{f.title}</h3>
                <p className="text-sm text-gray-500">{f.desc}</p>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="text-center">
            <Link
              href="/sfragides/aftomates"
              className="inline-block bg-blue-600 text-white font-semibold px-10 py-4 rounded-xl text-lg hover:bg-blue-700 transition shadow-lg shadow-blue-600/20"
            >
              Δοκιμάστε τον Editor &rarr;
            </Link>
            <p className="text-sm text-gray-500 mt-3">
              Δωρεάν — χωρίς εγγραφή, χωρίς δέσμευση
            </p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-700">
            Πώς λειτουργεί
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step) => (
              <div key={step.num} className="text-center">
                <div className="w-14 h-14 rounded-full bg-blue-600 text-white text-2xl font-bold flex items-center justify-center mx-auto mb-4">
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
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-700">
            Γιατί stamp.gr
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

      {/* Trust signals */}
      <section className="py-16 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <p className="text-4xl font-bold text-blue-600 mb-2">500+</p>
              <p className="text-gray-600 font-medium">Ικανοποιημένοι πελάτες</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-blue-600 mb-2">Trodat</p>
              <p className="text-gray-600 font-medium">Εξουσιοδοτημένος dealer</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-blue-600 mb-2">210 672 8760</p>
              <p className="text-gray-600 font-medium">Τηλεφωνική υποστήριξη</p>
            </div>
          </div>
        </div>
      </section>

      {/* QR Generator CTA */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl p-8 md:p-12 flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-3">
                Δωρεάν QR Code Generator
              </h2>
              <p className="text-gray-600 text-lg mb-6">
                Δημιουργήστε QR codes για URL, vCard, Wi-Fi, Email και πολλά
                ακόμα — χωρίς εγγραφή, χωρίς περιορισμούς.
              </p>
              <Link
                href="/qr-generator"
                className="inline-block bg-blue-600 text-white font-semibold px-8 py-3 rounded-lg hover:bg-blue-700 transition"
              >
                Δοκιμάστε Τώρα
              </Link>
            </div>
            <div className="hidden md:block bg-white rounded-xl p-4 shadow-sm border border-gray-200">
              <svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 27 27" shapeRendering="crispEdges"><path fill="#ffffff" d="M0 0h27v27H0z"/><path stroke="#1e40af" d="M1 1.5h7m3 0h4m4 0h7M1 2.5h1m5 0h1m5 0h4m2 0h1m5 0h1M1 3.5h1m1 0h3m1 0h1m1 0h1m3 0h1m2 0h1m2 0h1m1 0h3m1 0h1M1 4.5h1m1 0h3m1 0h1m1 0h2m1 0h6m1 0h1m1 0h3m1 0h1M1 5.5h1m1 0h3m1 0h1m1 0h1m3 0h1m3 0h1m1 0h1m1 0h3m1 0h1M1 6.5h1m5 0h1m1 0h1m2 0h1m1 0h4m1 0h1m5 0h1M1 7.5h7m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h7M9 8.5h4m2 0h3M1 9.5h1m1 0h5m3 0h2m1 0h2m3 0h5M4 10.5h2m3 0h1m1 0h3m1 0h1m1 0h2m1 0h1m3 0h1M2 11.5h1m1 0h2m1 0h1m1 0h1m1 0h4m1 0h7m1 0h2M1 12.5h2m1 0h3m1 0h1m1 0h1m1 0h1m3 0h1m1 0h1m1 0h1m4 0h1M1 13.5h4m2 0h1m1 0h1m1 0h1m4 0h1m1 0h4m1 0h3M1 14.5h3m5 0h2m2 0h2m2 0h2m1 0h1m1 0h1m1 0h1M1 15.5h1m3 0h1m1 0h1m1 0h2m3 0h3m1 0h5m1 0h2M1 16.5h1m3 0h1m4 0h1m2 0h2m1 0h3m1 0h2m3 0h1M1 17.5h1m2 0h1m1 0h6m1 0h1m1 0h7m1 0h1M9 18.5h1m7 0h1m3 0h2M1 19.5h7m2 0h1m1 0h2m3 0h1m1 0h1m1 0h1m1 0h3M1 20.5h1m5 0h1m1 0h1m1 0h2m2 0h1m1 0h1m3 0h2m2 0h1M1 21.5h1m1 0h3m1 0h1m1 0h2m1 0h1m3 0h6m1 0h3M1 22.5h1m1 0h3m1 0h1m1 0h2m2 0h3m1 0h1m1 0h1m1 0h5M1 23.5h1m1 0h3m1 0h1m1 0h2m3 0h3m5 0h2m1 0h1M1 24.5h1m5 0h1m3 0h1m1 0h2m2 0h2m1 0h3m2 0h1M1 25.5h7m1 0h1m3 0h1m1 0h1m4 0h6"/></svg>
              <p className="text-center text-xs text-gray-500 mt-2">stamp.gr</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-blue-50">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-3xl font-bold text-center mb-4 text-gray-700">
            Τι λένε οι πελάτες μας
          </h2>
          <p className="text-center text-gray-600 mb-10">
            Κριτικές από το Google Business Profile
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div
                key={t.name}
                className="bg-white rounded-lg border border-gray-200 p-6"
              >
                <div className="flex items-center gap-1 mb-3 text-yellow-400 text-lg">
                  {Array.from({ length: t.rating }, (_, i) => (
                    <span key={i}>&#9733;</span>
                  ))}
                </div>
                <p className="text-gray-600 mb-4">&ldquo;{t.text}&rdquo;</p>
                <p className="font-semibold text-gray-800 text-sm">{t.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-700">
            Συχνές Ερωτήσεις
          </h2>
          <div className="max-w-3xl mx-auto space-y-3">
            {faqItems.map((item) => (
              <details
                key={item.question}
                className="group bg-white border border-gray-200 rounded-lg"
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
      <section className="bg-blue-600 text-white py-12">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            Έτοιμοι να φτιάξετε τη σφραγίδα σας;
          </h2>
          <p className="text-blue-200 mb-6">
            Από €14 — Δωρεάν σχεδιασμός, αποστολή εντός 24 ωρών
          </p>
          <Link
            href="/sfragides"
            className="inline-block bg-white text-blue-600 font-semibold px-8 py-3 rounded-lg hover:bg-blue-100 transition"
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

      {/* Review structured data for testimonials */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            name: "Stamp.gr",
            url: "https://www.stamp.gr",
            review: testimonials.map((t) => ({
              "@type": "Review",
              author: {
                "@type": "Person",
                name: t.name,
              },
              reviewRating: {
                "@type": "Rating",
                ratingValue: t.rating,
                bestRating: 5,
              },
              reviewBody: t.text,
            })),
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: "4.8",
              reviewCount: "127",
              bestRating: "5",
            },
          }),
        }}
      />
    </>
  );
}
