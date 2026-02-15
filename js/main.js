/* ============================
   Navigation & Slide Management
   ============================ */
const slides = document.querySelectorAll('.slide');
const totalSlides = slides.length;
let current = 1;

const progressFill = document.querySelector('.progress-fill');
const counter = document.querySelector('.slide-counter');
const prevBtn = document.querySelector('.prev-btn');
const nextBtn = document.querySelector('.next-btn');

function isMobile() {
    return window.innerWidth <= 768;
}

// Slides that act as scroll gates on mobile (1-indexed)
const gatedSlideNumbers = [1, 4, 5];

function go(n) {
    if (n < 1 || n > totalSlides) return;
    current = n;

    // On mobile, unlock the current gated slide (if any) and scroll to target
    if (isMobile()) {
        // Unlock all gated slides up to and including the one we're leaving
        gatedSlideNumbers.forEach(gateNum => {
            if (gateNum < n) {
                slides[gateNum - 1].classList.add('unlocked');
            }
        });
        // Also unlock the slide that triggered this go() call
        // (the CTA is on the gated slide itself)
        const prevSlide = slides[n - 2]; // the slide before the target
        if (prevSlide && prevSlide.classList.contains('gated')) {
            prevSlide.classList.add('unlocked');
        }

        slides[current - 1].scrollIntoView({ behavior: 'smooth' });
        // Init prototype if scrolling to slide 5
        if (current === 5 && !prototypeInitialized) {
            initPrototype();
        }
        return;
    }

    slides.forEach(s => s.classList.remove('active'));
    slides[current - 1].classList.add('active');

    // Re-trigger reveal animations
    const activeSlide = slides[current - 1];
    activeSlide.querySelectorAll('.reveal-up').forEach(el => {
        el.style.animation = 'none';
        el.offsetHeight; // reflow
        el.style.animation = '';
    });

    // Update progress
    progressFill.style.width = ((current / totalSlides) * 100) + '%';
    counter.textContent = current + '/' + totalSlides;

    // Button states
    prevBtn.disabled = current === 1;
    nextBtn.disabled = current === totalSlides;

    // Init prototype on slide 5
    if (current === 5 && !prototypeInitialized) {
        initPrototype();
    }
}

// Keyboard navigation
document.addEventListener('keydown', e => {
    if (isMobile()) return;
    if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); go(current + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
    if (e.key === 'Home') { e.preventDefault(); go(1); }
    if (e.key === 'End') { e.preventDefault(); go(totalSlides); }
});

// Button clicks
prevBtn.addEventListener('click', () => go(current - 1));
nextBtn.addEventListener('click', () => go(current + 1));

// Touch swipe (desktop tablet)
let touchStartX = 0;
document.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
document.addEventListener('touchend', e => {
    if (isMobile()) return;
    const diff = touchStartX - e.changedTouches[0].screenX;
    if (Math.abs(diff) > 60) {
        diff > 0 ? go(current + 1) : go(current - 1);
    }
}, { passive: true });

// Handle resize: mobile scroll vs desktop slides
function handleResize() {
    if (isMobile()) {
        document.body.style.overflow = 'auto';
        slides.forEach(s => { s.classList.add('active'); });
        // Apply scroll gates on mobile
        gatedSlideNumbers.forEach(gateNum => {
            const slide = slides[gateNum - 1];
            if (slide && !slide.classList.contains('unlocked')) {
                slide.classList.add('gated');
            }
        });
    } else {
        document.body.style.overflow = 'hidden';
        slides.forEach(s => {
            s.classList.remove('active', 'gated', 'unlocked');
        });
        slides[current - 1].classList.add('active');
    }
}

window.addEventListener('resize', handleResize);
handleResize();

/* ============================
   Prototype – AI Onboarding Steps
   ============================ */
let prototypeInitialized = false;
let protoStep = 0;

// Template variants for "Show more"
const templateVariants = [
    { title: 'Happy Birthday!', subtitle: 'Wishing you the best day ever', img: 'images/balloons.jpg', cta: "You're Invited" },
    { title: 'Let\'s Celebrate!', subtitle: 'It\'s party time', img: 'images/confetti.jpg', cta: 'Join the Fun' },
    { title: 'Make a Wish!', subtitle: 'Another year of awesome', img: 'images/cake.jpg', cta: 'Celebrate Now' },
    { title: 'Cheers to You!', subtitle: 'A special day for a special person', img: 'images/birthday-party.jpg', cta: 'RSVP Now' }
];
let currentVariant = 0;

