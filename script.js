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

const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

// The previews use fictional examples. Nothing is saved or read from visitors.
const moods = [
    ['Happy', '#ffc0db', '#c257ac', 'M241 76v2 M259 76v2', 'M242 84Q250 94 258 84'],
    ['Sleepy', '#d1c6ff', '#7a6cdb', 'M237 76q4 5 8 0 M255 76q4 5 8 0', 'M247 87a3 4 0 1 0 6 0a3 4 0 1 0 -6 0'],
    ['Calm', '#97f9ea', '#28aaa5', 'M237 77h8 M255 77h8', 'M244 85Q250 89 256 85'],
    ['Excited', '#ffe2a2', '#ff7b52', 'M236 78q5-9 10 0 M254 78q5-9 10 0', 'M241 84Q250 101 259 84Z']
];
let mood = 0;
document.getElementById('next-mood').addEventListener('click', () => {
    const [name, light, shade, eyes, mouth] = moods[++mood % moods.length];
    document.getElementById('herbloom-status').textContent = 'Mood · ' + name;
    document.getElementById('petals').style.transform = 'rotate(' + mood * 45 + 'deg)';
    document.getElementById('petal-light').setAttribute('stop-color', light);
    document.getElementById('petal-shade').setAttribute('stop-color', shade);
    document.getElementById('eyes').setAttribute('d', eyes);
    document.getElementById('mouth').setAttribute('d', mouth);
});

// Each sample changes the shape of the same sixteen lines.
const waves = [...document.querySelectorAll('#signal path')];
const signals = [
    ['In the zone', waves.map(line => line.getAttribute('d'))],
    ['Tab hopping', waves.map((_, i) =>
        `M10 ${80+i} C110 ${-60+i*6} 125 ${230-i*8} 225 ${70+i*2} S335 ${210-i*4} 490 ${15+i*4}`)],
    ['On a break', waves.map((_, i) =>
        `M10 80 C100 ${90+i} 130 ${20+i*5} 225 ${80+i} S365 ${95-i*2} 490 80`)]
];
let signal = 0;
document.getElementById('next-focus').addEventListener('click', () => {
    signal = (signal + 1) % signals.length;
    const [name, paths] = signals[signal];
    document.getElementById('flow-status').textContent = name;
    waves.forEach((line, i) => line.setAttribute('d', paths[i]));
});

// Only one train may enter the shared stretch of track at a time.
const dispatch = document.getElementById('dispatch');
const railStatus = document.getElementById('rail-status');
const trains = ['express', 'freight'].map(id => ({
    car: document.getElementById(id),
    track: document.getElementById(id + '-track')
}));
let arrived = 0;
function placeTrain({ car, track }, progress) {
    const distance = track.getTotalLength() * progress;
    const { x, y } = track.getPointAtLength(distance);
    const ahead = track.getPointAtLength(distance + 1);
    const angle = Math.atan2(ahead.y - y, ahead.x - x) * 180 / Math.PI;
    car.setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`);
}
dispatch.addEventListener('click', () => {
    if (dispatch.hasAttribute('aria-disabled')) return;
    const label = dispatch.querySelector('span');
    if (arrived === trains.length) {
        trains.forEach(train => placeTrain(train, 0));
        arrived = 0;
        label.textContent = 'Send express';
        railStatus.textContent = '2 trains waiting';
        return;
    }

    dispatch.setAttribute('aria-disabled', 'true');
    railStatus.textContent = arrived === 0 ? 'Express en route' : 'Freight en route';
    const start = performance.now();
    function move(now) {
        const progress = motion.matches ? 1 : Math.min(1, (now - start) / 1700);
        placeTrain(trains[arrived], (1 - Math.cos(progress * Math.PI)) / 2);
        if (progress < 1) {
            requestAnimationFrame(move);
            return;
        }
        arrived++;
        label.textContent = arrived === 1 ? 'Send freight' : 'Reset trains';
        railStatus.textContent = arrived === 1 ? 'Express arrived' : 'Both arrived';
        dispatch.removeAttribute('aria-disabled');
    }
    move(start);
});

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

document.querySelectorAll(".demo-controls").forEach(controls => { controls.hidden = false; });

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
