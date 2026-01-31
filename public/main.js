const slides = Array.from(document.querySelectorAll('.slide'));
const progress = document.querySelector('.slide-progress');
const controls = document.querySelectorAll('.control');
let currentSlide = 0;

function updateActiveState(index) {
  currentSlide = index;
  slides.forEach((slide, slideIndex) => {
    slide.classList.toggle('active', slideIndex === index);
  });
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

const deepLinks = document.querySelectorAll('.deep-link');
deepLinks.forEach((link) => {
  link.addEventListener('click', () => {
    window.location.hash = link.getAttribute('href');
  });
});

updateActiveState(0);
