  /**
 * HI-JAS GOODLIFE PVT. LTD. - Main JavaScript
 * Lightweight, Vanilla JavaScript (No jQuery or bloated WP plugins)
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- 1. Mobile Menu Toggle ---
  const mobileToggle = document.getElementById('mobileToggle');
  const siteNav = document.getElementById('siteNav');

  if (mobileToggle && siteNav) {
    mobileToggle.addEventListener('click', () => {
      siteNav.classList.toggle('mobile-active');
      const isExpanded = siteNav.classList.contains('mobile-active');
      mobileToggle.setAttribute('aria-expanded', isExpanded);
      mobileToggle.innerHTML = isExpanded ? '✕' : '☰';
    });
  }

  // --- 2. Mobile Dropdowns ---
  const navDropdowns = document.querySelectorAll('.nav-item.has-dropdown');
  navDropdowns.forEach(item => {
    const link = item.querySelector('.nav-link');
    if (link) {
      link.addEventListener('click', (e) => {
        if (window.innerWidth <= 992) {
          e.preventDefault();
          item.classList.toggle('dropdown-open');
        }
      });
    }
  });

  const subDropdowns = document.querySelectorAll('.dropdown-item.has-submenu');
  subDropdowns.forEach(subItem => {
    const subLink = subItem.querySelector(':scope > a');
    if (subLink) {
      subLink.addEventListener('click', (e) => {
        if (window.innerWidth <= 992) {
          e.preventDefault();
          subItem.classList.toggle('submenu-open');
        }
      });
    }
  });

  // --- 3. Sticky Header ---
  const siteHeader = document.querySelector('.site-header');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      if (siteHeader) siteHeader.classList.add('scrolled');
    } else {
      if (siteHeader) siteHeader.classList.remove('scrolled');
    }
  });

  // --- 4. Get a Quote Modal ---
  const quoteModal = document.getElementById('quoteModal');
  const modalClose = document.getElementById('modalClose');
  const openQuoteBtns = document.querySelectorAll('.open-quote-modal, .btn-quote, a[href="#quote"]');

  function openModal(defaultProduct = '') {
    if (quoteModal) {
      quoteModal.classList.add('active');
      document.body.style.overflow = 'hidden';
      const descField = quoteModal.querySelector('textarea[name="description"]');
      if (descField && defaultProduct) {
        descField.value = `Inquiry regarding: ${defaultProduct}\n`;
      }
    }
  }

  function closeModal() {
    if (quoteModal) {
      quoteModal.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  openQuoteBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const product = btn.getAttribute('data-product') || '';
      openModal(product);
    });
  });

  if (modalClose) {
    modalClose.addEventListener('click', closeModal);
  }

  if (quoteModal) {
    quoteModal.addEventListener('click', (e) => {
      if (e.target === quoteModal) closeModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && quoteModal && quoteModal.classList.contains('active')) {
      closeModal();
    }
  });

  // --- 5. Toast Notification System ---
  function showToast(message, isError = false) {
    let toast = document.getElementById('siteToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'siteToast';
      toast.className = 'toast-msg';
      document.body.appendChild(toast);
    }
    toast.innerHTML = isError ? `⚠️ ${message}` : `✓ ${message}`;
    toast.style.backgroundColor = isError ? '#9e2a2b' : '#2d2018';
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 4500);
  }

  // --- 6. Form Submission Handlers (Formspree Integration) ---
  const forms = document.querySelectorAll('form.inquiry-form, form.enquiry-form');
  forms.forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]') || form.querySelector('button');
      const originalText = submitBtn ? submitBtn.innerText : 'Submit';
      if (submitBtn) {
        submitBtn.innerText = 'Sending...';
        submitBtn.disabled = true;
      }

      const formData = new FormData(form);
      const targetUrl = form.getAttribute('action') || 'https://formspree.io/f/xeagnzjj';

      try {
        const response = await fetch(targetUrl, {
          method: 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json'
          }
        });

        if (response.ok) {
          showToast('Thank you! Your manufacturing inquiry has been received. Our team will contact you within 24 hours.');
          form.reset();
          closeModal();
        } else {
          const data = await response.json().catch(() => ({}));
          if (data && data.errors && data.errors.length) {
            showToast(data.errors.map(err => err.message).join(', '), true);
          } else {
            showToast('Thank you! Your message has been submitted.');
            form.reset();
            closeModal();
          }
        }
      } catch (err) {
        // Fallback to native submission if AJAX fails
        form.submit();
      } finally {
        if (submitBtn) {
          submitBtn.innerText = originalText;
          submitBtn.disabled = false;
        }
      }
    });
  });

  // --- 7. Live Product Filtering & Search (on products catalog) ---
  const productSearch = document.getElementById('productSearch');
  const filterTabs = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card[data-category]');

  function filterProducts() {
    const query = productSearch ? productSearch.value.trim().toLowerCase() : '';
    const activeTab = document.querySelector('.filter-btn.active');
    const activeCategory = activeTab ? activeTab.getAttribute('data-category') : 'all';

    let matchCount = 0;
    productCards.forEach(card => {
      const cardCategory = card.getAttribute('data-category') || '';
      const cardTitle = card.querySelector('h3') ? card.querySelector('h3').innerText.toLowerCase() : '';
      const cardDesc = card.querySelector('p') ? card.querySelector('p').innerText.toLowerCase() : '';

      const matchesCat = (activeCategory === 'all' || cardCategory.split(' ').includes(activeCategory));
      const matchesSearch = (!query || cardTitle.includes(query) || cardDesc.includes(query));

      if (matchesCat && matchesSearch) {
        card.style.display = 'flex';
        matchCount++;
      } else {
        card.style.display = 'none';
      }
    });

    const noResult = document.getElementById('noProductResults');
    if (noResult) {
      noResult.style.display = matchCount === 0 ? 'block' : 'none';
    }
  }

  if (filterTabs.length > 0) {
    filterTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        filterTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        filterProducts();
      });
    });
  }

  if (productSearch) {
    productSearch.addEventListener('input', filterProducts);
  }
});
