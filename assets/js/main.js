/**
* Project: American Dream International School Website
* Based on Mentor Bootstrap template customized for school branding
* Updated: Jul 2026
* License: https://bootstrapmade.com/license/
*/

(function() {
  "use strict";

  /**
   * EmailJS Configuration
   * Sign up at: https://www.emailjs.com/
   * Get your Public Key from EmailJS dashboard
   * Create an Email Service and Template (or use default)
   */
  const EMAILJS_PUBLIC_KEY = '5JNDbne56QUO-1SZ3'; // Replace with your EmailJS public key
  const EMAILJS_SERVICE_ID = 'service_8od1apx'; // Replace with your service ID
  const EMAILJS_TEMPLATE_ID = 'template_twvgvwq'; // For contact form
  const EMAILJS_NEWSLETTER_TEMPLATE_ID = 'template_1xc21rk'; // For newsletter
  const CONTACT_EMAIL = 'amdecmontesso@gmail.com'; // Your email address

  /**
   * Initialize EmailJS
   */
  function initEmailJS() {
    if (typeof emailjs !== 'undefined') {
      try {
        emailjs.init(EMAILJS_PUBLIC_KEY);
      } catch (e) {
        console.warn('EmailJS init failed:', e);
      }
    }
  }

  /**
   * Apply .scrolled class to the body as the page is scrolled down
   */
  function toggleScrolled() {
    const selectBody = document.querySelector('body');
    const selectHeader = document.querySelector('#header');
    if (!selectHeader.classList.contains('scroll-up-sticky') && !selectHeader.classList.contains('sticky-top') && !selectHeader.classList.contains('fixed-top')) return;
    window.scrollY > 100 ? selectBody.classList.add('scrolled') : selectBody.classList.remove('scrolled');
  }

  document.addEventListener('scroll', toggleScrolled);
  window.addEventListener('load', toggleScrolled);

  /**
   * Mobile nav toggle
   */
  const mobileNavToggleBtn = document.querySelector('.mobile-nav-toggle');

  function mobileNavToogle() {
    document.querySelector('body').classList.toggle('mobile-nav-active');
    mobileNavToggleBtn.classList.toggle('bi-list');
    mobileNavToggleBtn.classList.toggle('bi-x');
  }
  if (mobileNavToggleBtn) {
    mobileNavToggleBtn.addEventListener('click', mobileNavToogle);
  }

  /**
   * Hide mobile nav on same-page/hash links
   */
  document.querySelectorAll('#navmenu a').forEach(navmenu => {
    navmenu.addEventListener('click', () => {
      if (document.querySelector('.mobile-nav-active')) {
        mobileNavToogle();
      }
    });

  });

  /**
   * Toggle mobile nav dropdowns
   */
  document.querySelectorAll('.navmenu .toggle-dropdown').forEach(navmenu => {
    navmenu.addEventListener('click', function(e) {
      e.preventDefault();
      this.parentNode.classList.toggle('active');
      this.parentNode.nextElementSibling.classList.toggle('dropdown-active');
      e.stopImmediatePropagation();
    });
  });

  /**
   * Preloader
   */
  const preloader = document.querySelector('#preloader');
  if (preloader) {
    // Do not hold the entire page behind the loader while large images finish downloading.
    document.addEventListener('DOMContentLoaded', () => {
      preloader.remove();
    }, { once: true });
  }

  /**
   * Scroll top button
   */
  let scrollTop = document.querySelector('.scroll-top');
  function toggleScrollTop() {
    if (!scrollTop) return;
    window.scrollY > 100 ? scrollTop.classList.add('active') : scrollTop.classList.remove('active');
  }

  if (scrollTop) {
    scrollTop.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });

    window.addEventListener('load', toggleScrollTop);
    document.addEventListener('scroll', toggleScrollTop);
  }

  /**
   * Animation on scroll function and init
   */
  function aosInit() {
    AOS.init({
      duration: 600,
      easing: 'ease-in-out',
      once: true,
      mirror: false
    });
  }
  window.addEventListener('load', aosInit);

  /**
   * Initiate glightbox
   */
  const glightbox = GLightbox({
    selector: '.glightbox'
  });

  /**
   * Initiate Pure Counter
   */
  new PureCounter();

  /**
   * Init swiper sliders
   */
  function initSwiper() {
    document.querySelectorAll(".init-swiper").forEach(function(swiperElement) {
      let configText = swiperElement.querySelector(".swiper-config").textContent || swiperElement.querySelector(".swiper-config").innerHTML;
      let config = {};
      try { config = JSON.parse(configText.trim()); } catch (err) { console.warn('Invalid swiper config', err); }

      if (swiperElement.classList.contains("swiper-tab")) {
        initSwiperWithCustomPagination(swiperElement, config);
      } else {
        new Swiper(swiperElement, config);
      }
    });
  }

  window.addEventListener("load", initSwiper);

  /**
   * Handle Contact Form Submissions (php-email-form)
   */
  function handleContactFormSubmit(e) {
    e.preventDefault();
    const form = e.target;

    if (typeof emailjs === 'undefined') {
      console.warn('EmailJS not available. Contact form will use fallback.');
      fallbackFormSubmit(form);
      return;
    }

    const loadingDiv = form.querySelector('.loading');
    const errorDiv = form.querySelector('.error-message');
    const sentDiv = form.querySelector('.sent-message');
    const submitBtn = form.querySelector('button[type="submit"]');

    if (loadingDiv) loadingDiv.style.display = 'block';
    if (sentDiv) sentDiv.style.display = 'none';
    if (errorDiv) errorDiv.style.display = 'none';
    if (submitBtn) submitBtn.disabled = true;

    const templateParams = {
      from_name: form.querySelector('input[name="name"]').value,
      from_email: form.querySelector('input[name="email"]').value,
      subject: form.querySelector('input[name="subject"]').value,
      message: form.querySelector('textarea[name="message"]').value,
      to_email: CONTACT_EMAIL,
      reply_to: form.querySelector('input[name="email"]').value
    };

    emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams)
      .then((response) => {
        if (loadingDiv) loadingDiv.style.display = 'none';
        if (sentDiv) {
          sentDiv.style.display = 'block';
          sentDiv.textContent = 'Your message has been sent. Thank you!';
        }
        form.reset();
        if (submitBtn) submitBtn.disabled = false;
      })
      .catch((error) => {
        if (loadingDiv) loadingDiv.style.display = 'none';
        if (errorDiv) {
          errorDiv.style.display = 'block';
          const errMsg = (error && (error.text || error.message)) ? (error.text || error.message) : JSON.stringify(error);
          const subjectVal = (form.querySelector('input[name="subject"]') && form.querySelector('input[name="subject"]').value) || 'Contact from website';
          const bodyVal = (form.querySelector('textarea[name="message"]') && form.querySelector('textarea[name="message"]').value) || '';
          const mailto = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(subjectVal) + '&body=' + encodeURIComponent(bodyVal);
          // build safe DOM rather than injecting HTML
          errorDiv.textContent = 'Failed to send message. Please try again or contact us directly.';
          const br = document.createElement('br');
          const small = document.createElement('small');
          small.textContent = ' Error: ' + errMsg;
          const a = document.createElement('a');
          a.href = mailto;
          a.textContent = 'contact us directly';
          errorDiv.appendChild(br);
          errorDiv.appendChild(a);
          errorDiv.appendChild(br.cloneNode());
          errorDiv.appendChild(small);
        }
        console.error('EmailJS Error:', error);
        if (submitBtn) submitBtn.disabled = false;
      });
  }

  /**
   * Handle Newsletter Form Submissions
   */
  function handleNewsletterFormSubmit(e) {
    e.preventDefault();
    const form = e.target;

    if (typeof emailjs === 'undefined') {
      console.warn('EmailJS not available. Newsletter form will use fallback.');
      fallbackFormSubmit(form);
      return;
    }

    const loadingDiv = form.querySelector('.loading');
    const errorDiv = form.querySelector('.error-message');
    const sentDiv = form.querySelector('.sent-message');
    const submitBtn = form.querySelector('button[type="submit"]');

    if (loadingDiv) loadingDiv.style.display = 'block';
    if (sentDiv) sentDiv.style.display = 'none';
    if (errorDiv) errorDiv.style.display = 'none';
    if (submitBtn) submitBtn.disabled = true;

    const templateParams = {
      subscriber_email: form.querySelector('input[name="email"]').value,
      to_email: CONTACT_EMAIL,
      reply_to: form.querySelector('input[name="email"]').value
    };

    emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_NEWSLETTER_TEMPLATE_ID, templateParams)
      .then((response) => {
        if (loadingDiv) loadingDiv.style.display = 'none';
        if (sentDiv) {
          sentDiv.style.display = 'block';
          sentDiv.textContent = 'Your subscription request has been sent. Thank you!';
        }
        form.reset();
        if (submitBtn) submitBtn.disabled = false;
      })
      .catch((error) => {
        if (loadingDiv) loadingDiv.style.display = 'none';
        if (errorDiv) {
          errorDiv.style.display = 'block';
          const errMsg = (error && (error.text || error.message)) ? (error.text || error.message) : JSON.stringify(error);
          const subscriber = (form.querySelector('input[name="email"]') && form.querySelector('input[name="email"]').value) || '';
          const mailto = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent('Newsletter subscription') + '&body=' + encodeURIComponent('Please subscribe: ' + subscriber);
          errorDiv.textContent = 'Subscription failed. Please try again or contact us directly.';
          const br2 = document.createElement('br');
          const small2 = document.createElement('small');
          small2.textContent = ' Error: ' + errMsg;
          const a2 = document.createElement('a');
          a2.href = mailto;
          a2.textContent = 'contact us directly';
          errorDiv.appendChild(br2);
          errorDiv.appendChild(a2);
          errorDiv.appendChild(br2.cloneNode());
          errorDiv.appendChild(small2);
        }
        console.error('EmailJS Error:', error);
        if (submitBtn) submitBtn.disabled = false;
      });
  }

  /**
   * Fallback for when EmailJS is not configured
   */
  function fallbackFormSubmit(form) {
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = false;
    console.log('Form validation passed. Configure EmailJS for email sending.');
  }

  /**
   * Register form submit handlers on page load
   */
  window.addEventListener('load', () => {
    initEmailJS();
    
    // Attach contact form handler
    const contactForms = document.querySelectorAll('form.php-email-form[action*="contact.php"]');
    contactForms.forEach(form => {
      form.addEventListener('submit', handleContactFormSubmit);
    });

    // Attach newsletter form handler
    const newsletterForms = document.querySelectorAll('form.php-email-form[action*="newsletter.php"]');
    newsletterForms.forEach(form => {
      form.addEventListener('submit', handleNewsletterFormSubmit);
    });
  });

})();
