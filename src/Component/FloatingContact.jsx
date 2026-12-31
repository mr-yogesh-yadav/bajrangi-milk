import { FaWhatsapp, FaPhone } from "react-icons/fa6";
import "./FloatingContact.css";

function FloatingContact() {
  return (
    <div className="floating-contact" aria-label="Quick contact actions">
      {/* TOP: CALL BUTTON */}
      <a
        href="tel:+919571973691"
        className="floating-btn floating-call"
        aria-label="Call Bajrangi Milk Man"
      >
        <span className="floating-icon">
          <FaPhone />
        </span>
        <span className="floating-label">Call Now</span>
      </a>

      {/* BOTTOM: WHATSAPP BUTTON */}
      <a
        href="https://wa.me/919571973691?text=Hello%20Bajrangi%20milk%2C%20I%20want%20to%20know%20about%20daily%20milk%20delivery."
        target="_blank"
        rel="noopener noreferrer"
        className="floating-btn floating-whatsapp"
        aria-label="Order on WhatsApp"
      >
        <span className="floating-icon">
          <FaWhatsapp />
        </span>
        <span className="floating-label">WhatsApp</span>
      </a>
    </div>
  );
}

export default FloatingContact;