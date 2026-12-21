/* ==========================================================================
   Continuity Learning (Pty) Ltd — Shared Interactive Script
   ========================================================================== */

(function () {
  'use strict';

  // 1. Mobile Navigation Drawer
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const hamburgerIcon = document.getElementById('hamburger-icon');
  const closeIcon = document.getElementById('close-icon');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  function setMobileMenuOpen(isOpen) {
    if (!menuBtn || !mobileDrawer) return;
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    mobileDrawer.classList.toggle('is-open', isOpen);
    if (hamburgerIcon) hamburgerIcon.classList.toggle('hidden', isOpen);
    if (closeIcon) closeIcon.classList.toggle('hidden', !isOpen);
  }

  if (menuBtn && mobileDrawer) {
    menuBtn.addEventListener('click', function () {
      const isCurrentlyOpen = mobileDrawer.classList.contains('is-open');
      setMobileMenuOpen(!isCurrentlyOpen);
    });

    mobileLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        setMobileMenuOpen(false);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        setMobileMenuOpen(false);
        menuBtn.focus();
      }
    });
  }

  // 2. Keyboard Accessibility for Desktop Dropdowns
  const dropdowns = document.querySelectorAll('.nav-dropdown');
  dropdowns.forEach(function (dropdown) {
    const btn = dropdown.querySelector('.nav-dropdown-btn');
    if (!btn) return;

    btn.addEventListener('click', function () {
      const isOpen = dropdown.classList.contains('is-open');
      dropdowns.forEach(function (other) {
        other.classList.remove('is-open');
        const otherBtn = other.querySelector('.nav-dropdown-btn');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });
      dropdown.classList.toggle('is-open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
    });

    dropdown.addEventListener('mouseleave', function () {
      dropdown.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('click', function (e) {
    dropdowns.forEach(function (dropdown) {
      if (!dropdown.contains(e.target)) {
        dropdown.classList.remove('is-open');
        const btn = dropdown.querySelector('.nav-dropdown-btn');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      }
    });
  });

  // 3. Programme Track Filtering (programmes.html)
  const filterButtons = document.querySelectorAll('[data-track-filter]');
  const trackCards = document.querySelectorAll('[data-track-category]');

  if (filterButtons.length > 0 && trackCards.length > 0) {
    function applyFilter(category) {
      filterButtons.forEach(function (btn) {
        const active = btn.getAttribute('data-track-filter') === category;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      trackCards.forEach(function (card) {
        const cardCat = card.getAttribute('data-track-category');
        const show = category === 'all' || cardCat === category;
        card.classList.toggle('hidden', !show);
      });
    }

    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const category = btn.getAttribute('data-track-filter') || 'all';
        applyFilter(category);
      });
    });

    // Optional URL parameter pre-filter (?filter=high-school | university | tech)
    const params = new URLSearchParams(window.location.search);
    const initialFilter = params.get('filter');
    if (initialFilter && ['all', 'high-school', 'university', 'tech'].includes(initialFilter)) {
      applyFilter(initialFilter);
    }
  }

  // 4. Structured Enrolment Form & External Handoff (enrol.html)
  const enrolForm = document.getElementById('enrolment-form');
  if (enrolForm) {
    const trackSelect = document.getElementById('enrol-track');
    const subjectInput = document.getElementById('enrol-subject');
    const regionSelect = document.getElementById('enrol-region');
    const formatSelect = document.getElementById('enrol-format');
    const errorBanner = document.getElementById('form-error-banner');
    const handoffPanel = document.getElementById('handoff-panel');
    const summaryBox = document.getElementById('handoff-summary-box');
    const whatsappLink = document.getElementById('handoff-whatsapp-btn');
    const emailLink = document.getElementById('handoff-email-btn');
    const copyBtn = document.getElementById('handoff-copy-btn');
    const editBtn = document.getElementById('handoff-edit-btn');

    // Pre-select track/subject from query parameters (?track=...&subject=...)
    const params = new URLSearchParams(window.location.search);
    const trackParam = params.get('track');
    const subjectParam = params.get('subject');

    const trackMap = {
      'high-school': 'High School Academy',
      'university': 'University Quantitative Support',
      'tech': 'Data Science & Tech Mentorship'
    };

    if (trackParam && trackSelect && trackMap[trackParam]) {
      trackSelect.value = trackMap[trackParam];
    }
    if (subjectParam && subjectInput) {
      subjectInput.value = subjectParam;
    }

    // Automatically switch to online delivery when International is selected
    if (regionSelect && formatSelect) {
      regionSelect.addEventListener('change', function () {
        if (regionSelect.value === 'International (Online)') {
          if (formatSelect.value === 'Face-to-Face Tutoring (South Africa)') {
            formatSelect.value = 'Online — One-on-One';
          }
        }
      });
    }

    let latestSummaryText = '';

    enrolForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const fullNameEl = document.getElementById('enrol-name');
      const roleEl = document.getElementById('enrol-role');
      const emailEl = document.getElementById('enrol-email');
      const phoneEl = document.getElementById('enrol-phone');
      const goalsEl = document.getElementById('enrol-goals');

      const requiredFields = [fullNameEl, emailEl, phoneEl, subjectInput];
      let hasInvalid = false;

      requiredFields.forEach(function (field) {
        if (!field) return;
        const empty = !field.value.trim();
        const badEmail = field === emailEl && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
        if (empty || badEmail) {
          field.classList.add('is-invalid');
          hasInvalid = true;
        } else {
          field.classList.remove('is-invalid');
        }
      });

      if (hasInvalid) {
        if (errorBanner) {
          errorBanner.classList.remove('hidden');
        }
        const firstInvalid = enrolForm.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      if (errorBanner) errorBanner.classList.add('hidden');

      const fullName = fullNameEl.value.trim();
      const role = roleEl ? roleEl.value : 'Student';
      const email = emailEl.value.trim();
      const phone = phoneEl.value.trim();
      const region = regionSelect ? regionSelect.value : 'South Africa';
      const track = trackSelect ? trackSelect.value : 'High School Academy';
      const subject = subjectInput ? subjectInput.value.trim() : '';
      const format = formatSelect ? formatSelect.value : 'Online — One-on-One';
      const goals = goalsEl && goalsEl.value.trim() ? goalsEl.value.trim() : 'Not specified';

      const lines = [
        'Continuity Learning (Pty) Ltd — Enrolment Enquiry',
        '------------------------------------------------',
        'Name: ' + fullName + ' (' + role + ')',
        'Email: ' + email,
        'Phone / WhatsApp: ' + phone,
        'Location: ' + region,
        'Programme Track: ' + track,
        'Subject / Module: ' + subject,
        'Preferred Format: ' + format,
        'Academic Level & Goals: ' + goals
      ];

      latestSummaryText = lines.join('\n');

      if (summaryBox) {
        summaryBox.textContent = latestSummaryText;
      }

      const whatsappText = encodeURIComponent(
        'Hello Continuity Learning, I would like to enquire about enrolment:\n\n' +
        'Name: ' + fullName + ' (' + role + ')\n' +
        'Track: ' + track + '\n' +
        'Subject / Focus: ' + subject + '\n' +
        'Format: ' + format + ' (' + region + ')\n' +
        'Email: ' + email + '\n' +
        'Goals / Level: ' + goals
      );

      if (whatsappLink) {
        whatsappLink.setAttribute('href', 'https://wa.me/27614150961?text=' + whatsappText);
      }

      const mailSubject = encodeURIComponent('Enrolment Enquiry: ' + track + ' — ' + fullName);
      const mailBody = encodeURIComponent(latestSummaryText);
      if (emailLink) {
        emailLink.setAttribute('href', 'mailto:info@continuitylearning.com?subject=' + mailSubject + '&body=' + mailBody);
      }

      enrolForm.classList.add('hidden');
      if (handoffPanel) {
        handoffPanel.classList.remove('hidden');
        if (whatsappLink) whatsappLink.focus();
      }
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (!latestSummaryText || !navigator.clipboard) return;
        navigator.clipboard.writeText(latestSummaryText).then(function () {
          const original = copyBtn.textContent;
          copyBtn.textContent = 'Copied to clipboard';
          setTimeout(function () {
            copyBtn.textContent = original;
          }, 2200);
        });
      });
    }

    if (editBtn) {
      editBtn.addEventListener('click', function () {
        if (handoffPanel) handoffPanel.classList.add('hidden');
        enrolForm.classList.remove('hidden');
        const firstInput = document.getElementById('enrol-name');
        if (firstInput) firstInput.focus();
      });
    }
  }
})();
