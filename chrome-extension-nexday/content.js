// Stamp.gr → NexDay Courier Auto-Fill Extension
// Reads order data from clipboard and fills the NexDay voucher form

(function () {
  "use strict";

  // Helper: set a Livewire input value and trigger the proper events
  function setLivewireInput(selector, value) {
    const input = document.querySelector(selector);
    if (!input || value === undefined || value === null) return;

    // Set the value using native setter to bypass React/Livewire
    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value"
    )?.set;
    const nativeTextareaValueSetter = Object.getOwnPropertyDescriptor(
      window.HTMLTextAreaElement.prototype,
      "value"
    )?.set;

    if (input.tagName === "TEXTAREA" && nativeTextareaValueSetter) {
      nativeTextareaValueSetter.call(input, value);
    } else if (nativeInputValueSetter) {
      nativeInputValueSetter.call(input, value);
    } else {
      input.value = value;
    }

    // Dispatch events that Livewire listens to
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }

  // Field mapping: clipboard JSON key → Livewire wire:model selector
  const FIELD_MAP = {
    name: 'input[wire\\:model\\.live="name"]',
    telephone: 'input[wire\\:model\\.live="telephone"]',
    order_id: 'input[wire\\:model\\.live="order_id"]',
    address: 'input[wire\\:model\\.live="address"]',
    city: 'input[wire\\:model\\.live="city"]',
    postal: 'input[wire\\:model\\.live="postal"]',
    cod: "#codInput",
    weight: 'input[wire\\:model\\.live="weight"]',
    comments: 'textarea[wire\\:model\\.live="comments"]',
  };

  // Fill the form with order data
  function fillForm(data) {
    let filled = 0;
    for (const [key, selector] of Object.entries(FIELD_MAP)) {
      if (data[key] !== undefined && data[key] !== null && data[key] !== "") {
        setLivewireInput(selector, String(data[key]));
        filled++;
      }
    }
    return filled;
  }

  // Create the auto-fill button
  function createButton() {
    // Don't add if already exists
    if (document.getElementById("stampgr-autofill-btn")) return;

    const btn = document.createElement("button");
    btn.id = "stampgr-autofill-btn";
    btn.type = "button";
    btn.innerHTML = "&#128230; Stamp.gr Auto-Fill";
    btn.style.cssText = `
      position: fixed;
      bottom: 20px;
      left: 20px;
      z-index: 99999;
      background: linear-gradient(135deg, #2563eb, #1d4ed8);
      color: white;
      border: none;
      padding: 12px 20px;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 4px 15px rgba(37, 99, 235, 0.4);
      transition: all 0.2s;
    `;

    btn.addEventListener("mouseenter", () => {
      btn.style.transform = "scale(1.05)";
      btn.style.boxShadow = "0 6px 20px rgba(37, 99, 235, 0.5)";
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "scale(1)";
      btn.style.boxShadow = "0 4px 15px rgba(37, 99, 235, 0.4)";
    });

    btn.addEventListener("click", async () => {
      try {
        const text = await navigator.clipboard.readText();
        const data = JSON.parse(text);

        // Validate it looks like our data
        if (!data.name && !data.address && !data.order_id) {
          showNotification(
            "Δεν βρέθηκαν στοιχεία στο clipboard. Πατήστε πρώτα 'Αντιγραφή για NexDay' στο admin.",
            "error"
          );
          return;
        }

        const filled = fillForm(data);
        showNotification(
          `Συμπληρώθηκαν ${filled} πεδία για την παραγγελία ${data.order_id || ""}`,
          "success"
        );
      } catch (err) {
        if (err instanceof SyntaxError) {
          showNotification(
            "Τα δεδομένα στο clipboard δεν είναι σε σωστή μορφή. Αντιγράψτε ξανά από το admin.",
            "error"
          );
        } else {
          showNotification(
            "Δεν ήταν δυνατή η ανάγνωση του clipboard. Επιτρέψτε πρόσβαση στο clipboard.",
            "error"
          );
        }
      }
    });

    document.body.appendChild(btn);
  }

  // Show a notification
  function showNotification(message, type) {
    // Remove existing notification
    const existing = document.getElementById("stampgr-notification");
    if (existing) existing.remove();

    const div = document.createElement("div");
    div.id = "stampgr-notification";
    div.textContent = message;
    div.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 99999;
      padding: 14px 20px;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 500;
      max-width: 400px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.15);
      animation: stampgrSlideIn 0.3s ease-out;
      ${
        type === "success"
          ? "background: #dcfce7; color: #166534; border: 1px solid #bbf7d0;"
          : "background: #fef2f2; color: #991b1b; border: 1px solid #fecaca;"
      }
    `;

    // Add animation keyframes if not already added
    if (!document.getElementById("stampgr-styles")) {
      const style = document.createElement("style");
      style.id = "stampgr-styles";
      style.textContent = `
        @keyframes stampgrSlideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `;
      document.head.appendChild(style);
    }

    document.body.appendChild(div);
    setTimeout(() => div.remove(), 4000);
  }

  // Wait for the page to be ready, then add the button
  if (document.readyState === "complete") {
    createButton();
  } else {
    window.addEventListener("load", createButton);
  }

  // Also re-add button after Livewire navigation
  document.addEventListener("livewire:navigated", () => {
    setTimeout(createButton, 500);
  });
})();
