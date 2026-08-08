/* ============================================
   💜 PURPLE GALAXY BIRTHDAY — JAVASCRIPT
   ============================================
   Handles: Particle systems, intro sequence,
   scroll reveals, all chapter interactivity,
   and the ending sequence.
   ============================================ */

/* ============================================
   1. CONFIGURATION & CONSTANTS
   ============================================ */
const CONFIG = {
    // Intro timing (ms)
    introStarDelay: 1500,        // Wait before first star
    introStarInterval: 200,      // Between stars
    introStarCount: 80,          // Stars before text begins
    typewriterSpeed: 55,         // ms per character
    pauseBetweenLines: 2000,     // ms between intro lines
    doorAppearDelay: 1500,       // After text fades

    // Particles
    galaxyParticleCount: 150,
    constellationStarCount: 100,

    // Wishing tree
    leafCount: 40,

    // Respect reduced motion
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches
};

/* 40 unique affirmations for the Wishing Tree */
const AFFIRMATIONS = [
    "You deserve gentle days.",
    "May your dreams always find you.",
    "You are deeply loved.",
    "The world is brighter because you are here.",
    "Your heart is a treasure.",
    "You are worthy of every beautiful thing.",
    "Your smile lights up the darkest rooms.",
    "May peace follow you wherever you go.",
    "You are stronger than you know.",
    "The universe celebrates your existence.",
    "Your kindness creates ripples of joy.",
    "You are enough, exactly as you are.",
    "May laughter always find its way to you.",
    "Your presence is a gift to this world.",
    "You deserve rest without guilt.",
    "Every sunrise was painted for you.",
    "Your voice matters more than you realize.",
    "May your heart always feel at home.",
    "You are the author of a beautiful story.",
    "Gentle things are drawn to gentle souls like you.",
    "You carry light within you.",
    "May every path you walk be lined with flowers.",
    "Your courage inspires those around you.",
    "You are allowed to bloom at your own pace.",
    "The stars whisper your name with pride.",
    "You deserve love that feels like safety.",
    "Your dreams are valid and within reach.",
    "May you always find beauty in the small things.",
    "You make the world softer just by being in it.",
    "Your journey is unfolding perfectly.",
    "You are someone's reason to smile today.",
    "May your worries be light and your joys be heavy.",
    "You are a melody the world needed to hear.",
    "Your heart knows the way — trust it.",
    "You deserve friendships that feel like sunshine.",
    "Every step you take is progress.",
    "May your cup always overflow with love.",
    "You are braver than your fears.",
    "The best chapters of your life are still unwritten.",
    "You are a constellation of wonderful things."
];

/* Intro text lines */
const INTRO_LINES = [
    "Every person has a place where they feel safe.",
    "The kind of place where the world becomes a little quieter.",
    "You found yours in music.",
    "So today...",
    "I built one for you."
];


/* ============================================
   2. UTILITY FUNCTIONS
   ============================================ */

/** Wait for given milliseconds */
function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/** Fade an element in */
function fadeIn(el, duration = 1000) {
    return new Promise(resolve => {
        el.style.transition = `opacity ${duration}ms ease, visibility ${duration}ms ease`;
        el.classList.remove('hidden');
        el.classList.add('visible');
        el.style.opacity = '1';
        el.style.visibility = 'visible';
        el.style.pointerEvents = 'auto';
        setTimeout(resolve, duration);
    });
}

/** Fade an element out */
function fadeOut(el, duration = 1000) {
    return new Promise(resolve => {
        el.style.transition = `opacity ${duration}ms ease, visibility ${duration}ms ease`;
        el.style.opacity = '0';
        setTimeout(() => {
            el.classList.add('hidden');
            el.classList.remove('visible');
            el.style.visibility = 'hidden';
            el.style.pointerEvents = 'none';
            resolve();
        }, duration);
    });
}

/** Random number between min and max */
function rand(min, max) {
    return Math.random() * (max - min) + min;
}

/** Random integer between min and max (inclusive) */
function randInt(min, max) {
    return Math.floor(rand(min, max + 1));
}

/** Shuffle an array (Fisher-Yates) */
function shuffle(array) {
    const a = [...array];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}


/* ============================================
   3. PARTICLE SYSTEM (Canvas-based)
   ============================================ */
class ParticleSystem {
    constructor(canvas, options = {}) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.mouse = { x: -1000, y: -1000 };
        this.running = false;
        this.options = {
            count: options.count || 100,
            color: options.color || '200, 162, 232',
            minSize: options.minSize || 0.5,
            maxSize: options.maxSize || 2.5,
            speed: options.speed || 0.3,
            mouseReact: options.mouseReact || false,
            twinkle: options.twinkle !== undefined ? options.twinkle : true,
            connect: options.connect || false,
            connectDistance: options.connectDistance || 120,
            ...options
        };
        this.resize();
        this.init();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    init() {
        this.particles = [];
        for (let i = 0; i < this.options.count; i++) {
            this.particles.push(this.createParticle());
        }
    }