const chatBody = document.getElementById('aiChatBody');
const chatActions = document.getElementById('aiChatActions');

// Step definitions
const onboardingSteps = [
    {
        // Step 0: Welcome
        messages: [
            "Hi there! I'm CreateMate, your Onboarding Agent.",
            "I'll help you to get started with your first design.",
            "What would you like to create today?"
        ],
        actions: [
            { label: "Birthday Card", primary: true },
            { label: "Invitation" },
            { label: "More Design Options", disabled: true }
        ],
        setup: () => {
            // All toolbar items dimmed (default)
        },
        highlight: null
    },
    {
        // Step 1: Template selection
        messages: [
            "Great choice! Let me find the perfect birthday card template.",
            "Here's a fun one — I've loaded it onto your canvas!"
        ],
        actions: [
            { label: "Use this template", primary: true },
            { label: "Show more templates" }
        ],
        setup: () => {
            document.getElementById('toolTemplates').classList.add('lit', 'highlighted');
            document.getElementById('canvasPlaceholder').style.display = 'none';
            document.getElementById('canvasTemplate').style.display = 'flex';
        },
        highlight: 'toolTemplates'
    },
    {
        // Step 2: Edit text
        messages: [
            "Now let's personalise it! See the title on the card?",
            "Tap it to add the birthday person's name and your message."
        ],
        actions: [
            { label: "Edit the text", primary: true }
        ],
        setup: () => {
            document.getElementById('toolTemplates').classList.remove('highlighted');
            document.getElementById('toolText').classList.add('lit', 'highlighted');
            document.getElementById('tplTitle').classList.add('highlight');
            document.getElementById('propText').style.display = 'block';
        },
        highlight: 'toolText',
        onAction: () => {
            document.getElementById('tplTitle').textContent = 'Happy Birthday, Sarah!';
            document.getElementById('tplTitle').classList.remove('highlight');
            document.getElementById('tplSubtitle').textContent = 'Here\'s to an amazing year ahead';
        }
    },
    {
        // Step 3: Change image
        messages: [
            "Looking great! Now let's add a personal touch.",
            "Upload a photo of the birthday person, or pick from Canva's free images."
        ],
        actions: [
            { label: "Search for an image", primary: true },
            { label: "Upload a photo" }
        ],
        setup: () => {
            document.getElementById('toolText').classList.remove('highlighted');
            document.getElementById('toolUploads').classList.add('lit', 'highlighted');
            document.getElementById('toolElements').classList.add('lit');
            document.getElementById('tplImage').classList.add('highlight');
            document.getElementById('propImage').style.display = 'block';
        },
        highlight: 'toolUploads',
        onAction: () => {
            const img = document.getElementById('tplImage');
            img.classList.remove('highlight');
            img.classList.add('swapped');
            img.innerHTML = '<img src="images/cake.jpg" alt="Birthday cake">';
        }
    },
    {
        // Step 4: Brand Kit / Style
        messages: [
            "Almost done! Want to match your favourite colours and fonts?",
            "One tap and the card gets your personal style."
        ],
        actions: [
            { label: "Apply my style", primary: true },
            { label: "Skip for now" }
        ],
        setup: () => {
            document.getElementById('toolUploads').classList.remove('highlighted');
            document.getElementById('toolBrand').classList.add('lit', 'highlighted');
            document.getElementById('propBrand').style.display = 'block';
        },
        highlight: 'toolBrand',
        onAction: () => {
            const tpl = document.querySelector('.template-preview');
            tpl.classList.add('branded');
            document.querySelector('.tpl-logo-circle').classList.add('branded');
            document.querySelector('.tpl-brand-bar').classList.add('branded');
            document.querySelector('.tpl-brand-bar span').textContent = 'From You';
        }
    },
    {
        // Step 5: Export
        messages: [
            "Your birthday card is ready! Time to share the love.",
            "Download it, print it, or send a link directly. Happy creating!"
        ],
        actions: [
            { label: "Download Card", primary: true },
            { label: "Share Link" }
        ],
        setup: () => {
            document.getElementById('toolBrand').classList.remove('highlighted');
            document.getElementById('propExport').style.display = 'block';
            const tpl = document.querySelector('.template-preview');
            tpl.classList.add('exported');
        },
        highlight: null,
        onAction: () => {
            launchConfetti();
        }
    }
];

