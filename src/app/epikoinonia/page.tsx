import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Επικοινωνία",
  description:
    "Επικοινωνήστε μαζί μας για προσκλητήρια, επιγραφές και οτιδήποτε χρειάζεστε. Αθήνα, Ελληνορώσων.",
  openGraph: {
    title: "Επικοινωνία | Envelove.gr",
    description:
      "Επικοινωνήστε μαζί μας για προσκλητήρια, επιγραφές και οτιδήποτε χρειάζεστε.",
    url: "https://www.envelove.gr/epikoinonia",
    images: [
      {
        url: "https://www.envelove.gr/images/logo.png",
        width: 800,
        height: 600,
        alt: "Envelove.gr — Επικοινωνία",
      },
    ],
  },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="text-3xl md:text-4xl font-bold mb-4 text-gray-700">Επικοινωνία</h1>
      <p className="text-gray-500 text-lg mb-10 max-w-2xl">
        Είμαστε στη διάθεσή σας για οποιαδήποτε απορία σχετικά με προσκλητήρια,
        επιγραφές ή παραγγελίες.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Contact info */}
        <div>
          <div className="space-y-6">
            <div>
              <h2 className="font-semibold text-lg mb-2 text-gray-700">Τηλέφωνο</h2>
              <a
                href="tel:2106728760"
                className="text-blue-600 text-lg hover:underline"
              >
                210 67 28 760
              </a>
              <br />
              <a
                href="tel:6932545983"
                className="text-blue-600 hover:underline"
              >
                693 254 5983
              </a>
            </div>

            <div>
              <h2 className="font-semibold text-lg mb-2 text-gray-700">Email</h2>
              <a
                href="mailto:info@envelove.gr"
                className="text-blue-600 hover:underline"
              >
                info@envelove.gr
              </a>
            </div>

            <div>
              <h2 className="font-semibold text-lg mb-2 text-gray-700">Διεύθυνση</h2>
              <p className="text-gray-600">
                Καπετάν Χρονά 17
                <br />
                Αθήνα (Ελληνορώσων), 11525
              </p>
            </div>

            <div>
              <h2 className="font-semibold text-lg mb-2 text-gray-700">Ωράριο</h2>
              <div className="text-gray-600 space-y-1">
                <div className="flex justify-between max-w-xs">
                  <span>Δευτέρα</span>
                  <span>08:00 - 15:00</span>
                </div>
                <div className="flex justify-between max-w-xs">
                  <span>Τρίτη</span>
                  <span>08:00 - 15:00</span>
                </div>
                <div className="flex justify-between max-w-xs">
                  <span>Τετάρτη</span>
                  <span>09:00 - 17:00</span>
                </div>
                <div className="flex justify-between max-w-xs">
                  <span>Πέμπτη</span>
                  <span>08:00 - 15:00</span>
                </div>
                <div className="flex justify-between max-w-xs">
                  <span>Παρασκευή</span>
                  <span>08:00 - 15:00</span>
                </div>
                <div className="flex justify-between max-w-xs text-gray-400">
                  <span>Σάββατο - Κυριακή</span>
                  <span>Κλειστά</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contact form */}
        <div>
          <ContactForm />
        </div>
      </div>

      {/* Google Maps embed */}
      <div className="mt-12 rounded-xl overflow-hidden border border-gray-200">
        <iframe
          src="https://www.google.com/maps?q=Καπετάν+Χρονά+17,+Αθήνα+11525&output=embed"
          width="100%"
          height="400"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title="Envelove.gr - Χάρτης"
        />
      </div>
    </div>
  );
}
