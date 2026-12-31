import "./Hero.css";
import Reveal from "../Component/Reveal";
import CountUp from "./CountUp";
import heroImg from "./images/milk-hero.webp";

function Hero() {
  return (
    <section className="hero-section" id="home">
      <div className="hero">
        {/* LEFT CONTENT */}
        <div className="hero-content">
          <Reveal>
            <div className="hero-tag">
              <span className="hero-tag-dot" />
              <span>FRESH FROM OUR FARM</span>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <h1 className="hero-heading">
  Fresh & Pure Milk,
  <span>Delivered in Jaipur.</span>
</h1>
          </Reveal>

          <Reveal delay={200}>
            <p className="hero-text">
              Enjoy fresh cow milk and buffalo milk with Bajrangi Milk Man, your
              trusted choice for fresh milk delivery in Jaipur. Get quality milk
              delivered to your doorstep every day with convenient home
              delivery. Choose Bajrangi Milk Man for fresh and reliable daily milk
              delivery in Jaipur, Rajasthan.
            </p>
          </Reveal>

          <Reveal delay={300}>
            <div className="hero-buttons">
              <a href="#milk" className="hero-btn">
                Explore Our Milk <span className="btn-arrow">↗</span>
              </a>

              <a href="#story" className="hero-link">
                Discover Our Story <span className="link-arrow">→</span>
              </a>
            </div>
          </Reveal>

          <Reveal delay={400}>
            <div className="hero-bottom">
              <div className="hero-stat">
                <h3>
                  <CountUp end={100} suffix="%" />
                </h3>
                <span>Fresh Milk</span>
              </div>

              <div className="hero-stat">
                <h3>Daily</h3>
                <span>Home Delivery</span>
              </div>

              <div className="hero-stat">
                <h3>Local</h3>
                <span>Jaipur Milk</span>
              </div>

              <div className="hero-stat">
                <h3>
                  <CountUp end={300} suffix="+" />
                </h3>
                <span>Happy Customers</span>
              </div>

              <div className="hero-stat">
                <h3>
                  <CountUp end={100} suffix="%" />
                </h3>
                <span>Trusted</span>
              </div>
            </div>
          </Reveal>
        </div>

        {/* RIGHT IMAGE WITH <img> TAG */}
        <Reveal delay={200}>
          <div className="hero-media">
            <div className="hero-image-box">
              <img
                src={heroImg}
                alt="Fresh Bajrangi Milk Man Bottle"
                className="hero-img"
              />

              <div className="hero-image-overlay" />

              <div className="hero-image-label">
                <span>PURE &amp; NATURAL</span>
                <h3>
                  From Farm
                  <br />
                  To Family.
                </h3>
              </div>

              <div className="hero-image-bottom">
                <span>Bajrangi Milk Man</span>
                <span>EST. WITH CARE ✳</span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default Hero;
