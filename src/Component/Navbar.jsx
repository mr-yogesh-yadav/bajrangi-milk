
import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import "./Navbar.css";

import {
  FaWhatsapp,
  FaBars,
  FaXmark,
  FaUser,
} from "react-icons/fa6";

import { GiMilkCarton } from "react-icons/gi";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [navHidden, setNavHidden] = useState(false);

  const lastScrollY = useRef(0);

  useEffect(() => {
    lastScrollY.current = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = Math.max(0, window.scrollY);

      setScrolled(currentScrollY > 24);

      // Page top = Show
      if (currentScrollY <= 24) {
        setNavHidden(false);
      }

      // Scroll DOWN = Hide
      else if (currentScrollY > lastScrollY.current) {
        setNavHidden(true);
        setMenuOpen(false);
      }

      // Scroll UP = Show
      else if (currentScrollY < lastScrollY.current) {
        setNavHidden(false);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const whatsappURL =
    "https://wa.me/919571973691?text=Hello%20Bajrangi%20milk%2C%20I%20want%20to%20know%20about%20daily%20milk%20delivery.";

  return (
    <header
      className={`navbar-wrapper
        ${scrolled ? "is-scrolled" : ""}
        ${navHidden && !menuOpen ? "nav-hidden" : "nav-visible"}
      `}
    >
      <nav className="navbar" aria-label="Main navigation">

        {/* LOGO */}
        <a href="#home" className="nav-logo" onClick={closeMenu}>
          <div className="logo-icon">
            <GiMilkCarton />
          </div>

          <div className="logo-text">
            <h2>Bajrangi</h2>
            <span>PURE MILK FARM</span>
          </div>
        </a>

        {/* NAVIGATION LINKS */}
        <div className={`nav-links ${menuOpen ? "open" : ""}`}>
          <a href="#home" onClick={closeMenu}>
            Home
          </a>

          <a href="#milk" onClick={closeMenu}>
            Our Milk
          </a>

          <a href="#story" onClick={closeMenu}>
            Our Story
          </a>

          <a href="#delivery" onClick={closeMenu}>
            Delivery
          </a>

          <a href="#order" onClick={closeMenu}>
            Order Now
          </a>

          {/* MOBILE CUSTOMER LOGIN */}
          <Link
            to="/customer-login"
            className="mobile-customer-login"
            onClick={closeMenu}
          >
            <FaUser />
            Customer Login
          </Link>

          {/* MOBILE WHATSAPP BUTTON */}
          <a
            href={whatsappURL}
            target="_blank"
            rel="noopener noreferrer"
            className="mobile-nav-order"
            onClick={closeMenu}
          >
            <FaWhatsapp />
            Order on WhatsApp
          </a>
        </div>

        {/* DESKTOP CUSTOMER LOGIN */}
        <Link
          to="/customer-login"
          className="customer-login-btn"
        >
          <FaUser />
          <span>Customer Login</span>
        </Link>

        {/* DESKTOP WHATSAPP BUTTON */}
        <a
          href={whatsappURL}
          target="_blank"
          rel="noopener noreferrer"
          className="nav-order"
          aria-label="Order milk on WhatsApp"
        >
          <FaWhatsapp className="wa-icon" />
          <span>Order Milk</span>
        </a>

        {/* MOBILE MENU TOGGLE */}
        <button
          className={`menu-toggle ${menuOpen ? "active" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          type="button"
        >
          {menuOpen ? <FaXmark /> : <FaBars />}
        </button>

      </nav>
    </header>
  );
}

export default Navbar;