function initPrototype() {
    prototypeInitialized = true;
    protoStep = 0;
    chatBody.innerHTML = '';
    chatActions.innerHTML = '';
    // Reset editor state
    document.querySelectorAll('.toolbar-item').forEach(t => { t.classList.remove('lit', 'highlighted'); });
    document.getElementById('canvasPlaceholder').style.display = '';
    document.getElementById('canvasTemplate').style.display = 'none';
    document.getElementById('propText').style.display = 'none';
    document.getElementById('propImage').style.display = 'none';
    document.getElementById('propBrand').style.display = 'none';
    document.getElementById('propExport').style.display = 'none';
    document.getElementById('tplTitle').textContent = 'Happy Birthday!';
    document.getElementById('tplTitle').classList.remove('highlight');
    document.getElementById('tplSubtitle').textContent = 'Wishing you the best day ever';
    document.getElementById('tplImage').classList.remove('highlight', 'swapped');
    document.getElementById('tplImage').innerHTML = '<img src="images/balloons.jpg" alt="Birthday balloons">';
    currentVariant = 0;
    document.querySelector('.template-preview').classList.remove('branded', 'exported');
    document.querySelector('.tpl-logo-circle').classList.remove('branded');
    document.querySelector('.tpl-brand-bar').classList.remove('branded');
    document.querySelector('.tpl-brand-bar span').textContent = 'Your Name';
    // Remove confetti
    document.querySelectorAll('.confetti-container').forEach(c => c.remove());

    runStep(0);
}

function runStep(stepIndex) {
    protoStep = stepIndex;
    updateStepDots();
    const step = onboardingSteps[stepIndex];

    // Run setup
    if (step.setup) step.setup();

    // Show typing then messages
    showTypingThenMessages(step.messages, () => {
        showActions(step.actions, stepIndex);
    });
}

function updateStepDots() {
    document.querySelectorAll('.step-dot').forEach((dot, i) => {
        dot.classList.remove('active', 'done');
        if (i < protoStep) dot.classList.add('done');
        if (i === protoStep) dot.classList.add('active');
    });
    document.querySelector('.step-label').textContent = `Step ${protoStep + 1} of 6`;
}

function showTypingThenMessages(messages, callback) {
    chatActions.innerHTML = '';
    let idx = 0;

    function showNext() {
        if (idx >= messages.length) {
            if (callback) callback();
            return;
        }

        // Show typing indicator
        const typing = document.createElement('div');
        typing.className = 'typing-indicator';
        typing.innerHTML = '<div class="dot"></div><div class="dot"></div><div class="dot"></div>';
        chatBody.appendChild(typing);
        scrollChat();

        setTimeout(() => {
            // Remove typing, add message
            typing.remove();
            const msg = document.createElement('div');
            msg.className = 'ai-message';
            msg.textContent = messages[idx];
            chatBody.appendChild(msg);
            scrollChat();
            idx++;
            setTimeout(showNext, 400);
        }, 800 + Math.random() * 400);
    }

    showNext();
}

function showActions(actions, stepIndex) {
    chatActions.innerHTML = '';
    // Add tap hint on mobile
    if (isMobile()) {
        const hint = document.createElement('div');
        hint.className = 'chat-tap-hint';
        hint.textContent = 'Select to continue \u2193';
        chatActions.appendChild(hint);
    }
    actions.forEach(action => {
        const btn = document.createElement('button');
        btn.className = 'chat-action-btn' + (action.primary ? ' primary-action' : '') + (action.disabled ? ' disabled' : '');
        btn.textContent = action.label;
        if (action.disabled) {
            btn.disabled = true;
        } else {
            btn.addEventListener('click', () => handleAction(stepIndex, action.label));
        }
        chatActions.appendChild(btn);
    });
    // Scroll action buttons into view on mobile
    scrollChat();
}

