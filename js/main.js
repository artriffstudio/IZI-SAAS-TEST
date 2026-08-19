/**
 * LivrExpress Dakar - Script Principal
 * Gestion des interactions, simulateur de tarif Dakar, WhatsApp direct et navigation
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initRateSimulator();
  initOrderModal();
  initFaqAccordion();
  initScrollAnimations();
  initCurrentYear();
});

/* ==========================================================================
   1. Gestion de la Navigation & Menu Mobile
   ========================================================================== */
function initNavbar() {
  const header = document.querySelector('.header');
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileLinks = document.querySelectorAll('.mobile-drawer .nav-link');
  const navLinks = document.querySelectorAll('.nav-menu .nav-link');
  const sections = document.querySelectorAll('section[id]');

  // Effet d'ombre & rétrécissement au scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 30) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    highlightActiveNavLink(sections, navLinks);
  });

  // Toggle menu mobile
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', isOpen);
      mobileToggle.innerHTML = isOpen 
        ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>`;
    });

    // Fermeture du menu au clic sur un lien
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
        mobileToggle.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>`;
      });
    });
  }
}

// Scrollspy : active la nav link correspondant à la section visible
function highlightActiveNavLink(sections, navLinks) {
  const scrollY = window.pageYOffset;

  sections.forEach(current => {
    const sectionHeight = current.offsetHeight;
    const sectionTop = current.offsetTop - 120;
    const sectionId = current.getAttribute('id');

    if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
      navLinks.forEach(link => {
        if (link.getAttribute('href') === `#${sectionId}`) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });
    }
  });
}

/* ==========================================================================
   2. Simulateur de Tarif Dakar en temps réel
   ========================================================================== */
const ZONE_RATES = {
  // Matrice de prix moyens en FCFA selon zones de Dakar
  zone1: { name: 'Plateau / Médina / Fann / Point E', baseExpress: 2000, baseStandard: 1500, time: '30-40 min' },
  zone2: { name: 'Mermoz / Sacré-Cœur / Ouakam', baseExpress: 2500, baseStandard: 1800, time: '35-45 min' },
  zone3: { name: 'Almadies / Ngor / Yoff', baseExpress: 2500, baseStandard: 2000, time: '35-45 min' },
  zone4: { name: 'Grand Dakar / HLM / Liberté 6', baseExpress: 2500, baseStandard: 1800, time: '30-40 min' },
  zone5: { name: 'Parcelles Assainies / Guédiawaye', baseExpress: 3000, baseStandard: 2200, time: '40-50 min' },
  zone6: { name: 'Pikine / Thiaroye', baseExpress: 3500, baseStandard: 2500, time: '45-55 min' },
  zone7: { name: 'Rufisque / Diamniadio / Keur Massar', baseExpress: 4500, baseStandard: 3500, time: '55-75 min' }
};

function initRateSimulator() {
  const selectPickup = document.getElementById('simPickup');
  const selectDropoff = document.getElementById('simDropoff');
  const selectType = document.getElementById('simType');
  const priceDisplay = document.getElementById('simPriceDisplay');
  const etaDisplay = document.getElementById('simEtaDisplay');
  const simOrderBtn = document.getElementById('simOrderBtn');

  if (!selectPickup || !selectDropoff || !selectType) return;

  function calculateRate() {
    const pickup = selectPickup.value;
    const dropoff = selectDropoff.value;
    const type = selectType.value; // 'standard' ou 'express'

    const zoneP = ZONE_RATES[pickup] || ZONE_RATES.zone1;
    const zoneD = ZONE_RATES[dropoff] || ZONE_RATES.zone1;

    let price = 2000;
    let eta = '35 - 45 min';

    // Calcul de base
    if (pickup === dropoff) {
      price = (type === 'express') ? zoneP.baseExpress : zoneP.baseStandard;
      eta = (type === 'express') ? '25 - 35 min' : '2h - 4h';
    } else {
      const avgPrice = Math.max(zoneP[type === 'express' ? 'baseExpress' : 'baseStandard'], 
                                zoneD[type === 'express' ? 'baseExpress' : 'baseStandard']);
      // Facteur d'éloignement si Rufisque / Banlieue lointaine
      if (pickup === 'zone7' || dropoff === 'zone7') {
        price = type === 'express' ? 5000 : 3500;
        eta = type === 'express' ? '50 - 70 min' : 'Même jour';
      } else if (pickup === 'zone6' || dropoff === 'zone6') {
        price = type === 'express' ? 3500 : 2500;
        eta = type === 'express' ? '40 - 55 min' : 'Même jour';
      } else {
        price = type === 'express' ? 2500 : 1800;
        eta = type === 'express' ? '30 - 45 min' : '2h - 4h';
      }
    }

    if (priceDisplay) {
      priceDisplay.textContent = formatFCFA(price);
    }
    if (etaDisplay) {
      etaDisplay.textContent = `Délai estimé : ${eta}`;
    }

    return {
      price,
      pickupName: zoneP.name,
      dropoffName: zoneD.name,
      typeText: type === 'express' ? 'Express 45 Min' : 'Standard Même Jour',
      eta
    };
  }

  // Écouteurs de changement
  selectPickup.addEventListener('change', calculateRate);
  selectDropoff.addEventListener('change', calculateRate);
  selectType.addEventListener('change', calculateRate);

  // Bouton de commande via WhatsApp pré-rempli
  if (simOrderBtn) {
    simOrderBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const calc = calculateRate();
      const message = `Bonjour LivrExpress ! 🛵💨\nJe souhaite commander une livraison :\n\n📍 Départ : ${calc.pickupName}\n🎯 Destination : ${calc.dropoffName}\n⚡ Formule : ${calc.typeText}\n💰 Tarif estimé : ${formatFCFA(calc.price)}\n⏱ Délai souhaité : ${calc.eta}\n\nMerci de me confirmer la disponibilité d'un coursier !`;
      
      openWhatsApp(message);
    });
  }

  // Calcul initial
  calculateRate();
}

