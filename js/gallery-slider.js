// ================= FEEDBACK FORM JAVASCRIPT =================

// Safe-guard feedback script: run only if form exists
const feedbackForm = document.getElementById("feedbackForm");
const successMsg = document.getElementById("successMsg");
if (feedbackForm) {
    feedbackForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const name = document.getElementById("name").value;
        const email = document.getElementById("email").value;
        const message = document.getElementById("message").value;
        if (name === "" || email === "" || message === "") {
            alert("Please fill all fields");
            return;
        }
        if (successMsg) successMsg.innerText = "Thank you for your feedback! 😊";
        feedbackForm.reset();
    });
}

// ================= AUTH MODALS (Sign Up / Login) =================
// Replace the immediate IIFE with an init function that runs after DOM is ready
function initAuth() {
	// Helpers
	const byId = id => document.getElementById(id);
	const qs = sel => document.querySelector(sel);

	// Elements
	const openSignUp = byId("openSignUp");
	const openLogin = byId("openLogin");
	const signupModal = byId("signupModal");
	const loginModal = byId("loginModal");
	const signUpForm = byId("signUpForm");
	const loginForm = byId("loginForm");
	const suMsg = byId("suMsg");
	const liMsg = byId("liMsg");

	function showModal(modal) {
		if (!modal) return;
		modal.setAttribute("aria-hidden", "false");
		document.body.style.overflow = "hidden";
	}
	function hideModal(modal) {
		if (!modal) return;
		modal.setAttribute("aria-hidden", "true");
		document.body.style.overflow = "";
		// clear messages
		const msg = modal.querySelector(".form-msg");
		if (msg) { msg.textContent = ""; msg.classList.remove("err"); }
		const inputs = modal.querySelectorAll("input");
		inputs.forEach(i => i.value = "");
	}

	// open buttons
	if (openSignUp) openSignUp.addEventListener("click", () => showModal(signupModal));
	if (openLogin) openLogin.addEventListener("click", () => showModal(loginModal));

	// close buttons (delegated)
	document.addEventListener("click", (e) => {
		const target = e.target;
		if (target.matches(".modal-close")) {
			const t = target.getAttribute("data-target");
			if (t) hideModal(document.getElementById(t));
			else {
				// try to find ancestor modal
				const modal = target.closest(".auth-modal");
				if (modal) hideModal(modal);
			}
		}
		// click outside content to close
		if (target.classList && target.classList.contains("auth-modal")) {
			hideModal(target);
		}
	});

	// LocalStorage helpers for users (simple)
	function getUsers() {
		try {
			return JSON.parse(localStorage.getItem("site_users") || "[]");
		} catch {
			return [];
		}
	}
	function saveUsers(users) {
		localStorage.setItem("site_users", JSON.stringify(users));
	}

	// Sign Up
	if (signUpForm) {
		signUpForm.addEventListener("submit", (e) => {
			e.preventDefault();
			const email = byId("suEmail").value.trim().toLowerCase();
			const name = byId("suName").value.trim();
			const pass = byId("suPassword").value;
			if (!email || !name || !pass) {
				suMsg.textContent = "Please complete all fields.";
				suMsg.classList.add("err");
				return;
			}
			const users = getUsers();
			if (users.find(u => u.email === email)) {
				suMsg.textContent = "This email is already registered.";
				suMsg.classList.add("err");
				return;
			}
			users.push({ email, name, password: pass });
			saveUsers(users);
			suMsg.classList.remove("err");
			suMsg.textContent = "Account created. You can now sign in.";
			setTimeout(() => {
				hideModal(signupModal);
				showModal(loginModal);
			}, 900);
		});
	}

	// Login
	if (loginForm) {
		loginForm.addEventListener("submit", (e) => {
			e.preventDefault();
			const email = byId("liEmail").value.trim().toLowerCase();
			const pass = byId("liPassword").value;
			if (!email || !pass) {
				liMsg.textContent = "Please enter email and password.";
				liMsg.classList.add("err");
				return;
			}
			const users = getUsers();
			const match = users.find(u => u.email === email && u.password === pass);
			if (!match) {
				liMsg.textContent = "Invalid credentials.";
				liMsg.classList.add("err");
				return;
			}
			liMsg.classList.remove("err");
			liMsg.textContent = `Welcome back, ${match.name.split(" ")[0] || match.name}!`;
			// store simple session
			localStorage.setItem("currentUser", JSON.stringify({ email: match.email, name: match.name }));
			setTimeout(() => {
				hideModal(loginModal);
				// update UI: replace Sign Up / Login with greeting (best-effort)
				const navRight = qs(".nav-right");
				if (navRight) {
					navRight.innerHTML = `<div class="greet">Hi, ${match.name.split(" ")[0] || match.name}</div>`;
				}
			}, 900);
		});
	}
}