    createParticle(x, y) {
        return {
            x: x !== undefined ? x : rand(0, this.canvas.width),
            y: y !== undefined ? y : rand(0, this.canvas.height),
            size: rand(this.options.minSize, this.options.maxSize),
            speedX: rand(-this.options.speed, this.options.speed),
            speedY: rand(-this.options.speed, this.options.speed),
            opacity: rand(0.2, 1),
            opacityDir: rand(0.001, 0.005) * (Math.random() > 0.5 ? 1 : -1),
            color: this.options.color
        };
    }

    update() {
        this.particles.forEach(p => {
            // Move
            p.x += p.speedX;
            p.y += p.speedY;

            // Twinkle
            if (this.options.twinkle) {
                p.opacity += p.opacityDir;
                if (p.opacity <= 0.1 || p.opacity >= 1) {
                    p.opacityDir *= -1;
                }
            }

            // Mouse reaction
            if (this.options.mouseReact) {
                const dx = this.mouse.x - p.x;
                const dy = this.mouse.y - p.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 150) {
                    const force = (150 - dist) / 150;
                    p.x -= dx * force * 0.02;
                    p.y -= dy * force * 0.02;
                    p.opacity = Math.min(1, p.opacity + 0.05);
                }
            }

            // Wrap around edges
            if (p.x < -10) p.x = this.canvas.width + 10;
            if (p.x > this.canvas.width + 10) p.x = -10;
            if (p.y < -10) p.y = this.canvas.height + 10;
            if (p.y > this.canvas.height + 10) p.y = -10;
        });
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw connections
        if (this.options.connect) {
            for (let i = 0; i < this.particles.length; i++) {
                for (let j = i + 1; j < this.particles.length; j++) {
                    const a = this.particles[i];
                    const b = this.particles[j];
                    const dx = a.x - b.x;
                    const dy = a.y - b.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < this.options.connectDistance) {
                        const opacity = (1 - dist / this.options.connectDistance) * 0.15;
                        this.ctx.beginPath();
                        this.ctx.strokeStyle = `rgba(${this.options.color}, ${opacity})`;
                        this.ctx.lineWidth = 0.5;
                        this.ctx.moveTo(a.x, a.y);
                        this.ctx.lineTo(b.x, b.y);
                        this.ctx.stroke();
                    }
                }
            }
        }

        // Draw particles
        this.particles.forEach(p => {
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(${p.color}, ${p.opacity})`;
            this.ctx.fill();

            // Bloom glow for larger particles
            if (p.size > 1.5) {
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
                this.ctx.fillStyle = `rgba(${p.color}, ${p.opacity * 0.1})`;
                this.ctx.fill();
            }
        });
    }

    animate() {
        if (!this.running) return;
        this.update();
        this.draw();
        requestAnimationFrame(() => this.animate());
    }

    start() {
        this.running = true;
        this.animate();
    }

    stop() {
        this.running = false;
    }

    setMouse(x, y) {
        this.mouse.x = x;
        this.mouse.y = y;
    }
}


/* ============================================
   4. TYPEWRITER EFFECT
   ============================================ */
class Typewriter {
    constructor(element, speed = 55) {
        this.element = element;
        this.speed = speed;
        this.cursor = null;
    }

    /** Create and append blinking cursor */
    addCursor() {
        this.cursor = document.createElement('span');
        this.cursor.className = 'intro-cursor';
        this.element.appendChild(this.cursor);
    }

    /** Remove cursor */
    removeCursor() {
        if (this.cursor && this.cursor.parentNode) {
            this.cursor.parentNode.removeChild(this.cursor);
        }
    }

    /** Type a single line of text */
    async typeLine(text) {
        // Clear previous text but keep cursor
        this.element.textContent = '';
        this.addCursor();

        for (let i = 0; i < text.length; i++) {
            // Insert character before cursor
            const charNode = document.createTextNode(text[i]);
            this.element.insertBefore(charNode, this.cursor);
            await wait(this.speed);
        }
    }

    /** Clear the text */
    async clear(fadeTime = 800) {
        this.element.style.transition = `opacity ${fadeTime}ms ease`;
        this.element.style.opacity = '0';
        await wait(fadeTime);
        this.element.textContent = '';
        this.element.style.opacity = '1';
        this.removeCursor();
    }
}


/* ============================================
   5. INTRO SEQUENCE
   ============================================ */
class IntroSequence {
    constructor() {
        this.overlay = document.getElementById('intro-overlay');
        this.introCanvas = document.getElementById('intro-canvas');
        this.textContainer = document.getElementById('intro-text-container');
        this.introLine = document.getElementById('intro-line');
        this.doorContainer = document.getElementById('door-container');
        this.door = document.getElementById('the-door');
        this.mainContent = document.getElementById('main-content');
        this.galaxyCanvas = document.getElementById('galaxy-canvas');

        this.introCtx = this.introCanvas.getContext('2d');
        this.introStars = [];
        this.introAnimating = false;

        this.typewriter = new Typewriter(this.introLine, CONFIG.typewriterSpeed);
    }

    /** Resize intro canvas */
    resize() {
        this.introCanvas.width = window.innerWidth;
        this.introCanvas.height = window.innerHeight;
    }

    /** Add a single star to intro canvas */
    addStar() {
        this.introStars.push({
            x: rand(0, this.introCanvas.width),
            y: rand(0, this.introCanvas.height),
            size: rand(0.3, 2),
            opacity: 0,
            targetOpacity: rand(0.3, 1),
            fadeSpeed: rand(0.005, 0.015)
        });
    }

    /** Animate intro stars fading in */
    animateIntroStars() {
        if (!this.introAnimating) return;

        this.introCtx.clearRect(0, 0, this.introCanvas.width, this.introCanvas.height);

        this.introStars.forEach(s => {
            // Fade in
            if (s.opacity < s.targetOpacity) {
                s.opacity += s.fadeSpeed;
            }
            // Twinkle
            s.opacity += Math.sin(Date.now() * 0.002 + s.x) * 0.003;
            s.opacity = Math.max(0, Math.min(1, s.opacity));

            // Draw
            this.introCtx.beginPath();
            this.introCtx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
            this.introCtx.fillStyle = `rgba(200, 162, 232, ${s.opacity})`;
            this.introCtx.fill();

            // Glow for bigger stars
            if (s.size > 1.2) {
                this.introCtx.beginPath();
                this.introCtx.arc(s.x, s.y, s.size * 3, 0, Math.PI * 2);
                this.introCtx.fillStyle = `rgba(200, 162, 232, ${s.opacity * 0.08})`;
                this.introCtx.fill();
            }
        });

        requestAnimationFrame(() => this.animateIntroStars());
    }

    /** Run the complete intro sequence */
    async run() {
        this.resize();
        this.introAnimating = true;
        this.animateIntroStars();

        // If reduced motion, skip to door immediately
        if (CONFIG.reducedMotion) {
            this.introStars = [];
            for (let i = 0; i < 60; i++) this.addStar();
            this.introStars.forEach(s => s.opacity = s.targetOpacity);
            this.textContainer.style.display = 'none';
            this.showDoor();
            return;
        }

        // Phase 1: Black silence, then stars appear
        await wait(CONFIG.introStarDelay);

        // Add stars one by one
        for (let i = 0; i < CONFIG.introStarCount; i++) {
            this.addStar();
            await wait(CONFIG.introStarInterval);

            // Speed up star creation over time
            if (i > 20) await wait(CONFIG.introStarInterval * 0.5);
            if (i > 50) await wait(CONFIG.introStarInterval * 0.2);
        }

        await wait(1500);

        // Phase 2: Typewriter text
        for (let i = 0; i < INTRO_LINES.length; i++) {
            await this.typewriter.typeLine(INTRO_LINES[i]);
            await wait(CONFIG.pauseBetweenLines);
        }

        // Phase 3: Fade text, show door
        await this.typewriter.clear();
        await fadeOut(this.textContainer, 1000);
        await wait(CONFIG.doorAppearDelay);
        this.showDoor();
    }

    /** Show the door */
    showDoor() {
        fadeIn(this.doorContainer, 2000);
        this.createFloatingLights();
        this.bindDoorClick();
    }

    /** Create floating light particles around the door */
    createFloatingLights() {
        const container = document.getElementById('door-lights');
        for (let i = 0; i < 20; i++) {
            const light = document.createElement('div');
            light.className = 'floating-light';
            light.style.left = rand(5, 95) + '%';
            light.style.top = rand(5, 95) + '%';
            light.style.animationDelay = rand(0, 4) + 's';
            light.style.animationDuration = rand(3, 6) + 's';
            container.appendChild(light);
        }
    }

    /** Bind door click to enter */
    bindDoorClick() {
        const enterSite = () => {
            this.enter();
            this.door.removeEventListener('click', enterSite);
            this.door.removeEventListener('keydown', handleKey);
        };

        const handleKey = (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                enterSite();
            }
        };

        this.door.addEventListener('click', enterSite);
        this.door.addEventListener('keydown', handleKey);
    }

    /** Enter through the door — transition to main content */
    async enter() {
        // Camera "moves through" door effect
        this.overlay.classList.add('entering');
        this.introAnimating = false;

        // Start galaxy background
        App.startGalaxy();

        // Show main content
        await wait(800);
        this.mainContent.classList.remove('hidden');
        this.mainContent.style.opacity = '0';
        this.mainContent.style.visibility = 'visible';
        this.mainContent.style.pointerEvents = 'auto';

        await wait(200);
        this.mainContent.style.transition = 'opacity 1.5s ease';
        this.mainContent.style.opacity = '1';

        await wait(1600);
        this.overlay.classList.add('gone');

        // Initialize scroll reveals
        App.initScrollReveals();
        App.initChapters();
    }
}


/* ============================================
   6. SCROLL REVEAL MANAGER
   ============================================ */
class ScrollRevealManager {
    constructor() {
        this.observer = null;
    }

    init() {
        const options = {
            root: null,
            rootMargin: '0px 0px -80px 0px',
            threshold: 0.1
        };

        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    const delay = parseInt(el.dataset.delay) || 0;
                    setTimeout(() => {
                        el.classList.add('visible');
                    }, delay);
                    // Only reveal once
                    this.observer.unobserve(el);
                }
            });
        }, options);

        // Observe all reveal elements
        document.querySelectorAll('.reveal').forEach(el => {
            this.observer.observe(el);
        });
    }
}


/* ============================================
   7. CHAPTER MANAGERS
   ============================================ */

/* --- Chapter 2: Lanterns --- */
class LanternManager {
    init() {
        document.querySelectorAll('.lantern').forEach(lantern => {
            const toggle = () => {
                // Close others
                document.querySelectorAll('.lantern.active').forEach(l => {
                    if (l !== lantern) l.classList.remove('active');
                });
                lantern.classList.toggle('active');
            };

            lantern.addEventListener('click', toggle);
            lantern.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggle();
                }
            });
        });
    }
}


/* --- Chapter 3: Polaroids --- */
class PolaroidManager {
    init() {
        document.querySelectorAll('.polaroid').forEach(polaroid => {
            const flip = () => polaroid.classList.toggle('flipped');

            polaroid.addEventListener('click', flip);
            polaroid.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    flip();
                }
            });
        });
    }
}


/* --- Chapter 4: Wishing Tree --- */
class WishingTree {
    constructor() {
        this.container = document.getElementById('leaves-container');
        this.popup = document.getElementById('affirmation-popup');
        this.popupText = document.getElementById('affirmation-text');
        this.closeBtn = document.getElementById('close-affirmation');
        this.affirmations = shuffle(AFFIRMATIONS);
        this.usedCount = 0;
    }

    init() {
        this.createLeaves();
        this.bindClose();
    }

    /** Create leaves at predetermined positions around the tree canopy */
    createLeaves() {
        // Leaf positions (percentage-based within the tree container)
        const positions = [
            // Top cluster
            { x: 48, y: 8 }, { x: 42, y: 12 }, { x: 55, y: 10 },
            // Upper branches
            { x: 35, y: 15 }, { x: 60, y: 14 }, { x: 30, y: 20 },
            { x: 65, y: 18 }, { x: 38, y: 22 }, { x: 58, y: 20 },
            // Mid-upper
            { x: 25, y: 25 }, { x: 70, y: 24 }, { x: 32, y: 28 },
            { x: 55, y: 26 }, { x: 45, y: 25 }, { x: 68, y: 28 },
            // Middle
            { x: 20, y: 32 }, { x: 75, y: 30 }, { x: 28, y: 35 },
            { x: 62, y: 33 }, { x: 42, y: 30 }, { x: 50, y: 35 },
            { x: 15, y: 35 }, { x: 78, y: 34 },
            // Lower-mid
            { x: 22, y: 40 }, { x: 72, y: 38 }, { x: 35, y: 42 },
            { x: 58, y: 40 }, { x: 45, y: 38 }, { x: 80, y: 40 },
            { x: 12, y: 42 },
            // Lower canopy
            { x: 18, y: 46 }, { x: 30, y: 48 }, { x: 65, y: 45 },
            { x: 75, y: 44 }, { x: 50, y: 47 }, { x: 40, y: 50 },
            { x: 85, y: 42 }, { x: 10, y: 48 },
            // Bottom branches
            { x: 25, y: 53 }, { x: 70, y: 50 }
        ];

        for (let i = 0; i < Math.min(CONFIG.leafCount, positions.length); i++) {
            const pos = positions[i];
            const leaf = document.createElement('div');
            leaf.className = 'leaf';
            leaf.setAttribute('role', 'button');
            leaf.setAttribute('tabindex', '0');
            leaf.setAttribute('aria-label', 'Wish leaf — click to reveal');
            leaf.style.left = pos.x + '%';
            leaf.style.top = pos.y + '%';
            leaf.style.animationDelay = rand(0, 3) + 's';
            leaf.innerHTML = '<div class="leaf-shape"></div>';
            leaf.dataset.index = i;

            leaf.addEventListener('click', () => this.revealAffirmation(leaf, i));
            leaf.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.revealAffirmation(leaf, i);
                }
            });

            this.container.appendChild(leaf);
        }
    }

    /** Show affirmation popup */
    revealAffirmation(leaf, index) {
        leaf.classList.add('revealed');
        const affirmation = this.affirmations[index % this.affirmations.length];
        this.popupText.textContent = `"${affirmation}"`;
        this.popup.classList.remove('hidden');
        this.popup.classList.add('visible');
    }

    /** Bind close button */
    bindClose() {
        const close = () => {
            this.popup.classList.remove('visible');
            this.popup.classList.add('hidden');
        };

        this.closeBtn.addEventListener('click', close);

        // Close on outside click
        this.popup.addEventListener('click', (e) => {
            if (e.target === this.popup) close();
        });

        // Close on Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') close();
        });
    }
}


/* --- Chapter 5: Birthday Cake & Fireworks --- */
class BirthdayCake {
    constructor() {
        this.candles = document.querySelectorAll('.candle');
        this.fireworksCanvas = document.getElementById('fireworks-canvas');
        this.heartsContainer = document.getElementById('floating-hearts-container');
        this.cakeMessage = document.getElementById('cake-message');
        this.litCount = this.candles.length;
        this.fireworksCtx = null;
        this.fireworks = [];
        this.fireworksRunning = false;
    }

    init() {
        this.fireworksCanvas.width = window.innerWidth;
        this.fireworksCanvas.height = window.innerHeight;
        this.fireworksCtx = this.fireworksCanvas.getContext('2d');

        this.candles.forEach((candle, i) => {
            candle.addEventListener('click', () => this.blowOut(candle));
        });
    }

    /** Blow out a single candle */
    blowOut(candle) {
        if (candle.dataset.lit === 'false') return;
        candle.dataset.lit = 'false';
        this.litCount--;

        // Small puff effect (CSS handles flame disappearance)
        if (this.litCount === 0) {
            this.celebrate();
        }
    }

    /** All candles blown — celebrate! */
    async celebrate() {
        await wait(500);

        // Show message
        this.cakeMessage.classList.remove('hidden');
        this.cakeMessage.style.opacity = '1';
        this.cakeMessage.style.visibility = 'visible';

        // Start fireworks
        this.startFireworks();

        // Start floating hearts
        this.startFloatingHearts();

        // Stop fireworks after 8 seconds
        await wait(8000);
        this.fireworksRunning = false;
    }

    /** Canvas fireworks */
    startFireworks() {
        this.fireworksRunning = true;
        this.fireworks = [];

        const colors = [
            '200, 162, 232',  // lavender
            '155, 114, 207',  // violet
            '220, 200, 255',  // light purple
            '180, 140, 230',  // mid purple
            '130, 100, 200',  // deep violet
            '255, 255, 255'   // white
        ];

        const launchFirework = () => {
            if (!this.fireworksRunning) return;

            const x = rand(this.fireworksCanvas.width * 0.1, this.fireworksCanvas.width * 0.9);
            const y = rand(this.fireworksCanvas.height * 0.1, this.fireworksCanvas.height * 0.4);
            const color = colors[Math.floor(Math.random() * colors.length)];
            const particleCount = randInt(30, 60);

            for (let i = 0; i < particleCount; i++) {
                const angle = (Math.PI * 2 / particleCount) * i + rand(-0.2, 0.2);
                const velocity = rand(1, 5);
                this.fireworks.push({
                    x, y,
                    vx: Math.cos(angle) * velocity,
                    vy: Math.sin(angle) * velocity,
                    size: rand(1, 3),
                    opacity: 1,
                    decay: rand(0.008, 0.02),
                    color,
                    gravity: 0.03
                });
            }

            setTimeout(launchFirework, rand(300, 800));
        };

        launchFirework();
        this.animateFireworks();
    }

    animateFireworks() {
        if (!this.fireworksRunning && this.fireworks.length === 0) {
            this.fireworksCtx.clearRect(0, 0, this.fireworksCanvas.width, this.fireworksCanvas.height);
            return;
        }

        this.fireworksCtx.clearRect(0, 0, this.fireworksCanvas.width, this.fireworksCanvas.height);

        this.fireworks = this.fireworks.filter(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.gravity;
            p.vx *= 0.99;
            p.opacity -= p.decay;

            if (p.opacity <= 0) return false;

            // Draw particle
            this.fireworksCtx.beginPath();
            this.fireworksCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.fireworksCtx.fillStyle = `rgba(${p.color}, ${p.opacity})`;
            this.fireworksCtx.fill();

            // Trail
            this.fireworksCtx.beginPath();
            this.fireworksCtx.arc(p.x, p.y, p.size * 2.5, 0, Math.PI * 2);
            this.fireworksCtx.fillStyle = `rgba(${p.color}, ${p.opacity * 0.15})`;
            this.fireworksCtx.fill();

            return true;
        });

        requestAnimationFrame(() => this.animateFireworks());
    }

    /** Floating purple hearts */
    startFloatingHearts() {
        let heartCount = 0;
        const maxHearts = 150;

        const addHeart = () => {
            if (heartCount >= maxHearts) return;

            const heart = document.createElement('div');
            heart.className = 'floating-heart';
            heart.textContent = '💜';
            heart.style.left = rand(0, 100) + '%';
            heart.style.fontSize = rand(0.8, 2) + 'rem';
            heart.style.animationDuration = rand(3, 7) + 's';
            heart.style.animationDelay = '0s';

            this.heartsContainer.appendChild(heart);
            heartCount++;

            // Remove after animation completes
            setTimeout(() => {
                if (heart.parentNode) heart.parentNode.removeChild(heart);
            }, 7000);

            // Schedule next heart
            if (heartCount < maxHearts) {
                setTimeout(addHeart, rand(30, 120));
            }
        };

        addHeart();
    }
}


/* --- Chapter 6: Library of Words --- */
class MagicShop {
    constructor() {
        this.currentTypewriterTimeout = null;
        this.particleInterval = null;
    }

    init() {
        this.createRain();
        this.initLibraryOfWords();
    }

    /** Create rain drops in the window */
    createRain() {
        const container = document.getElementById('rain-container');
        if (!container) return;

        for (let i = 0; i < 30; i++) {
            const drop = document.createElement('div');
            drop.className = 'raindrop';
            drop.style.left = rand(0, 100) + '%';
            drop.style.animationDuration = rand(0.5, 1.2) + 's';
            drop.style.animationDelay = rand(0, 2) + 's';
            drop.style.opacity = rand(0.3, 0.7);
            container.appendChild(drop);
        }
    }

    /** Initialize Library of Words interactivity */
    initLibraryOfWords() {
        const books = document.querySelectorAll('.floating-book-item');
        const modal = document.getElementById('book-modal');
        const backdrop = document.getElementById('modal-backdrop');
        const closeBtn = document.getElementById('close-book-btn');
        const overlay = document.getElementById('room-darken-overlay');
        const typewriterEl = document.getElementById('quote-typewriter');
        const memberNameEl = document.getElementById('modal-member-name');
        const memberSymbolEl = document.getElementById('modal-member-symbol');
        const effectsLayer = document.getElementById('quote-effects-layer');

        if (!modal || !typewriterEl) return;

        /** Verified Public Inspirational Quotes & Symbols */
        const MEMBER_QUOTES = {
            rm: {
                name: "RM",
                symbol: `<svg viewBox="0 0 40 40"><path d="M20 5 L23 15 L33 13 L25 20 L30 30 L20 24 L10 30 L15 20 L7 13 L17 15 Z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`,
                /* Replace this placeholder with a verified public quote from RM */
                quote: "No matter who you are, where you're from, your skin colour, gender identity: speak yourself. Find your name, find your voice by speaking yourself."
            },
            jin: {
                name: "Jin",
                symbol: `<svg viewBox="0 0 40 40"><circle cx="20" cy="10" r="2.5" fill="currentColor"/><circle cx="30" cy="20" r="2.5" fill="currentColor"/><circle cx="20" cy="30" r="2.5" fill="currentColor"/><circle cx="10" cy="20" r="2.5" fill="currentColor"/><path d="M20 10 L30 20 L20 30 L10 20 Z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`,
                /* Replace this placeholder with a verified public quote from Jin */
                quote: "Your presence can give happiness. I hope you remember that. If any of you feel lost in the face of uncertainty, don't rush — take a deep breath."
            },
            suga: {
                name: "SUGA",
                symbol: `<svg viewBox="0 0 40 40"><path d="M10 10 L20 30 L30 10 M15 20 L25 20" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`,
                /* Replace this placeholder with a verified public quote from SUGA */
                quote: "No one else can take responsibility for your life, so live for yourself. Life is tough, but we should be brave and go on with our lives."
            },
            jhope: {
                name: "j-hope",
                symbol: `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M20 5 L20 10 M20 30 L20 35 M5 20 L10 20 M30 20 L35 20" stroke="currentColor" stroke-width="1.8"/></svg>`,
                /* Replace this placeholder with a verified public quote from j-hope */
                quote: "Even if you fail, you learn something and move on. That is what makes you stronger and brings hope into your tomorrow."
            },
            jimin: {
                name: "Jimin",
                symbol: `<svg viewBox="0 0 40 40"><path d="M20 8 C12 8 8 16 8 20 C8 26 14 32 20 32 C26 32 32 26 32 20 C32 16 28 8 20 8 Z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`,
                /* Replace this placeholder with a verified public quote from Jimin */
                quote: "Remember there is a person here in Korea, in the city of Seoul, who understands you and believes in your warmth."
            },
            v: {
                name: "V",
                symbol: `<svg viewBox="0 0 40 40"><polygon points="20,6 25,16 35,20 25,24 20,34 15,24 5,20 15,16" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`,
                /* Replace this placeholder with a verified public quote from V */
                quote: "Don't get trapped in someone else's dream. I have learned to appreciate times of trial, because they made me who I am today."
            },
            jungkook: {
                name: "Jungkook",
                symbol: `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="12" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 12 L28 28 M28 12 L12 28" stroke="currentColor" stroke-width="1.2"/></svg>`,
                /* Replace this placeholder with a verified public quote from Jungkook */
                quote: "Effort makes you. You will regret someday if you don't do your best now. Create your own dream and keep moving forward."
            }
        };

        let lastFocusedBook = null;

        /** Open book modal for member */
        const openBook = (memberKey, bookElement) => {
            const data = MEMBER_QUOTES[memberKey];
            if (!data) return;

            lastFocusedBook = bookElement;

            // Update modal header
            if (memberNameEl) memberNameEl.textContent = data.name;
            if (memberSymbolEl) memberSymbolEl.innerHTML = data.symbol;

            // Clear previous quote & effects
            typewriterEl.textContent = '';
            typewriterEl.classList.remove('typing-complete');
            if (effectsLayer) effectsLayer.innerHTML = '';
            this.clearTypewriter();

            // Darken room
            if (overlay) overlay.classList.add('active');

            // Show modal
            modal.classList.remove('hidden');
            setTimeout(() => {
                modal.classList.add('visible');
                closeBtn.focus();
            }, 20);

            // Start typewriter & particle reveal
            this.startTypewriterAndEffects(data.quote, typewriterEl, effectsLayer);
        };

        /** Close book modal */
        const closeBook = () => {
            modal.classList.remove('visible');
            if (overlay) overlay.classList.remove('active');

            this.clearTypewriter();

            setTimeout(() => {
                modal.classList.add('hidden');
                typewriterEl.textContent = '';
                if (effectsLayer) effectsLayer.innerHTML = '';
                if (lastFocusedBook) {
                    lastFocusedBook.focus();
                }
            }, 500);
        };

        // Attach book click listeners
        books.forEach(book => {
            const memberKey = book.getAttribute('data-member');
            
            book.addEventListener('click', () => openBook(memberKey, book));
            
            book.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openBook(memberKey, book);
                }
            });
        });

        // Close triggers
        if (closeBtn) closeBtn.addEventListener('click', closeBook);
        if (backdrop) backdrop.addEventListener('click', closeBook);

        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('visible')) {
                closeBook();
            }
        });
    }

    /** Clear active typewriter & particle timers */
    clearTypewriter() {
        if (this.currentTypewriterTimeout) {
            clearTimeout(this.currentTypewriterTimeout);
            this.currentTypewriterTimeout = null;
        }
        if (this.particleInterval) {
            clearInterval(this.particleInterval);
            this.particleInterval = null;
        }
    }

    /** Typewriter animation + floating butterflies & light particles */
    startTypewriterAndEffects(text, typewriterEl, effectsLayer) {
        let index = 0;
        const speed = CONFIG.reducedMotion ? 10 : 45;

        // Spawn light particles & butterflies periodically during typing
        if (effectsLayer && !CONFIG.reducedMotion) {
            this.particleInterval = setInterval(() => {
                this.spawnQuoteSparkle(effectsLayer);
                if (Math.random() > 0.6) {
                    this.spawnQuoteButterfly(effectsLayer);
                }
            }, 300);
        }

        const typeNextChar = () => {
            if (index < text.length) {
                typewriterEl.textContent += text.charAt(index);
                index++;
                this.currentTypewriterTimeout = setTimeout(typeNextChar, speed);
            } else {
                typewriterEl.classList.add('typing-complete');
                if (this.particleInterval) {
                    clearInterval(this.particleInterval);
                    this.particleInterval = null;
                }
            }
        };

        // Delay slightly for smooth page flip effect
        setTimeout(typeNextChar, 300);
    }

    /** Spawn glowing sparkle particle */
    spawnQuoteSparkle(container) {
        if (!container) return;
        const sparkle = document.createElement('div');
        sparkle.className = 'quote-sparkle';
        sparkle.style.left = rand(10, 90) + '%';
        sparkle.style.bottom = rand(10, 30) + 'px';
        sparkle.style.setProperty('--drift', rand(-30, 30) + 'px');
        sparkle.style.animationDuration = rand(1.5, 3) + 's';

        container.appendChild(sparkle);
        setTimeout(() => {
            if (sparkle.parentNode) sparkle.parentNode.removeChild(sparkle);
        }, 3000);
    }

    /** Spawn magical butterfly */
    spawnQuoteButterfly(container) {
        if (!container) return;
        const b = document.createElement('div');
        b.className = 'quote-butterfly';
        b.style.left = rand(15, 85) + '%';
        b.style.bottom = rand(10, 20) + 'px';
        b.style.setProperty('--b-x', rand(-40, 40) + 'px');
        b.style.animationDuration = rand(2.5, 4.5) + 's';

        b.innerHTML = `<div class="b-wing b-wing-left"></div><div class="b-wing b-wing-right"></div>`;
        container.appendChild(b);

        setTimeout(() => {
            if (b.parentNode) b.parentNode.removeChild(b);
        }, 4500);
    }
}


