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

// These self-contained examples never read visitor activity or store personal data.
const byId = id => document.getElementById(id);

function setupJournal() {
    const moods = [
        ['Happy', 'smile', '#ffb4d8'],
        ['Sleepy', 'tired', '#beaaff'],
        ['Calm', 'smile-beam', '#87e4d6'],
        ['Excited', 'grin-stars', '#ffd377']
    ];
    const week = [
        { mood: 2, note: 'Started a new book.' },
        { mood: 1, note: 'Late night, slow morning.' },
        { mood: 3, note: 'Made plans for the weekend.' },
        { mood: 0, note: 'A long walk after class.' },
        { mood: 2, note: 'Rain and a quiet evening.' },
        { mood: 3, note: 'Movie night with friends.' },
        { mood: 0, note: 'Slept in for once.' }
    ];
    const dates = [...document.querySelectorAll('.week button')];
    const flower = document.querySelector('.mood-flower');
    let day = 3;
    let rotation = 0;
    function showDay() {
        dates.forEach((button, i) => button.setAttribute('aria-pressed', String(i === day)));
        const [name, face, color] = moods[week[day].mood];
        byId('journal-mood').textContent = name;
        byId('mood-icon').className = 'fas fa-face-' + face;
        byId('journal-note').textContent = week[day].note;
        byId('journal-date').textContent = `May ${11 + day} · Day ${9 + day}`;
        flower.style.color = color;
        flower.querySelector('svg').style.transform = `rotate(${rotation += 45}deg)`;
    }
    dates.forEach((button, i) => button.addEventListener('click', () => {
        day = i;
        showDay();
    }));
    byId('next-mood').addEventListener('click', () => {
        week[day].mood = (week[day].mood + 1) % moods.length;
        showDay();
    });
}

function setupFlow() {
    // Each point is a sample focus score. The last one also drives the dial.
    const start = [62, 69, 67, 78, 80, 75, 86, 91, 88, 92, 79, 81, 65, 69, 54];
    const scenes = {
        dip: { minute: 18, scores: start, state: 'Focus dipping', signal: '8 app switches in 2 min', action: 'Take a break', next: 'pause' },
        snoozed: { minute: 23, scores: [...start, 57, 46, 42], state: 'Still switching', signal: 'Reminder after 5 min', action: 'Take a break', next: 'pause' },
        pause: { state: 'On a break', signal: 'Look up. Roll your shoulders.', action: 'Resume work', next: 'back' },
        back: { scores: [56, 61, 60, 71, 69, 74, 81, 79, 80, 86, 89, 85, 91, 87, 92], state: 'Back in focus', signal: '1 app switch in 5 min', action: 'Replay', next: 'dip' }
    };
    let current = 'dip';
    let minute = 0;
    function show(key) {
        current = key;
        const scene = scenes[key];
        const paused = key === 'pause';
        minute = scene.minute ?? minute + (paused ? 2 : 5);
        const score = scene.scores?.at(-1);
        byId('score-value').textContent = paused ? '2m' : score;
        byId('score-label').textContent = paused ? 'Break' : 'Focus';
        byId('score-arc').setAttribute('stroke-dashoffset', paused ? 0 : 100 - score);
        byId('focus-state').textContent = scene.state;
        byId('focus-signal').textContent = scene.signal;
        byId('session-time').textContent = minute + ' min in';
        byId('focus-action').textContent = scene.action;
        byId('snooze').hidden = key !== 'dip';

        byId('break-indicator').hidden = !paused;
        if (paused) return;
        const points = scene.scores.map((value, i, values) =>
            [6 + 228 * i / (values.length - 1), 47 - 0.44 * value]);
        const line = 'M' + points.map(point => point.join(' ')).join(' L');
        byId('trend-line').setAttribute('d', line);
        byId('trend-area').setAttribute('d', line + ' V50 H6 Z');
        byId('trend-end').setAttribute('cy', points.at(-1)[1]);
    }
    byId('snooze').addEventListener('click', () => {
        show('snoozed');
        byId('focus-action').focus({preventScroll: true});
    });
    byId('focus-action').addEventListener('click', () => show(scenes[current].next));
    show('dip');
}

function setupJunction() {
    const status = byId('rail-status');
    const reset = byId('rail-reset');
    const trains = ['express', 'freight'].map(id => ({
        car: byId(id), track: byId(id + '-track'), button: byId(id + '-first')
    }));
    function place({ car, track }, fraction) {
        const distance = fraction * track.getTotalLength();
        const { x, y } = track.getPointAtLength(distance);
        const ahead = track.getPointAtLength(distance + 1);
        const angle = Math.atan2(ahead.y - y, ahead.x - x) * 180 / Math.PI;
        car.setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`);
    }
    let frame;
    function run(order) {
        const train = trains[order[0]];
        status.textContent = train.button.textContent.trim() + ' crossing';
        const start = performance.now();
        function move(now) {
            const progress = motion.matches ? 1 : Math.min(1, Math.max(0, (now - start) / 1950));
            place(train, (1 - Math.cos(progress * Math.PI)) / 2);
            if (progress < 1) {
                frame = requestAnimationFrame(move);
            } else if (order.length > 1) {
                run(order.slice(1));
            } else {
                byId('rail').removeAttribute('data-busy');
                status.textContent = 'Both trains arrived';
            }
        }
        move(start);
    }
    trains.forEach(({button}, i) => button.addEventListener('click', () => {
        trains.forEach(t => { t.button.hidden = true; });
        reset.hidden = false;
        reset.focus({preventScroll: true});
        byId('rail').setAttribute('data-busy', '');
        run([i, 1 - i]);
    }));
    reset.addEventListener('click', () => {
        cancelAnimationFrame(frame);
        byId('rail').removeAttribute('data-busy');
        trains.forEach(train => { place(train, 0); train.button.hidden = false; });
        reset.hidden = true;
        status.textContent = 'Send first';
        trains[0].button.focus({preventScroll: true});
    });
}

function setupTabNotes() {
    const notes = [
        'Why does my code only work on Tuesdays?',
        'Check if I fixed that bug or just renamed it.',
        'A five-minute tutorial. It’s been two hours.'
    ];
    const tabs = [...document.querySelectorAll('.tab-strip button')];
    const action = byId('next-tab');
    let active = 0;
    function select(index) {
        active = index;
        const count = tabs.filter(tab => !tab.hidden).length;
        tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === active)));
        document.querySelector('#tab-note span').textContent = notes[index] ?? 'All clear. Enjoy it while it lasts.';
        byId('tab-count').textContent = count === 1 ? '1 tab open' : count + ' tabs open';
        action.querySelector('span').textContent = count ? 'Close tab' : 'Restore tabs';
        action.querySelector('i').className = count ? 'fas fa-xmark' : 'fas fa-rotate-left';
    }
    tabs.forEach((tab, index) => tab.addEventListener('click', () => select(index)));
    action.addEventListener('click', () => {
        if (active < 0) {
            tabs.forEach(tab => { tab.hidden = false; });
            select(0);
        } else {
            tabs[active].hidden = true;
            const next = tabs.findIndex((tab, i) => i > active && !tab.hidden);
            select(next >= 0 ? next : tabs.findIndex(tab => !tab.hidden));
        }
    });
}

setupJournal();
setupFlow();
setupJunction();
setupTabNotes();

const typing = document.getElementById('typing-text');
const roles = [typing.textContent, 'Applied AI Engineer', 'Product Builder', 'Hackathon Finalist'];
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
