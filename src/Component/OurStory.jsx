import "./OurStory.css";
import Reveal from "../Component/Reveal";
import milkFarmImage from "../Component/images/dairy-farm.webp";

function OurStory() {
  return (
    <section className="story-section" id="story">
      <div className="story-container">
        <Reveal>
          <div className="story-top">
            <span className="story-top-tag">
              <span className="story-top-dot" />
              <span>THE BAJRANGI PROMISE</span>
            </span>
            <span className="story-top-code">OUR STORY — 03</span>
          </div>
        </Reveal>

        <div className="story-layout">
          <div className="story-image-wrapper">
            <Reveal>
              <div className="story-image">
                <img
                  src={milkFarmImage}
                  alt="Bajrangi Milk Man farm"
                  loading="lazy"
                />
                <div className="story-image-overlay" />

                <div className="story-image-note">
                  <span>OUR ROOTS</span>
                  <h3>Nature is<br />our inspiration.</h3>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="story-content-wrapper">
            <Reveal delay={200}>
              <div className="story-content">
                <span className="story-label">
                  A LITTLE ABOUT US
                </span>

                <h2>
                  More Than Milk,
                  <span> It&apos;s a Promise.</span>
                </h2>

                <p>
                  At Bajrangi Milk Man, we believe that good milk
                  begins with care. Our goal is to bring fresh
                  cow and buffalo milk straight to your doorstep.
                </p>

                <p>
                  We value freshness, quality and the trust
                  of every family we serve. Every delivery
                  is a commitment to bringing milk goodness
                  closer to your home.
                </p>

                <a href="#delivery" className="story-button">
                  <span>Know Our Delivery</span>
                  <span className="story-btn-arrow" aria-hidden="true">↗</span>
                </a>

                <div className="story-signature">
                  <span>Bajrangi Milk Man</span>
                  <p>Freshness You Can Trust.</p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        <Reveal delay={150}>
          <div className="story-bottom">
            <h3>GOODNESS GROWN WITH CARE.</h3>
            <span>ROOTED IN TRUST ✳</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default OurStory;