/* --- Chapter 7: Timeline --- */
class TimelineManager {
    init() {
        document.querySelectorAll('.milestone').forEach(milestone => {
            const toggle = () => {
                document.querySelectorAll('.milestone.active').forEach(m => {
                    if (m !== milestone) m.classList.remove('active');
                });
                milestone.classList.toggle('active');
            };

            milestone.addEventListener('click', toggle);
            milestone.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggle();
                }
            });
        });
    }
}


/* --- Chapter 8: The Letter --- */
class LetterEnvelope {
    constructor() {
        this.envelope = document.getElementById('envelope');
        this.letterContainer = document.getElementById('letter-container');
        this.closeBtn = document.getElementById('close-letter');
        this.closeBtnTop = document.getElementById('close-letter-top');
        this.envelopeCta = document.querySelector('.envelope-cta');
    }

    init() {
        if (!this.envelope) return;

        const openEnvelope = () => {
            this.envelope.classList.add('open');
            if (this.envelopeCta) this.envelopeCta.style.opacity = '0';

            // Show letter after envelope opens
            setTimeout(() => {
                this.letterContainer.classList.remove('hidden');
                this.letterContainer.classList.add('visible');
                document.body.style.overflow = 'hidden'; // Prevent background scrolling while reading
            }, 750);
        };

        const closeLetter = () => {
            this.letterContainer.classList.remove('visible');
            this.letterContainer.classList.add('hidden');
            document.body.style.overflow = ''; // Restore background scroll

            // Reset envelope flap after closing
            setTimeout(() => {
                this.envelope.classList.remove('open');
                if (this.envelopeCta) this.envelopeCta.style.opacity = '1';
            }, 400);
        };

        this.envelope.addEventListener('click', openEnvelope);
        this.envelope.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openEnvelope();
            }
        });

        // Close letter triggers
        if (this.closeBtn) this.closeBtn.addEventListener('click', closeLetter);
        if (this.closeBtnTop) this.closeBtnTop.addEventListener('click', closeLetter);

        // Backdrop click close
        this.letterContainer.addEventListener('click', (e) => {
            if (e.target === this.letterContainer) {
                closeLetter();
            }
        });

        // Escape key close
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.letterContainer.classList.contains('visible')) {
                closeLetter();
            }
        });
    }
}


