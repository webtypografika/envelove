import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Πολιτική Απορρήτου",
  description:
    "Πολιτική απορρήτου και προστασίας προσωπικών δεδομένων του envelove.gr.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl md:text-4xl font-bold mb-8 text-gray-700">
        Πολιτική Απορρήτου
      </h1>

      <div className="prose prose-gray max-w-none space-y-8 text-gray-600">
        <p className="text-lg">
          Τελευταία ενημέρωση: Μάρτιος 2026
        </p>

        <section>
          <h2 className="text-xl font-semibold text-gray-700 mb-3">
            1. Υπεύθυνος Επεξεργασίας
          </h2>
          <p>
            Υπεύθυνος επεξεργασίας των προσωπικών σας δεδομένων είναι η
            επιχείρηση <strong>envelove.gr</strong>, με έδρα Καπετάν Χρονά 17, Νέο
            Ψυχικό 11525, Αθήνα. Για οποιοδήποτε ζήτημα σχετικά με τα
            προσωπικά σας δεδομένα, μπορείτε να επικοινωνήσετε μαζί μας στο{" "}
            <a href="mailto:info@envelove.gr" className="text-blue-600 hover:underline">
              info@envelove.gr
            </a>{" "}
            ή στο 210 67 28 760.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-700 mb-3">
            2. Ποια Δεδομένα Συλλέγουμε
          </h2>
          <p>Κατά την επίσκεψή σας στο envelove.gr, ενδέχεται να συλλέξουμε:</p>
          <ul className="list-disc pl-6 space-y-1 mt-2">
            <li>
              <strong>Στοιχεία παραγγελίας:</strong> ονοματεπώνυμο, email,
              τηλέφωνο, διεύθυνση αποστολής, ΑΦΜ, ΔΟΥ (προαιρετικά).
            </li>
            <li>
              <strong>Στοιχεία επικοινωνίας:</strong> ονοματεπώνυμο, email,
              τηλέφωνο και μήνυμα μέσω της φόρμας επικοινωνίας.
            </li>
            <li>
              <strong>Τεχνικά δεδομένα:</strong> διεύθυνση IP, τύπος
              προγράμματος περιήγησης, σελίδες που επισκεφθήκατε.
            </li>
            <li>
              <strong>Σχέδια προσκλητηρίων:</strong> τα σχέδια που δημιουργείτε
              μέσω του online editor αποθηκεύονται για την εκτέλεση της
              παραγγελίας σας.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-700 mb-3">
            3. Σκοπός Επεξεργασίας
          </h2>
          <p>Τα δεδομένα σας χρησιμοποιούνται αποκλειστικά για:</p>
          <ul className="list-disc pl-6 space-y-1 mt-2">
            <li>Την εκτέλεση και αποστολή των παραγγελιών σας.</li>
            <li>Την επικοινωνία σχετικά με τις παραγγελίες σας.</li>
            <li>Την έκδοση παραστατικών (αποδείξεων, τιμολογίων).</li>
            <li>Τη βελτίωση της εμπειρίας χρήσης του ιστοτόπου.</li>
            <li>Τη συμμόρφωση με νομικές υποχρεώσεις.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-700 mb-3">
            4. Νομική Βάση Επεξεργασίας
          </h2>
          <p>
            Η επεξεργασία των δεδομένων σας βασίζεται στην εκτέλεση σύμβασης
            (παραγγελία), στη συγκατάθεσή σας (φόρμα επικοινωνίας), και στην
            εκπλήρωση νομικών υποχρεώσεων (φορολογική νομοθεσία), σύμφωνα με
            τον Γενικό Κανονισμό Προστασίας Δεδομένων (GDPR).
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-700 mb-3">
            5. Αποδέκτες Δεδομένων
          </h2>
          <p>
            Τα δεδομένα σας ενδέχεται να κοινοποιηθούν σε τρίτα μέρη μόνο στο
            βαθμό που είναι απαραίτητο για:
          </p>
          <ul className="list-disc pl-6 space-y-1 mt-2">
            <li>Εταιρείες ταχυμεταφοράς (ACS, ΕΛΤΑ) για την αποστολή παραγγελιών.</li>
            <li>Πάροχους πληρωμών (Viva Wallet, PayPal) για τη διεκπεραίωση πληρωμών.</li>
            <li>Λογιστικά γραφεία για την έκδοση παραστατικών.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-700 mb-3">
            6. Χρόνος Διατήρησης
          </h2>
          <p>
            Τα δεδομένα παραγγελιών διατηρούνται για 5 έτη σύμφωνα με τη
            φορολογική νομοθεσία. Τα δεδομένα επικοινωνίας διαγράφονται μετά
            την ολοκλήρωση του αιτήματος, εκτός αν απαιτείται η διατήρησή τους.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-700 mb-3">
            7. Τα Δικαιώματά Σας
          </h2>
          <p>Σύμφωνα με τον GDPR, έχετε δικαίωμα:</p>
          <ul className="list-disc pl-6 space-y-1 mt-2">
            <li>Πρόσβασης στα δεδομένα σας.</li>
            <li>Διόρθωσης ανακριβών δεδομένων.</li>
            <li>Διαγραφής δεδομένων (&quot;δικαίωμα στη λήθη&quot;).</li>
            <li>Περιορισμού της επεξεργασίας.</li>
            <li>Φορητότητας δεδομένων.</li>
            <li>Εναντίωσης στην επεξεργασία.</li>
          </ul>
          <p className="mt-2">
            Για την άσκηση των δικαιωμάτων σας, επικοινωνήστε μαζί μας στο{" "}
            <a href="mailto:info@envelove.gr" className="text-blue-600 hover:underline">
              info@envelove.gr
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-700 mb-3">
            8. Cookies
          </h2>
          <p>
            Το envelove.gr χρησιμοποιεί cookies για τη σωστή λειτουργία του
            ιστοτόπου (π.χ. καλάθι αγορών, session). Δεν χρησιμοποιούμε
            cookies παρακολούθησης τρίτων χωρίς τη συγκατάθεσή σας.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-700 mb-3">
            9. Ασφάλεια Δεδομένων
          </h2>
          <p>
            Λαμβάνουμε κατάλληλα τεχνικά και οργανωτικά μέτρα για την
            προστασία των δεδομένων σας από μη εξουσιοδοτημένη πρόσβαση,
            αλλοίωση ή απώλεια.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-gray-700 mb-3">
            10. Αρχή Προστασίας Δεδομένων
          </h2>
          <p>
            Εάν θεωρείτε ότι παραβιάζονται τα δικαιώματά σας, μπορείτε να
            υποβάλετε καταγγελία στην Αρχή Προστασίας Δεδομένων Προσωπικού
            Χαρακτήρα (
            <a
              href="https://www.dpa.gr"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              www.dpa.gr
            </a>
            ).
          </p>
        </section>
      </div>
    </div>
  );
}
