const slides = Array.from(document.querySelectorAll('.slide'));
const progress = document.querySelector('.slide-progress');
const controls = document.querySelectorAll('.control');
let currentSlide = 0;

function updateActiveState(index) {
  currentSlide = index;
  slides.forEach((slide, slideIndex) => slide.classList.toggle('active', slideIndex === index));
  const url = new URL(window.location.href);
  url.searchParams.set('slide', index + 1);
  window.history.replaceState(null, '', url);
  progress.textContent = `Slide ${index + 1} of ${slides.length}`;
  controls.forEach((button) => {
    const action = button.dataset.action;
    button.disabled = (action === 'prev' && index === 0) || (action === 'next' && index === slides.length - 1);
  });
}

controls.forEach((button) => {
  button.addEventListener('click', () => {
    const action = button.dataset.action;
    if (action === 'next') {
      updateActiveState(Math.min(slides.length - 1, currentSlide + 1));
    } else if (action === 'prev') {
      updateActiveState(Math.max(0, currentSlide - 1));
    }
  });
});

function goToPrevious() {
  if (currentSlide > 0) updateActiveState(currentSlide - 1);
}

function goToNext() {
  if (currentSlide < slides.length - 1) updateActiveState(currentSlide + 1);
}

document.addEventListener('keydown', (event) => {
  if (['INPUT', 'TEXTAREA'].includes(event.target.tagName)) return;
  if (event.code === 'ArrowRight' || event.code === 'PageDown') {
    event.preventDefault();
    goToNext();
  } else if (event.code === 'ArrowLeft' || event.code === 'PageUp') {
    event.preventDefault();
    goToPrevious();
  } else if (event.code === 'Space') {
    event.preventDefault();
    goToNext();
  }
});

const deepLinks = document.querySelectorAll('.deep-link');
deepLinks.forEach((link) => link.addEventListener('click', () => {
  window.location.hash = link.getAttribute('href');
}));

function getInitialSlide() {
  const params = new URLSearchParams(window.location.search);
  const slideParam = parseInt(params.get('slide'), 10);
  if (!Number.isNaN(slideParam) && slideParam >= 1 && slideParam <= slides.length) {
    return slideParam - 1;
  }
  return 0;
}

updateActiveState(getInitialSlide());