function formatFCFA(amount) {
  return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
}

/* ==========================================================================
   3. Modal de Commande Rapide
   ========================================================================== */
function initOrderModal() {
  const modal = document.getElementById('orderModal');
  const openButtons = document.querySelectorAll('[data-open-modal]');
  const closeBtn = document.querySelector('.modal-close');
  const orderForm = document.getElementById('orderForm');

  if (!modal) return;

  // Ouvrir modal
  openButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const plan = btn.getAttribute('data-plan');
      if (plan && document.getElementById('modalServiceType')) {
        document.getElementById('modalServiceType').value = plan;
      }
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  // Fermer modal
  function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });

  // Soumission du formulaire modal -> redirection WhatsApp avec données complètes
  if (orderForm) {
    orderForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('orderName').value.trim();
      const phone = document.getElementById('orderPhone').value.trim();
      const pickup = document.getElementById('orderPickup').value.trim();
      const dropoff = document.getElementById('orderDropoff').value.trim();
      const service = document.getElementById('modalServiceType').value;
      const details = document.getElementById('orderDetails')?.value.trim() || 'Non spécifié';

      const message = `Bonjour LivrExpress ! 🛵📦\nNouvelle demande de livraison express :\n\n👤 Client : ${name}\n📞 Téléphone : ${phone}\n📍 Récupération : ${pickup}\n🎯 Livraison à : ${dropoff}\n⚡ Formule choisie : ${service}\n📝 Détails colis : ${details}\n\nPouvez-vous m'envoyer un coursier immédiatement ?`;

      closeModal();
      showToast('Redirection vers WhatsApp en cours...', 'success');
      
      setTimeout(() => {
        openWhatsApp(message);
      }, 600);
    });
  }
}

/* ==========================================================================
   4. Accordéon FAQ
   ========================================================================== */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    if (!question) return;

    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Fermer tous les autres accordéons
      faqItems.forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove('active');
        }
      });

      // Toggle l'item actuel
      item.classList.toggle('active', !isActive);
    });
  });
}

/* ==========================================================================
   5. Animations au Scroll (Intersection Observer)
   ========================================================================== */
function initScrollAnimations() {
  const reveals = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -40px 0px',
      threshold: 0.1
    });

    reveals.forEach(el => observer.observe(el));
  } else {
    // Fallback navigateur ancien
    reveals.forEach(el => el.classList.add('visible'));
  }
}

/* ==========================================================================
   6. Utilitaires : WhatsApp, Toast & Année
   ========================================================================== */
const WHATSAPP_PHONE = '221770000000'; // Numéro officiel LivrExpress Dakar

function openWhatsApp(customMessage) {
  const defaultText = "Bonjour LivrExpress, je souhaite faire livrer un colis à Dakar aujourd'hui.";
  const text = encodeURIComponent(customMessage || defaultText);
  const url = `https://wa.me/${WHATSAPP_PHONE}?text=${text}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

// Fonction Toast notification
function showToast(message, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
      <polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  // Déclencher animation
  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  // Retirer après 3.5s
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function initCurrentYear() {
  const yearElement = document.getElementById('currentYear');
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }
}

// Export pour usage global (boutons inline si nécessaire)
window.openWhatsApp = openWhatsApp;
window.showToast = showToast;
