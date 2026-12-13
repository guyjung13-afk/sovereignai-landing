(function () {
    'use strict';

    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Contact links: build the address at runtime so it never appears in the
    // HTML source for scrapers. Without JS, the markup href (the briefing form) stays.
    var mailAddr = ['guy', 'sovereignai.llc'].join('@');
    document.querySelectorAll('a[data-mail]').forEach(function (a) {
        a.href = 'mailto:' + mailAddr;
        if (a.hasAttribute('data-mail-show')) a.textContent = mailAddr;
    });

    // Mobile nav
    var toggle = document.querySelector('.nav-toggle');
    var links = document.querySelector('.nav-links');
    if (toggle && links) {
        toggle.addEventListener('click', function () {
            var open = links.classList.toggle('open');
            toggle.setAttribute('aria-expanded', open);
        });
        links.querySelectorAll('a').forEach(function (a) {
            a.addEventListener('click', function () {
                links.classList.remove('open');
                toggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // Resonant dot field is a static CSS background now (see #resonant-field in citadel.css).
    // Hero content paints on the first frame; the entrance fade is pure CSS.
    var hero = document.getElementById('hero-section');

    // Hero-only data rain (matrix trail). Starts after load so it never competes with
    // first paint, draws ~14 steps/s on animation frames, and fully stops (no timer
    // left running) while the hero is off-screen or the tab is hidden. The off-screen state
    // also pauses the sigil's CSS loops via .is-offscreen.
    (function initDataRain() {
        var rain = document.getElementById('data-rain');
        if (!rain || !hero) return;

        var saveData = navigator.connection && navigator.connection.saveData;
        if (reducedMotion || saveData) {
            rain.style.display = 'none';
            return;
        }

        var ctx = rain.getContext('2d');
        if (!ctx) return;

        var chars = '01SOVEREIGNAIAIRGAPPRIVACYLOCALENCLAVEVAULTSPIRECITADEL'.split('');
        var fontSize = 13;
        var stepMs = 70;
        var drops = [];
        var rafId = 0;
        var timerId = 0;
        var heroVisible = true;
        var cssW = 1;
        var cssH = 1;
        var heroH = 1;

        function bleedPx() {
            // Match CSS: min(48vh, 460px) so glyphs keep falling past the hero line
            return Math.min(Math.floor(window.innerHeight * 0.48), 460);
        }

        function sizeCanvas() {
            var rect = hero.getBoundingClientRect();
            cssW = Math.max(1, Math.floor(rect.width));
            heroH = Math.max(1, Math.floor(rect.height));
            cssH = heroH + bleedPx();
            // 13px glyphs at 40% alpha under a mask: 1.5x is visually identical to 3x and
            // a fraction of the fill cost on phones.
            var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            rain.width = Math.floor(cssW * dpr);
            rain.height = Math.floor(cssH * dpr);
            rain.style.width = cssW + 'px';
            rain.style.height = cssH + 'px';
            // Resizing resets context state, so set transform and font here, once.
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.font = fontSize + 'px "JetBrains Mono", ui-monospace, monospace';

            var columns = Math.floor(cssW / fontSize);
            // Stagger start rows so the first seconds read as rain, not a single falling line
            var rows = Math.ceil(heroH / fontSize);
            drops = [];
            for (var c = 0; c < Math.max(1, columns); c++) {
                drops.push(Math.floor((Math.random() * 0.9 - 0.5) * rows));
            }
            // Seed trail so first frames are not empty
            ctx.fillStyle = 'rgba(9, 9, 11, 1)';
            ctx.fillRect(0, 0, cssW, cssH);
        }

        function step() {
            // Soft trail fade (site bg zinc)
            ctx.fillStyle = 'rgba(9, 9, 11, 0.15)';
            ctx.fillRect(0, 0, cssW, cssH);
            // Brand gold, lower opacity — less prominent
            ctx.fillStyle = 'rgba(212, 175, 55, 0.4)';

            for (var i = 0; i < drops.length; i++) {
                var y = drops[i] * fontSize;
                // Past hero edge: skip most glyphs so the mask isn't fighting dense rain
                if (y > heroH && Math.random() > 0.35) {
                    drops[i]++;
                    if (y > cssH && Math.random() > 0.96) drops[i] = 0;
                    continue;
                }
                ctx.fillText(chars[(Math.random() * chars.length) | 0], i * fontSize, y);
                if (y > cssH && Math.random() > 0.985) drops[i] = 0;
                drops[i]++;
            }
        }

        // A timer wakes the loop ~14x/s and the draw lands on the next frame. Cheaper than
        // a 60 Hz requestAnimationFrame loop that skips most frames.
        function frame() {
            rafId = 0;
            step();
            timerId = window.setTimeout(queue, stepMs);
        }

        function queue() {
            timerId = 0;
            rafId = requestAnimationFrame(frame);
        }

        function sync() {
            var run = heroVisible && !document.hidden;
            hero.classList.toggle('is-offscreen', !run);
            if (run && !rafId && !timerId) {
                queue();
            } else if (!run) {
                if (rafId) cancelAnimationFrame(rafId);
                if (timerId) clearTimeout(timerId);
                rafId = 0;
                timerId = 0;
            }
        }

        function start() {
            sizeCanvas();
            sync();

            var resizeTimer = 0;
            var lastW = window.innerWidth;
            window.addEventListener('resize', function () {
                // Mobile URL-bar show/hide fires height-only resizes; ignore those.
                if (window.innerWidth === lastW) return;
                lastW = window.innerWidth;
                if (resizeTimer) clearTimeout(resizeTimer);
                resizeTimer = window.setTimeout(sizeCanvas, 150);
            });

            document.addEventListener('visibilitychange', sync);

            if ('IntersectionObserver' in window) {
                new IntersectionObserver(function (entries) {
                    heroVisible = !!(entries[0] && entries[0].isIntersecting);
                    sync();
                }, { threshold: 0.05 }).observe(hero);
            }
        }

        function startIdle() {
            if ('requestIdleCallback' in window) {
                window.requestIdleCallback(start, { timeout: 1500 });
            } else {
                window.setTimeout(start, 200);
            }
        }

        if (document.readyState === 'complete') {
            startIdle();
        } else {
            window.addEventListener('load', startIdle);
        }
    })();

    // Sigil scroll parallax (on inner stage so CSS layer animations keep running)
    var sigilParallax = document.getElementById('hero-sigil-parallax') || document.getElementById('hero-sigil');
    if (sigilParallax && !reducedMotion) {
        var sigilRaf = 0;
        window.addEventListener('scroll', function () {
            if (sigilRaf) return;
            sigilRaf = requestAnimationFrame(function () {
                var y = window.scrollY || 0;
                var rot = y * 0.045;
                var lift = Math.min(y * 0.04, 28);
                sigilParallax.style.transform =
                    'translate3d(0,' + (-lift) + 'px,0) rotate(' + rot + 'deg)';
                sigilRaf = 0;
            });
        }, { passive: true });
    }

    // Scramble text (once per heading on scroll-in).
    // Fail-safe: always restore original text; never leave garbage mid-string.
    document.querySelectorAll('.scramble-target').forEach(function (target) {
        var originalText = (target.textContent || '').replace(/\s+/g, ' ').trim();
        if (!originalText) return;
        target.setAttribute('data-scramble-original', originalText);

        function restore() {
            target.textContent = originalText;
        }

        if (reducedMotion) {
            restore();
            return;
        }

        // Prefer glyphs that do not look like broken markup (avoid \ / [ ] { })
        var scrambleChars = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#@$%*+=';
        var totalFrames = 10;
        var frameMs = 26;
        var hasScrambled = false;
        var timer = 0;
        var failSafe = 0;

        function runScramble(frame) {
            if (frame >= totalFrames) {
                restore();
                if (failSafe) {
                    clearTimeout(failSafe);
                    failSafe = 0;
                }
                return;
            }

            var settled = Math.floor((frame / totalFrames) * originalText.length);
            var out = '';
            for (var i = 0; i < originalText.length; i++) {
                var ch = originalText.charAt(i);
                if (ch === ' ' || ch === '\u00a0' || ch === '-' || ch === '\u2014' || ch === '\u2013') {
                    out += ch;
                } else if (i < settled) {
                    out += ch;
                } else {
                    out += scrambleChars.charAt(Math.floor(Math.random() * scrambleChars.length));
                }
            }
            target.textContent = out;
            timer = window.setTimeout(function () {
                runScramble(frame + 1);
            }, frameMs);
        }

        var scrambleObserver = new IntersectionObserver(function (entries) {
            if (!entries[0] || !entries[0].isIntersecting || hasScrambled) return;
            hasScrambled = true;
            scrambleObserver.disconnect();

            // Absolute fail-safe: never leave scrambled text longer than ~1s
            failSafe = window.setTimeout(restore, totalFrames * frameMs + 400);
            runScramble(0);
        }, { threshold: 0.2, rootMargin: '0px 0px -5% 0px' });

        scrambleObserver.observe(target);

        // If tab sleeps mid-animation, restore immediately
        document.addEventListener('visibilitychange', function () {
            if (document.hidden) {
                if (timer) clearTimeout(timer);
                if (failSafe) clearTimeout(failSafe);
                restore();
            }
        });
    });

    // Briefing form: AJAX submit to FormSubmit.
    // Lives here (not inline) so the CSP can keep script-src 'self' with no 'unsafe-inline'.
    var briefingForm = document.getElementById('briefing-form');
    var formSuccess = document.getElementById('form-success');
    var formError = document.getElementById('form-error');
    if (briefingForm && window.fetch && window.FormData) {
        briefingForm.addEventListener('submit', function (e) {
            e.preventDefault();
            var btn = briefingForm.querySelector('button[type="submit"]');
            var label = btn ? btn.querySelector('.btn-text') : null;
            var originalLabel = label ? label.textContent : (btn ? btn.textContent : '');
            if (btn) {
                btn.disabled = true;
                btn.setAttribute('aria-busy', 'true');
                if (label) label.textContent = 'Sending...';
                else btn.textContent = 'Sending...';
            }

            function fail() {
                if (formError) formError.classList.remove('hidden');
                if (formSuccess) formSuccess.classList.add('hidden');
                if (btn) {
                    btn.disabled = false;
                    btn.removeAttribute('aria-busy');
                    if (label) label.textContent = originalLabel;
                    else btn.textContent = originalLabel;
                }
            }

            fetch(briefingForm.action, {
                method: 'POST',
                body: new FormData(briefingForm),
                headers: { 'Accept': 'application/json' }
            }).then(function (res) {
                return res.json().catch(function () { return {}; }).then(function (json) {
                    if (res.ok && (json.success === true || json.success === 'true')) {
                        briefingForm.reset();
                        briefingForm.classList.add('hidden');
                        if (formSuccess) formSuccess.classList.remove('hidden');
                        if (formError) formError.classList.add('hidden');
                    } else {
                        fail();
                    }
                });
            }).catch(fail);
        });
    }

})();
