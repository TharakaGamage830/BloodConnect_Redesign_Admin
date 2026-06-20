import React, { useState, useEffect } from 'react';
import { useNavigate } from "react-router-dom";
import { 
  HeartPulse, 
  Phone, 
  Users, 
  Clock, 
  Shield, 
  CheckCircle, 
  AlertCircle, 
  Droplets, 
  Zap, 
  Activity, 
  Heart, 
  Menu, 
  X 
} from 'lucide-react';
import './BloodDonationLanding.css';

const BloodDonationLanding = () => {
  const [activeSection, setActiveSection] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [stats, setStats] = useState({ lives: 50, donations: 99, members: 20 });
  const navigate = useNavigate();

  // Animated counter for stats
  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prev => ({
        lives: Math.max(45, Math.min(60, prev.lives + (Math.random() > 0.5 ? 1 : -1))),
        donations: Math.max(90, Math.min(110, prev.donations + (Math.random() > 0.5 ? 1 : -1))),
        members: Math.max(15, Math.min(30, prev.members + (Math.random() > 0.5 ? 1 : -1)))
      }));
    }, 2000);
    
    return () => clearInterval(interval);
  }, []);

  const scrollToSection = (sectionId) => {
    setActiveSection(sectionId);
    setMobileMenuOpen(false);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="landing-container">
      {/* Navigation */}
      <nav className="nav">
        <div className="nav-content">
          <div className="nav-inner">
            <div className="nav-brand" onClick={() => scrollToSection('home')}>
              <HeartPulse className="icon-red" size={32} />
              <span className="nav-brand-text">BloodConnect</span>
            </div>
            <div className="nav-links">
              <button onClick={() => scrollToSection('home')} className="nav-link">Home</button>
              <button onClick={() => scrollToSection('about')} className="nav-link">About</button>
              <button onClick={() => scrollToSection('eligibility')} className="nav-link">Eligibility</button>
              <button onClick={() => scrollToSection('process')} className="nav-link">Process</button>
              <button onClick={() => scrollToSection('benefits')} className="nav-link">Benefits</button>
              <button onClick={() => navigate('/login')} className="nav-login-btn">
                Login
              </button>
            </div>
            <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(true)}>
              <Menu size={24} className="icon-red" />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <div className={`mobile-overlay ${mobileMenuOpen ? 'open' : ''}`} onClick={() => setMobileMenuOpen(false)}></div>

      {/* Mobile Menu */}
      <div className={`mobile-menu ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="mobile-menu-header">
          <div className="nav-brand">
            <HeartPulse className="icon-red" size={28} />
            <span className="nav-brand-text">BloodConnect</span>
          </div>
          <button className="mobile-menu-close" onClick={() => setMobileMenuOpen(false)}>
            <X size={24} />
          </button>
        </div>
        <div className="mobile-menu-links">
          <button onClick={() => scrollToSection('home')} className="nav-link">Home</button>
          <button onClick={() => scrollToSection('about')} className="nav-link">About</button>
          <button onClick={() => scrollToSection('eligibility')} className="nav-link">Eligibility</button>
          <button onClick={() => scrollToSection('process')} className="nav-link">Process</button>
          <button onClick={() => scrollToSection('benefits')} className="nav-link">Benefits</button>
          <button onClick={() => { navigate('/login'); setMobileMenuOpen(false); }} className="nav-login-btn">
            Login
          </button>
        </div>
      </div>

      {/* Hero Section */}
      <section id="home" className="hero">
        <div className="hero-bg">
          <div className="hero-overlay"></div>
        </div>
        
        <div className="hero-content">
          <h1 className="hero-title">
            One Donation,<br />
            <span className="hero-title-highlight">Endless Lives Saved.</span>
          </h1>
          <p className="hero-subtitle">
            Your blood donation can make the difference between life and death for someone in need. 
            Together we can create a brighter future, one donation at a time.
          </p>
          
          <div className="hero-cards">
            <div className="hero-card">
              <Heart className="hero-card-icon icon-red" size={48} />
              <h3 className="hero-card-title">Become a Donor</h3>
              <p className="hero-card-text">Join our lifesaving community and make a difference.</p>
              <button onClick={() => navigate('/donorregister')} className="hero-card-btn">
                Register Now
              </button>
            </div>
            
            <div className="hero-card">
              <Phone className="hero-card-icon icon-red" size={48} />
              <h3 className="hero-card-title">Request Blood</h3>
              <p className="hero-card-text">Need blood? Get immediate member on our system.</p>
              <button onClick={() => navigate('/recipientregister')} className="hero-card-btn">
                Register Now
              </button>
            </div>
            
            <div className="hero-card">
              <Users className="hero-card-icon icon-red" size={48} />
              <h3 className="hero-card-title">Find a Donor</h3>
              <p className="hero-card-text">Are you finding a donor? Get in touch with us.</p>
              <button onClick={() => navigate('/login')} className="hero-card-btn">
                Login Here
              </button>
            </div>
          </div>
          
          <div className="hero-stats">
            <div className="hero-stat">
              <div className="hero-stat-content">
                <Heart className="icon-yellow-300" size={32} />
                <span className="hero-stat-number">{Math.round(stats.lives)}+</span>
              </div>
              <p className="hero-stat-label">Life Saving</p>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-content">
                <Droplets className="icon-yellow-300" size={32} />
                <span className="hero-stat-number">{Math.round(stats.donations)}+</span>
              </div>
              <p className="hero-stat-label">Blood Donations</p>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-content">
                <Users className="icon-yellow-300" size={32} />
                <span className="hero-stat-number">{Math.round(stats.members)}+</span>
              </div>
              <p className="hero-stat-label">Active Members</p>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="section section-gray">
        <div className="section-content">
          <div className="section-header">
            <h2 className="section-title">Why Blood Donation Matters</h2>
            <p className="section-subtitle">
              Every day, thousands of people need blood transfusions. Your donation can help patients recovering from surgery, 
              cancer treatments, accidents, and many other medical conditions.
            </p>
          </div>
          
          <div className="grid grid-3">
            <div className="about-card">
              <div className="about-card-icon">
                <Clock className="icon-white" size={32} />
              </div>
              <h3 className="about-card-title">Every 2 Seconds</h3>
              <p className="about-card-text">Someone in the world needs blood. Your donation can be the difference between life and death.</p>
            </div>
            
            <div className="about-card">
              <div className="about-card-icon">
                <Shield className="icon-white" size={32} />
              </div>
              <h3 className="about-card-title">Safe & Secure</h3>
              <p className="about-card-text">All donations are thoroughly tested and screened to ensure the highest safety standards.</p>
            </div>
            
            <div className="about-card">
              <div className="about-card-icon">
                <Heart className="icon-white" size={32} />
              </div>
              <h3 className="about-card-title">Save Lives</h3>
              <p className="about-card-text">One donation can save up to 3 lives by helping patients in critical need of blood.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Eligibility Section */}
      <section id="eligibility" className="section section-white">
        <div className="section-content">
          <div className="section-header">
            <h2 className="section-title">Donor Eligibility Requirements</h2>
            <p className="section-subtitle">
              Before donating blood, please review these requirements to ensure you're eligible to donate.
            </p>
          </div>
          
          <div className="grid grid-1 grid-lg-2" style={{gap: '3rem'}}>
            <div className="eligibility-section">
              <h3 className="eligibility-title">
                <CheckCircle className="icon-green" size={24} />
                Basic Requirements
              </h3>
              <div className="eligibility-list">
                <div className="eligibility-item">
                  <CheckCircle className="icon-green" size={20} />
                  <div>
                    <p className="eligibility-item-title">Age: At least 17 years old (16 with parental consent)</p>
                    <p className="eligibility-item-desc">Some locations may have different age requirements</p>
                  </div>
                </div>
                <div className="eligibility-item">
                  <CheckCircle className="icon-green" size={20} />
                  <div>
                    <p className="eligibility-item-title">Weight: At least 110 pounds minimum</p>
                    <p className="eligibility-item-desc">Weight requirements may vary by donation type</p>
                  </div>
                </div>
                <div className="eligibility-item">
                  <CheckCircle className="icon-green" size={20} />
                  <div>
                    <p className="eligibility-item-title">Health: Must be in good health</p>
                    <p className="eligibility-item-desc">Free from infections and feeling well on donation day</p>
                  </div>
                </div>
                <div className="eligibility-item">
                  <CheckCircle className="icon-green" size={20} />
                  <div>
                    <p className="eligibility-item-title">Hemoglobin Levels</p>
                    <p className="eligibility-item-desc">Women: at least 12.5 g/dL | Men: at least 13.0 g/dL</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="eligibility-section">
              <h3 className="eligibility-title">
                <AlertCircle className="icon-amber" size={24} />
                Important Guidelines
              </h3>
              <div className="eligibility-list">
                <div className="eligibility-item">
                  <AlertCircle className="icon-amber" size={20} />
                  <div>
                    <p className="eligibility-item-title">Donation Frequency</p>
                    <p className="eligibility-item-desc">Every 56 days, up to 6 times per year</p>
                  </div>
                </div>
                <div className="eligibility-item">
                  <AlertCircle className="icon-amber" size={20} />
                  <div>
                    <p className="eligibility-item-title">Recent Travel</p>
                    <p className="eligibility-item-desc">Some travel destinations may affect eligibility temporarily</p>
                  </div>
                </div>
                <div className="eligibility-item">
                  <AlertCircle className="icon-amber" size={20} />
                  <div>
                    <p className="eligibility-item-title">Medications</p>
                    <p className="eligibility-item-desc">Certain medications may temporarily defer donation</p>
                  </div>
                </div>
                <div className="eligibility-item">
                  <AlertCircle className="icon-amber" size={20} />
                  <div>
                    <p className="eligibility-item-title">Medical Conditions</p>
                    <p className="eligibility-item-desc">Some health conditions may affect eligibility</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="eligibility-note">
            <p>
              <strong>Note:</strong> All donors now answer the same eligibility questions regardless of gender or sexual orientation and are assessed based on individual risk factors.
            </p>
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section id="process" className="section section-gray">
        <div className="section-content">
          <div className="section-header">
            <h2 className="section-title">The Donation Process</h2>
            <p className="section-subtitle">
              Donating blood is a simple, safe process that takes about an hour from start to finish.
            </p>
          </div>
          
          <div className="grid grid-1 grid-2 grid-4">
            <div className="process-step">
              <div className="process-step-icon">
                <span className="process-step-number">1</span>
              </div>
              <h3 className="process-step-title">Registration</h3>
              <p className="process-step-text">Sign in and provide basic information including ID and health history.</p>
            </div>
            
            <div className="process-step">
              <div className="process-step-icon">
                <span className="process-step-number">2</span>
              </div>
              <h3 className="process-step-title">Health Screening</h3>
              <p className="process-step-text">Quick health check including temperature, pulse, blood pressure, and hemoglobin test.</p>
            </div>
            
            <div className="process-step">
              <div className="process-step-icon">
                <span className="process-step-number">3</span>
              </div>
              <h3 className="process-step-title">Donation</h3>
              <p className="process-step-text">The actual donation takes 8-10 minutes. Relax while helping save lives!</p>
            </div>
            
            <div className="process-step">
              <div className="process-step-icon">
                <span className="process-step-number">4</span>
              </div>
              <h3 className="process-step-title">Recovery</h3>
              <p className="process-step-text">Enjoy refreshments and rest for 10-15 minutes before leaving.</p>
            </div>
          </div>
          
          <div className="preparation-card">
            <h3 className="preparation-title">How to Prepare</h3>
            <div className="grid grid-1 grid-2">
              <div className="preparation-section">
                <h4 className="preparation-section-title">Before Donation:</h4>
                <div className="preparation-list">
                  <div className="preparation-item">
                    <CheckCircle className="icon-green" size={20} />
                    <span>Drink an extra 16 ounces of water</span>
                  </div>
                  <div className="preparation-item">
                    <CheckCircle className="icon-green" size={20} />
                    <span>Eat a healthy, low-fat meal</span>
                  </div>
                  <div className="preparation-item">
                    <CheckCircle className="icon-green" size={20} />
                    <span>Get a good night's sleep</span>
                  </div>
                  <div className="preparation-item">
                    <CheckCircle className="icon-green" size={20} />
                    <span>Wear a short-sleeved shirt</span>
                  </div>
                </div>
              </div>
              <div className="preparation-section">
                <h4 className="preparation-section-title">After Donation:</h4>
                <div className="preparation-list">
                  <div className="preparation-item">
                    <CheckCircle className="icon-green" size={20} />
                    <span>Keep bandage on for several hours</span>
                  </div>
                  <div className="preparation-item">
                    <CheckCircle className="icon-green" size={20} />
                    <span>Drink extra fluids for 24 hours</span>
                  </div>
                  <div className="preparation-item">
                    <CheckCircle className="icon-green" size={20} />
                    <span>Avoid heavy lifting for 5 hours</span>
                  </div>
                  <div className="preparation-item">
                    <CheckCircle className="icon-green" size={20} />
                    <span>Eat iron-rich foods</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="section section-white">
        <div className="section-content">
          <div className="section-header">
            <h2 className="section-title">Benefits of Blood Donation</h2>
            <p className="section-subtitle">
              Donating blood not only helps others but also provides surprising health benefits for donors.
            </p>
          </div>
          
          <div className="grid grid-1 grid-2 grid-3">
            <div className="benefit-card benefit-card-1">
              <Activity className="benefit-card-icon icon-red" size={48} />
              <h3 className="benefit-card-title">Heart Health</h3>
              <p className="benefit-card-text">
                Regular blood donation is linked to lower blood pressure and reduced risk of heart attacks, 
                helping to reduce cardiovascular risk factors.
              </p>
            </div>
            
            <div className="benefit-card benefit-card-2">
              <Zap className="benefit-card-icon icon-blue" size={48} />
              <h3 className="benefit-card-title">Health Screening</h3>
              <p className="benefit-card-text">
                Receive basic health tests that may help identify unknown health concerns, 
                such as anemia or blood pressure issues.
              </p>
            </div>
            
            <div className="benefit-card benefit-card-3">
              <Heart className="benefit-card-icon icon-green" size={48} />
              <h3 className="benefit-card-title">Reduced Heart Attack Risk</h3>
              <p className="benefit-card-text">
                Studies show donating blood at least once a year could reduce heart attack risk by 88 percent, 
                according to research findings.
              </p>
            </div>
            
            <div className="benefit-card benefit-card-4">
              <Droplets className="benefit-card-icon icon-purple" size={48} />
              <h3 className="benefit-card-title">Iron Balance</h3>
              <p className="benefit-card-text">
                Regular donation can help improve blood flow and reduce arterial blockages, 
                maintaining healthy iron levels in your body.
              </p>
            </div>
            
            <div className="benefit-card benefit-card-5">
              <Users className="benefit-card-icon icon-yellow" size={48} />
              <h3 className="benefit-card-title">Community Impact</h3>
              <p className="benefit-card-text">
                Contribute to building a stronger and more compassionate community 
                while making a meaningful difference in people's lives.
              </p>
            </div>
            
            <div className="benefit-card benefit-card-6">
              <Shield className="benefit-card-icon icon-teal" size={48} />
              <h3 className="benefit-card-title">Personal Satisfaction</h3>
              <p className="benefit-card-text">
                Experience the satisfaction of knowing your donation directly helps save lives and supports those in critical medical need.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="cta-section">
        <div className="cta-content">
          <h2 className="cta-title">Ready to Save Lives?</h2>
          <p className="cta-text">
            Join thousands of heroes who are making a difference. Your donation matters more than you know.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-grid">
            <div>
              <div className="footer-brand">
                <HeartPulse className="icon-red" size={32} />
                <span className="footer-brand-text">BloodConnect</span>
              </div>
              <p className="footer-description">
                Connecting donors with those in need, saving lives one donation at a time.
              </p>
            </div>
            <div>
              <h4 className="footer-section-title">Quick Links</h4>
              <ul className="footer-links">
                <li><a href="#" className="footer-link">Become a Donor</a></li>
                <li><a href="#" className="footer-link">Find Blood</a></li>
                <li><a href="#" className="footer-link">Locations</a></li>
                <li><a href="#" className="footer-link">FAQs</a></li>
              </ul>
            </div>
            <div>
              <h4 className="footer-section-title">Support</h4>
              <ul className="footer-links">
                <li><a href="#" className="footer-link">Contact Us</a></li>
                <li><a href="#" className="footer-link">Help Center</a></li>
                <li><a href="#" className="footer-link">Privacy Policy</a></li>
                <li><a href="#" className="footer-link">Terms of Service</a></li>
              </ul>
            </div>
            <div>
              <h4 className="footer-section-title">Emergency Contact</h4>
              <p className="footer-description" style={{marginBottom: '0.5rem'}}>24/7 Blood Request Hotline</p>
              <p className="footer-emergency-number">1-800-BLOOD-NOW</p>
              <p className="footer-emergency-note">Available for urgent blood requests</p>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2025 BloodConnect. All rights reserved. Saving lives through technology.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default BloodDonationLanding;