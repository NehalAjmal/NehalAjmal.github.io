const nav = document.querySelector('.navbar');
const toggle = nav.querySelector('.hamburger');
const menu = nav.querySelector('.nav-links');

function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
}

toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
document.addEventListener('click', event => {
    if (!nav.contains(event.target) || event.target.closest('a')) setMenu(false);
});
nav.addEventListener('focusout', event => {
    if (!nav.contains(event.relatedTarget)) setMenu(false);
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('is-open')) {
        setMenu(false);
        toggle.focus();
    }
});
window.matchMedia('(max-width: 768px)').addEventListener('change', () => setMenu(false));

// The tab counter is a small, local demo. It never touches the visitor's browser tabs.
const examples = [
    ['40 tabs', 'Stack Overflow', 'Why does my code only work on Tuesdays?'],
    ['39 tabs', 'GitHub', 'Check if I fixed that bug or just renamed it.'],
    ['38 tabs', 'YouTube', 'A five-minute tutorial. It’s been two hours.'],
    ['37 tabs', 'New tab', 'Look up how to stop opening new tabs.'],
    ['41 tabs', 'TabNote', 'I opened four more tabs researching that.']
];
let example = 0;
document.getElementById('next-tab').addEventListener('click', () => {
    example = (example + 1) % examples.length;
    const [count, title, note] = examples[example];
    document.getElementById('tab-count').textContent = count;
    document.getElementById('tab-title').textContent = title;
    document.querySelector('#tab-note span').textContent = note;
});

const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const typing = document.getElementById('typing-text');
const roles = [typing.textContent, 'Applied AI Engineer', 'Product Builder', 'Tab Collector'];
let timer;
function rotateRole(index, deleting) {
    const current = roles[index];
    const length = typing.textContent.length + (deleting ? -1 : 1);
    typing.textContent = current.slice(0, length);
    if (length === 0) {
        timer = setTimeout(rotateRole, 160, (index + 1) % roles.length, false);
    } else if (length === current.length) {
        timer = setTimeout(rotateRole, 2800, index, true);
    } else {
        timer = setTimeout(rotateRole, deleting ? 36 : 80, index, deleting);
    }
}

function syncTyping() {
    clearTimeout(timer);
    typing.textContent = roles[0];
    if (!motion.matches) timer = setTimeout(rotateRole, 3200, 0, true);
}
syncTyping();
motion.addEventListener('change', syncTyping);

// Reveal content progressively, with a visible fallback if scripting is unavailable.
if ('IntersectionObserver' in window && !motion.matches) {
    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        }
    }, { rootMargin: '0px 0px 80px 0px' });
    document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
    document.documentElement.classList.add('reveal');
}