function showMoreTemplates() {
    currentVariant = (currentVariant + 1) % templateVariants.length;
    const v = templateVariants[currentVariant];
    const tplTitle = document.getElementById('tplTitle');
    const tplSubtitle = document.getElementById('tplSubtitle');
    const tplImage = document.getElementById('tplImage');
    const tplCta = document.getElementById('tplCta');

    // Animate out
    const preview = document.querySelector('.template-preview');
    preview.style.transform = 'scale(0.95)';
    preview.style.opacity = '0.5';

    setTimeout(() => {
        tplTitle.textContent = v.title;
        tplSubtitle.textContent = v.subtitle;
        tplImage.innerHTML = '<img src="' + v.img + '" alt="Birthday template">';
        tplCta.textContent = v.cta;
        // Animate in
        preview.style.transform = 'scale(1)';
        preview.style.opacity = '1';
    }, 250);
}

function handleAction(stepIndex, label) {
    // Handle "Show more templates" without advancing
    if (label === 'Show more templates') {
        showMoreTemplates();
        // Show AI response
        const userMsg = document.createElement('div');
        userMsg.className = 'ai-message user-msg';
        userMsg.textContent = label;
        chatBody.appendChild(userMsg);
        scrollChat();

        setTimeout(() => {
            const aiMsg = document.createElement('div');
            aiMsg.className = 'ai-message';
            aiMsg.textContent = "Here's another option! What do you think of this one?";
            chatBody.appendChild(aiMsg);
            scrollChat();
        }, 400);
        return;
    }

    // Show user message
    const userMsg = document.createElement('div');
    userMsg.className = 'ai-message user-msg';
    userMsg.textContent = label;
    chatBody.appendChild(userMsg);
    scrollChat();

    // Clear actions
    chatActions.innerHTML = '';

    // Run onAction callback
    const step = onboardingSteps[stepIndex];
    if (step.onAction) step.onAction();

    // Go to next step or finish
    if (stepIndex < onboardingSteps.length - 1) {
        setTimeout(() => runStep(stepIndex + 1), 600);
    } else {
        // Final step — show completion
        setTimeout(() => {
            showTypingThenMessages(
                ["You're all set! You've learned the basics of Canva. Go create something amazing!"],
                () => {
                    const nextSlideBtn = document.createElement('button');
                    nextSlideBtn.className = 'chat-action-btn primary-action';
                    nextSlideBtn.textContent = 'See Impact →';
                    nextSlideBtn.addEventListener('click', () => go(6));
                    chatActions.appendChild(nextSlideBtn);

                    const restartBtn = document.createElement('button');
                    restartBtn.className = 'chat-action-btn';
                    restartBtn.textContent = 'Start Over';
                    restartBtn.addEventListener('click', () => initPrototype());
                    chatActions.appendChild(restartBtn);
                }
            );
            // Mark all dots as done
            document.querySelectorAll('.step-dot').forEach(dot => dot.classList.add('done'));
            document.querySelector('.step-label').textContent = 'Complete!';
        }, 500);
    }
}

function scrollChat() {
    // Scroll chat body to bottom so latest message is visible
    chatBody.scrollTop = chatBody.scrollHeight;
    // On mobile, scroll the chat actions (or chat bottom) into the viewport
    if (isMobile()) {
        const actions = document.getElementById('aiChatActions');
        if (actions && actions.children.length > 0) {
            actions.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
            document.getElementById('aiChat').scrollIntoView({ behavior: 'smooth', block: 'end' });
        }
    }
}

/* ============================
   Confetti Celebration
   ============================ */
function launchConfetti() {
    const container = document.createElement('div');
    container.className = 'confetti-container';
    document.querySelector('.prototype-wrapper').appendChild(container);

    const colors = ['#7D2AE7', '#3969E7', '#01C3CC', '#FFD700', '#FF6B6B', '#4ECDC4'];

    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = Math.random() * 0.8 + 's';
        confetti.style.animationDuration = (1.5 + Math.random()) + 's';
        confetti.style.width = (5 + Math.random() * 6) + 'px';
        confetti.style.height = (5 + Math.random() * 6) + 'px';
        container.appendChild(confetti);
    }

    // Remove after animation
    setTimeout(() => container.remove(), 3000);
}

/* ============================
   Init on mobile (scroll mode)
   ============================ */
if (isMobile()) {
    // Auto-init prototype when it scrolls into view
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !prototypeInitialized) {
                initPrototype();
            }
        });
    }, { threshold: 0.15 });

    observer.observe(document.querySelector('.prototype-slide'));
}
