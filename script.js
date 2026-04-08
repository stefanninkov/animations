/**
 * Blog slider — Stripe-style accordion (GSAP)
 *
 * Six image cards sit in a flex row. One is active at full width, the next is
 * medium, and the rest collapse to progressively thinner slivers on the right.
 * A matching text container cross-fades below the row to describe the active
 * card. Prev/next buttons, dots, and keyboard arrows all advance the state.
 */

// Width pattern as percentages of the track, ordered by distance from active.
// [active, next, +2, +3, +4, +5]
const PATTERN = [60, 18, 9, 6, 4, 3];

const slides   = gsap.utils.toArray('.blog_slider-item');
const captions = gsap.utils.toArray('.blog_text-container');
const prevBtn  = document.querySelector('.blog_arow-left');
const nextBtn  = document.querySelector('.blog_arow-right');
const dotsWrap = document.querySelector('.blog_dots-wrapper');

let current = 0;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DUR = reduced ? 0 : 0.7;

// The source markup had only 2 dots; clone to match slide count.
function buildDots() {
  if (!dotsWrap) return;
  const template = dotsWrap.querySelector('.blog_dot');
  if (!template) return;
  while (dotsWrap.children.length < slides.length) {
    const clone = template.cloneNode();
    clone.classList.remove('active');
    dotsWrap.appendChild(clone);
  }
  while (dotsWrap.children.length > slides.length) {
    dotsWrap.lastElementChild.remove();
  }
  [...dotsWrap.children].forEach((dot, i) => {
    dot.addEventListener('click', () => {
      current = i;
      layout();
    });
  });
}

function layout(animate = true) {
  // Image accordion: width tween per slide based on distance from active.
  slides.forEach((el, i) => {
    const rel = (i - current + slides.length) % slides.length;
    const pct = PATTERN[rel] ?? 0;
    gsap.to(el, {
      width: pct + '%',
      duration: animate ? DUR : 0,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  });

  // Caption swap: mark active, then fade/slide the new one in.
  captions.forEach((el, i) => el.classList.toggle('is-active', i === current));
  if (captions[current]) {
    gsap.fromTo(
      captions[current],
      { opacity: 0, y: 10 },
      {
        opacity: 1,
        y: 0,
        duration: animate ? 0.4 : 0,
        ease: 'power2.out',
        overwrite: 'auto',
      }
    );
  }

  // Dot indicator.
  [...dotsWrap.children].forEach((d, i) =>
    d.classList.toggle('active', i === current)
  );
}

function advance(dir) {
  current = (current + dir + slides.length) % slides.length;
  layout();
}

prevBtn.addEventListener('click', () => advance(-1));
nextBtn.addEventListener('click', () => advance(1));

// Keyboard activation for the role="button" arrow divs.
[prevBtn, nextBtn].forEach((btn, i) => {
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      advance(i === 0 ? -1 : 1);
    }
  });
});

// Global arrow-key support.
addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft')  advance(-1);
  if (e.key === 'ArrowRight') advance(1);
});

buildDots();
layout(false);
