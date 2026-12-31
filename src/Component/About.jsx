import Reveal from "../Component/Reveal";
import "./About.css";
import aboutImg from "../Component/images/cow-milk.webp";

const highlights = [
  {
    number: "01",
    title: "100% Pure & Natural",
    text: "No preservatives, no adulteration — just honest farm-fresh milk.",
  },
  {
    number: "02",
    title: "Morning Fresh Delivery",
    text: "Collected and delivered fresh to Jaipur homes every single day.",
  },
  {
    number: "03",
    title: "Trusted by Families",
    text: "Quality and hygiene you can rely on for your daily needs.",
  },
];

function About() {
  return (
    <section className="about-section" id="story">
      <div className="about-container">
        {/* TOP META ROW */}
        <Reveal>
          <div className="about-topbar">
            <span className="about-tag">
              <span className="about-tag-dot" />
              <span>OUR STORY</span>
            </span>
            <span className="about-index">BAJRANGI FARM · JAIPUR</span>
          </div>
        </Reveal>

        <div className="about-grid">
          {/* LEFT: STORY COPY & CTA */}
          <div className="about-content">
            <Reveal delay={100}>
              <h2 className="about-heading">
                Rooted in Purity,
                <span>Delivered with Care.</span>
              </h2>
            </Reveal>

            <Reveal delay={200}>
              <p className="about-desc">
                At Bajrangi Milk Man, we believe every family deserves milk that is
                fresh, wholesome, and completely honest. Starting from local
                farms in Jaipur, we bring pure cow and buffalo milk straight to
                your doorstep every morning.
              </p>
            </Reveal>

            <Reveal delay={300}>
              <div className="about-actions">
                <a
                  href="https://wa.me/919571973691?text=Hello%20Bajrangi%20Milk%2C%20I%20want%20to%20know%20more%20about%20your%20farm%20and%20delivery."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="about-btn"
                >
                  <span>Talk to Us on WhatsApp</span>
                  <span className="about-arrow" aria-hidden="true">↗</span>
                </a>
              </div>
            </Reveal>
          </div>

          {/* RIGHT: IMAGE + HIGHLIGHTS */}
          <div className="about-showcase">
            <Reveal delay={150}>
              <div className="about-image-box">
                <img
                  src={aboutImg}
                  alt="Bajrangi Milk Man Farm Story"
                  className="about-img"
                  loading="lazy"
                />
                <div className="about-image-overlay" />
                <div className="about-badge">
                  <span>EST. WITH CARE</span>
                  <strong>Pure Jaipur Dairy</strong>
                </div>
              </div>
            </Reveal>

            <Reveal delay={250}>
              <div className="about-highlights">
                {highlights.map((item) => (
                  <div className="about-item" key={item.number}>
                    <span className="about-item-num">{item.number}</span>
                    <div className="about-item-copy">
                      <h4>{item.title}</h4>
                      <p>{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;