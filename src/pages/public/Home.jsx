
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Clock,
  CalendarCheck,
  Users,
  ArrowRight,
  HeartPulse,
  Menu,
  ShieldCheck,
  Smartphone
} from "lucide-react";

import smilingDoctor from "../../assets/Smiling Doctor with Stethoscope.png";
import "./Home.css";

function Home() {
  const heroRef = useRef(null);
  const howSectionRef = useRef(null);
  const featuresSectionRef = useRef(null);
  const aboutSectionRef = useRef(null);
  const footerRef = useRef(null);

  const handleAnimatedSectionClick = (event) => {
    const link = event.target.closest?.('a[href="#home"], a[href="#how-it-works"], a[href="#features"], a[href="#about"]');
    if (!link) return;

    const section = document.getElementById(link.hash.slice(1));
    const selector = {
      "#home": null,
      "#features": ".feature-card",
      "#how-it-works": ".step-card",
      "#about": null
    }[link.hash];
    const animatedItems = selector
      ? section?.querySelectorAll(selector)
      : link.hash === "#about"
        ? [section, footerRef.current].filter(Boolean)
        : [section].filter(Boolean);
    if (!animatedItems?.length && !animatedItems?.classList) return;

    const items = selector ? [...animatedItems] : animatedItems;
    items.forEach((item) => item.classList.remove("is-visible"));
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        items.forEach((item) => item.classList.add("is-visible"));
      });
    });
  };

  useEffect(() => {
    const section = heroRef.current;
    if (!section) return undefined;

    if (!("IntersectionObserver" in window)) {
      section.classList.add("is-visible");
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => {
      section.classList.toggle("is-visible", entry.isIntersecting);
    }, { threshold: 0.15 });

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = howSectionRef.current;
    const cards = section?.querySelectorAll(".step-card");

    if (!section || !cards?.length) return undefined;

    if (!("IntersectionObserver" in window)) {
      cards.forEach((card) => card.classList.add("is-visible"));
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => {
      cards.forEach((card) => {
        card.classList.toggle("is-visible", entry.isIntersecting);
      });
    }, { threshold: 0.2 });

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const sections = [aboutSectionRef.current, footerRef.current].filter(Boolean);

    if (!sections.length || !("IntersectionObserver" in window)) {
      sections.forEach((section) => section.classList.add("is-visible"));
      return undefined;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-visible", entry.isIntersecting);
      });
    }, { threshold: 0.15 });

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = featuresSectionRef.current;
    const cards = section?.querySelectorAll(".feature-card");

    if (!section || !cards?.length) return undefined;

    if (!("IntersectionObserver" in window)) {
      cards.forEach((card) => card.classList.add("is-visible"));
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => {
      cards.forEach((card) => {
        card.classList.toggle("is-visible", entry.isIntersecting);
      });
    }, { threshold: 0.15 });

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const sections = [
      heroRef.current,
      howSectionRef.current,
      featuresSectionRef.current,
      aboutSectionRef.current
    ].filter(Boolean);

    if (!sections.length) return undefined;

    let animationFrameId = 0;
    const syncActiveSection = () => {
      animationFrameId = 0;
      const activationLine = window.innerHeight * 0.3;
      const activeSection = sections.reduce((active, section) =>
        section.getBoundingClientRect().top <= activationLine ? section : active
      , sections[0]);
      const hash = `#${activeSection.id}`;

      if (window.location.hash !== hash) {
        window.history.replaceState(
          window.history.state,
          "",
          `${window.location.pathname}${window.location.search}${hash}`
        );
      }
    };

    const scheduleSync = () => {
      if (!animationFrameId) {
        animationFrameId = window.requestAnimationFrame(syncActiveSection);
      }
    };

    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync);

    const requestedSection = sections.find(
      (section) => section.id === window.location.hash.slice(1)
    );

    if (requestedSection) {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          requestedSection.scrollIntoView({ block: "start" });
          scheduleSync();
        });
      });
    } else {
      scheduleSync();
    }

    return () => {
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
      if (animationFrameId) window.cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="home" onClick={handleAnimatedSectionClick}>

      {/* NAVBAR */}
      <nav className="navbar">
        <Link to="/" className="logo">
          <div className="logo-icon">
            <HeartPulse size={25} />
          </div>
          <span>Queue<span className="logo-highlight">Less</span></span>
        </Link>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </div>

        <div className="nav-actions">
          <Link to="/login" className="login-btn">
            Login
          </Link>
          <Link to="/register" className="nav-book-btn">
            Get Started <ArrowRight size={16} />
          </Link>
        </div>

        <button className="mobile-menu" aria-label="Menu">
          <Menu size={25} />
        </button>
      </nav>


      {/* HERO SECTION */}
      <section className="hero" id="home" ref={heroRef}>

        <div className="hero-content">

          <div className="hero-badge">
            <span className="badge-dot"></span>
            Smart Healthcare Queue Management
          </div>

          <h1>
            Your Health Matters.
            <span> Your Time Matters Too.</span>
          </h1>

          <p>
            Skip the long waiting lines. Book your clinic appointment
            online, receive your digital token, and track your queue
            status from anywhere.
          </p>

          <div className="hero-buttons">
            <Link to="/register" className="primary-btn">
              Book an Appointment
              <ArrowRight size={18} />
            </Link>

            <a href="#how-it-works" className="secondary-btn">
              Learn More
            </a>
          </div>

          <div className="hero-trust">
            <div className="trust-icon">
              <ShieldCheck size={20} />
            </div>
            <span>Simple, convenient and hassle-free clinic visits.</span>
          </div>

        </div>


        {/* HERO DOCTOR IMAGE */}
        <div className="hero-visual">
          <img
            className="hero-doctor-image"
            src={smilingDoctor}
            alt="Smiling doctor wearing a white coat and stethoscope"
          />
        </div>
      </section>


      {/* STATS SECTION */}
      <section className="stats-section">
        <div className="stat-item">
          <CalendarCheck size={25} />
          <div>
            <h3>Easy Booking</h3>
            <p>Book appointments online</p>
          </div>
        </div>

        <div className="stat-item">
          <Clock size={25} />
          <div>
            <h3>Less Waiting</h3>
            <p>Track your queue status</p>
          </div>
        </div>

        <div className="stat-item">
          <Smartphone size={25} />
          <div>
            <h3>Anytime Access</h3>
            <p>Check your token anywhere</p>
          </div>
        </div>

        <div className="stat-item">
          <ShieldCheck size={25} />
          <div>
            <h3>Easy to Use</h3>
            <p>Simple and secure platform</p>
          </div>
        </div>
      </section>


      {/* HOW IT WORKS */}
      <section className="how-section" id="how-it-works" ref={howSectionRef}>

        <div className="section-heading">
          <span>HOW IT WORKS</span>
          <h2>Three Simple Steps to Save Your Time</h2>
          <p>
            Getting your clinic appointment has never been easier.
            Follow these simple steps.
          </p>
        </div>

        <div className="steps-container">

          <div className="step-card">
            <div className="step-number">01</div>
            <div className="step-icon">
              <CalendarCheck size={30} />
            </div>
            <h3>Book Your Appointment</h3>
            <p>
              Register and choose your preferred appointment date
              and available time slot.
            </p>
          </div>

          <div className="step-card">
            <div className="step-number">02</div>
            <div className="step-icon">
              <Users size={30} />
            </div>
            <h3>Get Your Digital Token</h3>
            <p>
              Receive a unique queue token after successfully
              booking your appointment.
            </p>
          </div>

          <div className="step-card">
            <div className="step-number">03</div>
            <div className="step-icon">
              <Clock size={30} />
            </div>
            <h3>Track Your Queue</h3>
            <p>
              Check your queue position and estimated waiting
              time before visiting the clinic.
            </p>
          </div>

        </div>
      </section>


      {/* FEATURES */}
      <section className="features-section" id="features" ref={featuresSectionRef}>

        <div className="section-heading">
          <span>OUR FEATURES</span>
          <h2>Designed for a Better Clinic Experience</h2>
          <p>
            Everything you need for a smoother and more
            convenient appointment experience.
          </p>
        </div>

        <div className="features-grid">

          <div className="feature-card">
            <div className="feature-icon">
              <CalendarCheck size={26} />
            </div>
            <h3>Online Appointment Booking</h3>
            <p>
              Book your appointments without standing in
              long registration queues.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <Users size={26} />
            </div>
            <h3>Digital Queue Tokens</h3>
            <p>
              Get a unique token and know your position
              in the waiting queue.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <Clock size={26} />
            </div>
            <h3>Queue Tracking</h3>
            <p>
              Monitor currently serving tokens and
              patients ahead of you.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <ShieldCheck size={26} />
            </div>
            <h3>Secure Access</h3>
            <p>
              Secure login and separate access for
              patients and administrators.
            </p>
          </div>

        </div>
      </section>


      {/* ABOUT / CTA */}
      <section className="cta-section" id="about" ref={aboutSectionRef}>
        <div>
          <span>BETTER CARE STARTS HERE</span>
          <h2>Spend Less Time Waiting. More Time Living.</h2>
          <p>
            Make your next clinic visit easier with QueueLess.
            Book your appointment and track your queue today.
          </p>
        </div>

        <Link to="/register" className="cta-btn">
          Get Started <ArrowRight size={18} />
        </Link>
      </section>


      {/* FOOTER */}
      <footer className="footer" ref={footerRef}>

        <Link to="/" className="logo footer-logo">
          <div className="logo-icon">
            <HeartPulse size={23} />
          </div>
          <span>Queue<span className="logo-highlight">Less</span></span>
        </Link>

        <p>
          Making clinic visits simpler, smarter and more convenient.
        </p>

        <div className="footer-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>

        <div className="footer-bottom">
          © {new Date().getFullYear()} QueueLess. All rights reserved.
        </div>

      </footer>

    </div>
  );
}

export default Home;
