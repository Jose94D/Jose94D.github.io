const lightbox = document.getElementById('lightbox');
const lightboxImg = lightbox.querySelector('.lightbox__img');
const lightboxCaption = lightbox.querySelector('.lightbox__caption');
const lightboxCounter = lightbox.querySelector('.lightbox__counter');
const lightboxPrev = lightbox.querySelector('.prev-btn');
const lightboxNext = lightbox.querySelector('.next-btn');
let activeCarousel = null;

const SWIPE_MIN_DISTANCE = 50;

function addSwipe(element, onPrev, onNext) {
    let start = null;

    element.addEventListener('touchstart', (e) => {
        // Con dos dedos es zoom, no deslizar
        start = e.touches.length === 1 ? e.touches[0] : null;
    }, { passive: true });

    element.addEventListener('touchend', (e) => {
        if (!start) return;
        const dx = e.changedTouches[0].clientX - start.clientX;
        const dy = e.changedTouches[0].clientY - start.clientY;
        start = null;

        const zoomed = window.visualViewport && window.visualViewport.scale > 1;
        const isHorizontal = Math.abs(dx) >= SWIPE_MIN_DISTANCE && Math.abs(dx) > Math.abs(dy) * 1.5;
        if (zoomed || !isHorizontal) return;
        if (dx < 0) onNext(); else onPrev();
    }, { passive: true });
}

class ImageCarousel {
    constructor(gallery) {
        this.track = gallery.querySelector('.img-carousel-track');
        this.prevBtn = gallery.querySelector('.prev-btn');
        this.nextBtn = gallery.querySelector('.next-btn');
        this.slides = this.track.querySelectorAll('.project-screenshot');
        this.dots = gallery.querySelectorAll('.carousel-dot');
        this.captions = gallery.querySelectorAll('.project-caption__item');
        this.index = 0;

        this.prevBtn.addEventListener('click', () => this.goTo(this.index - 1));
        this.nextBtn.addEventListener('click', () => this.goTo(this.index + 1));
        this.track.addEventListener('click', () => openLightbox(this));
        gallery.querySelector('.expand-btn').addEventListener('click', () => openLightbox(this));
        this.dots.forEach((dot, i) => dot.addEventListener('click', () => this.goTo(i)));
        // En las apps, deslizar mueve la fila de tarjetas; las capturas se pasan con las flechas
        if (!gallery.closest('.app-card')) {
            addSwipe(this.track, () => this.goTo(this.index - 1), () => this.goTo(this.index + 1));
        }
        this.render();
    }

    goTo(index) {
        const last = this.slides.length - 1;
        this.index = Math.min(Math.max(index, 0), last);
        this.render();
    }

    render() {
        this.track.style.transform = `translateX(-${this.index * 100}%)`;
        this.prevBtn.disabled = this.index === 0;
        this.nextBtn.disabled = this.index === this.slides.length - 1;
        this.dots.forEach((dot, i) => dot.setAttribute('aria-current', i === this.index));
        this.captions.forEach((caption, i) => caption.classList.toggle('is-active', i === this.index));
    }
}

function openLightbox(carousel) {
    activeCarousel = carousel;
    showSlide(carousel.index);
    lightbox.showModal();
}

// El carrusel guarda el índice: al cerrar queda en la última imagen vista.
function showSlide(index) {
    activeCarousel.goTo(index);
    const slide = activeCarousel.slides[activeCarousel.index];
    lightboxImg.src = slide.src;
    lightboxImg.alt = slide.alt;
    lightboxCaption.textContent = slide.alt;
    lightboxCounter.textContent = `${activeCarousel.index + 1} / ${activeCarousel.slides.length}`;
    lightboxPrev.disabled = activeCarousel.prevBtn.disabled;
    lightboxNext.disabled = activeCarousel.nextBtn.disabled;
}

lightboxPrev.addEventListener('click', () => showSlide(activeCarousel.index - 1));
lightboxNext.addEventListener('click', () => showSlide(activeCarousel.index + 1));
lightbox.querySelector('.lightbox__close').addEventListener('click', () => lightbox.close());
addSwipe(lightbox, () => showSlide(activeCarousel.index - 1), () => showSlide(activeCarousel.index + 1));

// Clic fuera de la imagen: el fondo es el propio <dialog>.
lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.close();
});

// En document: al llegar al extremo el botón se deshabilita y el foco sale del <dialog>.
document.addEventListener('keydown', (e) => {
    if (!lightbox.open) return;
    if (e.key === 'ArrowLeft') showSlide(activeCarousel.index - 1);
    if (e.key === 'ArrowRight') showSlide(activeCarousel.index + 1);
});

document.querySelectorAll('.project-gallery').forEach((gallery) => {
    new ImageCarousel(gallery);
});
