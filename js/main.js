import { initI18n, currentLang } from './utils/i18n.js';
import { initFormHandler } from './utils/formHandler.js';
import { initNavbar } from './components/navbar.js';

document.addEventListener('DOMContentLoaded', () => {
    // 1. Inicializar Módulos
    initI18n();
    initNavbar();
    initFormHandler();

    // 2. Efecto spotlight del cursor en las tarjetas
    document.addEventListener('mousemove', e => {
        if (window.innerWidth <= 768 || window.matchMedia('(hover: none)').matches) return;

        // Solo la tarjeta bajo el cursor: en las demás el efecto es invisible
        const card = e.target.closest('.card, .project-card, .contact-grid, .hero-content, .profile-sidebar');
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--y', `${e.clientY - rect.top}px`);
    }, { passive: true });

    // 3. Feedback al descargar el CV
    const cvDownloadBtn = document.getElementById('btn-cv');
    if (cvDownloadBtn) {
        cvDownloadBtn.addEventListener('click', function() {
            const icon = this.querySelector('i');
            const span = this.querySelector('span');
            const originalIconClass = icon.className;

            icon.className = 'fas fa-spinner fa-spin';
            span.innerText = currentLang === 'es' ? 'Descargando...' : 'Downloading...';
            this.style.pointerEvents = 'none';

            setTimeout(() => {
                icon.className = originalIconClass;
                span.innerText = currentLang === 'es' ? span.getAttribute('data-es') : span.getAttribute('data-en');
                this.style.pointerEvents = 'auto';
            }, 2500);
        });
    }
});