// ensure auth init runs after DOM is ready
if (document.readyState === "loading") {
	document.addEventListener("DOMContentLoaded", initAuth);
} else {
	initAuth();
}

// ================= TRAVEL ADS AUTO SLIDER JAVASCRIPT =================

// ============ CASUAL TRAVEL SECTION SCRIPT ============

// All travel cards select
const travelCards = document.querySelectorAll(".travel-card");

// Current card index
let currentCard = 0;

// Function to switch cards
function changeTravelCard() {

    // Remove show class from all
    travelCards.forEach(card => card.classList.remove("show"));

    // Show current card
    travelCards[currentCard].classList.add("show");

    // Update index for loop
    currentCard = (currentCard + 1) % travelCards.length;
}

// Show first card and start interval only if cards exist
if (travelCards.length) {
	changeTravelCard();
	setInterval(changeTravelCard, 5000);
}

// Smooth scroll for hero CTA
const cta = document.querySelector('.btn.cta');
if (cta) {
	cta.addEventListener('click', (e) => {
		e.preventDefault();
		const target = document.querySelector(cta.getAttribute('href'));
		if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
	});
}

// Reveal elements on scroll (IntersectionObserver)
const revealObserver = new IntersectionObserver((entries) => {
	entries.forEach(entry => {
		if (entry.isIntersecting) {
			entry.target.classList.add('visible');
			revealObserver.unobserve(entry.target);
		}
	});
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// add reveal class to a few key sections so they animate in
const revealTargets = document.querySelectorAll('.gallery-visual-ctn, .gallery-visual-card, .package-ctn, .info-card');
revealTargets.forEach(el => el.classList.add('reveal'));
// Make gallery visual heading and info tiles visible immediately (no hidden state)
document.querySelectorAll('.gallery-visual-ctn, .info-tile').forEach(el => el.classList.add('visible'));
// Make the package text immediately visible (avoid hiding it behind the reveal state)
const pkg = document.querySelector('.package-ctn');
if(pkg){ pkg.classList.add('visible'); }

// -------------------- Booking & cart helpers --------------------
function updateCartCount(){
    try{
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const cnt = cart.reduce((s,i)=>s + (i.qty||1), 0);
        document.querySelectorAll('#cartCount').forEach(el=>el.textContent = cnt);
    }catch(e){ console.warn('cart read failed', e); }
}

// click Book Now -> navigate to booking page with params
document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('.book-now');
    if (!btn) return;
    const title = btn.dataset.title || '';
    const price = btn.dataset.price || '';
    const img = btn.dataset.img || '';
    const id = btn.dataset.id || '';
    const rating = btn.dataset.rating || '';
    const params = new URLSearchParams({ title, price, img, id, rating });
    window.location.href = `booking.html?${params.toString()}`;
});

// click Add to cart -> add item directly to localStorage cart
document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('.add-to-cart');
    if (!btn) return;
    const id = btn.dataset.id || btn.closest('.grid-item')?.dataset.id || '';
    const title = btn.dataset.title || btn.closest('.grid-item')?.dataset.title || '';
    const price = Number(btn.dataset.price || btn.closest('.grid-item')?.dataset.price || 0) || 0;
    const img = btn.dataset.img || btn.closest('.grid-item')?.dataset.img || '';
    try {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const existing = cart.find(c => c.id === id);
        if (existing) existing.qty = (existing.qty || 1) + 1; else cart.push({ id, title, price, qty: 1, img });
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        const prev = btn.innerHTML;
        btn.textContent = 'Added ✓';
        btn.disabled = true;
        // show mini-toast
        showMiniToast({ title: title || 'Item added', img });
        setTimeout(() => { btn.innerHTML = prev; btn.disabled = false; }, 1200);
    } catch (err) { console.warn('add-to-cart failed', err); }

// Mini-toast utility (creates and toggles the toast)
function showMiniToast({ title = 'Added', img = '' } = {}){
    try{
        const t = document.getElementById('miniToast');
        if(!t) return;
        t.setAttribute('aria-hidden','false');
        t.innerHTML = `<img src="${img || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=60'}" alt="${title}"><div class="mini-body"><strong>${title}</strong><div style="font-size:13px;color:#64748b">Added to cart</div></div><div class="mini-actions"><button class="btn" id="miniView">View cart</button></div>`;
        const btn = document.getElementById('miniView');
        if(btn) btn.addEventListener('click', ()=>{ window.location.href = 'cart.html'; });
        // auto hide
        clearTimeout(window._miniToastTimeout);
        window._miniToastTimeout = setTimeout(()=>{ if(t) t.setAttribute('aria-hidden','true'); }, 2200);
    }catch(e){ console.warn('toast failed', e); }
}
});