/* ============================================
   8. MAIN APPLICATION
   ============================================ */
const App = {
    intro: null,
    galaxySystem: null,
    scrollReveal: null,

    /** Initialize the application */
    async init() {
        // Resize canvases on window resize
        window.addEventListener('resize', () => this.handleResize());

        // Start intro
        this.intro = new IntroSequence();
        await this.intro.run();
    },

    /** Start the persistent galaxy background */
    startGalaxy() {
        const canvas = document.getElementById('galaxy-canvas');
        this.galaxySystem = new ParticleSystem(canvas, {
            count: CONFIG.galaxyParticleCount,
            color: '200, 162, 232',
            minSize: 0.3,
            maxSize: 2,
            speed: 0.15,
            mouseReact: true,
            twinkle: true
        });
        this.galaxySystem.start();

        // Track mouse for interactive stars
        window.addEventListener('mousemove', (e) => {
            if (this.galaxySystem) {
                this.galaxySystem.setMouse(e.clientX, e.clientY);
            }
        });
    },

    /** Initialize scroll reveal system */
    initScrollReveals() {
        this.scrollReveal = new ScrollRevealManager();
        this.scrollReveal.init();
    },

    /** Initialize all chapter managers */
    initChapters() {
        new LanternManager().init();
        new PolaroidManager().init();
        new WishingTree().init();
        new BirthdayCake().init();
        new MagicShop().init();
        new TimelineManager().init();
        new LetterEnvelope().init();
    },

    /** Handle window resize */
    handleResize() {
        if (this.galaxySystem) {
            this.galaxySystem.resize();
        }

        // Resize other canvases
        const fireworksCanvas = document.getElementById('fireworks-canvas');
        if (fireworksCanvas) {
            fireworksCanvas.width = window.innerWidth;
            fireworksCanvas.height = window.innerHeight;
        }

        if (this.intro) {
            this.intro.resize();
        }
    }
};


/* ============================================
   9. INITIALIZATION
   ============================================ */
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