// click card -> open booking page focused on reviews (ignore clicks that hit internal buttons)
document.addEventListener('click', (e) => {
    const grid = e.target.closest && e.target.closest('.grid-item');
    if (!grid) return;
    // ignore clicks on controls inside cards
    if (e.target.closest('.add-to-cart') || e.target.closest('button') || e.target.closest('.btn')) return;
    const title = grid.dataset.title || grid.querySelector('h3')?.textContent || '';
    const price = grid.dataset.price || grid.querySelector('.price')?.textContent.replace(/[^0-9.]/g,'') || '';
    const img = grid.dataset.img || grid.querySelector('img')?.src || '';
    const id = grid.dataset.id || '';
    const rating = grid.dataset.rating || '';
    const params = new URLSearchParams({ title, price, img, id, rating, view: 'reviews' });
    window.location.href = `booking.html?${params.toString()}#reviews`;
});

// update count on load
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', updateCartCount); else updateCartCount();

// Enhance: poster grid keyboard and lightbox support is handled on pages that have it (gallery.html builds UI)
// No-op here to keep file stable.

// ---- Mobile navigation injection and behavior ----
(function(){
    function createToggle(nav){
        if (!nav) return;
        if (nav.querySelector('.menu-toggle')) return; // already created
        const btn = document.createElement('button');
        btn.className = 'menu-toggle';
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-label', 'Open navigation');
        btn.innerHTML = '<span class="icon">☰</span>';
        // insert at end of nav-right for visual consistency
        const right = nav.querySelector('.nav-right');
        if (right) right.insertAdjacentElement('beforebegin', btn); else nav.appendChild(btn);
        btn.addEventListener('click', (e)=>{
            const isOpen = nav.classList.toggle('nav-open');
            btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
    }

    // create toggles for all navbars on the page
    document.querySelectorAll('.navbar').forEach(createToggle);

    // close mobile menu when clicking outside or pressing Escape
    document.addEventListener('click', (e)=>{
        const openNav = document.querySelector('.navbar.nav-open');
        if (!openNav) return;
        if (e.target.closest('.navbar')) return; // clicked inside
        openNav.classList.remove('nav-open');
        const btn = openNav.querySelector('.menu-toggle'); if (btn) btn.setAttribute('aria-expanded', 'false');
    });
    document.addEventListener('keydown', (e)=>{ if (e.key === 'Escape'){ document.querySelectorAll('.navbar.nav-open').forEach(n=>{ n.classList.remove('nav-open'); const b = n.querySelector('.menu-toggle'); if(b) b.setAttribute('aria-expanded','false'); }); } });

    // on small screens, make dropdown click toggle (instead of hover)
    document.addEventListener('click', (e)=>{
        const dd = e.target.closest('.dropdown');
        if (!dd) return;
        if (window.innerWidth <= 980){ dd.classList.toggle('open'); }
    });
})();

// Enhance: poster grid keyboard and lightbox support is handled on pages that have it (gallery.html builds UI)
// No-op here to keep file stable.

// Smooth scroll for all in-page anchors (improves contact CTA behavior)
document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', (e)=>{
        const href = a.getAttribute('href');
        if(!href || href === '#') return;
        const target = document.querySelector(href);
        if(!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // focus target for accessibility
        try{ target.focus({ preventScroll: true }); }catch(e){}
    });
});

// reveal hero perks when they scroll into view
const heroPerks = document.querySelectorAll('.hero-perks');
if(heroPerks.length){
    const hpObs = new IntersectionObserver((entries)=>{ entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('visible'); hpObs.unobserve(en.target); } }); },{ threshold: 0.12 });
    heroPerks.forEach(h=> hpObs.observe(h));
}

// pulse form card on contact form submit (visual feedback)
document.addEventListener('submit', (e)=>{
    if(e.target && e.target.id === 'feedbackForm'){
        const card = document.querySelector('.form-card.contact-form');
        if(card){ card.classList.add('success'); setTimeout(()=> card.classList.remove('success'), 2200); }
    }
});

// Inject small top badges on home grid items to surface "Most rated" and "Popular" labels
(function injectCardBadges(){
    function run(){
        const cards = document.querySelectorAll('.grid-item');
        if(!cards || !cards.length) return;
        cards.forEach(card => {
            // don't duplicate
            if(card.querySelector('.card-top-badge')) return;
            const rating = Number(card.dataset.rating || 0);
            let text = '';
            if(rating >= 4.85) text = 'Most rated beach';
            else if(rating >= 4.7) text = 'Top rated';
            else if(rating >= 4.5) text = 'Popular';
            if(text){
                const s = document.createElement('span');
                s.className = 'card-top-badge';
                s.textContent = text;
                s.setAttribute('aria-hidden','false');
                card.insertBefore(s, card.firstChild);
            }
        });
    }
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();

