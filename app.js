/* Sundarban Trails - app.js | Farzana Akter | CIS 133L Fall 2026
   Contains: nav toggle, hero slider, scroll-to-top, destination data & filters,
   destination detail, booking validation + estimator, contact validation, FAQ accordion. */
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = n => "৳" + Math.round(n).toLocaleString("en-US");

/* ---------- Destination data ---------- */
const DESTS = [
  {id:"coxsbazar",name:"Cox's Bazar",region:"Chattogram",type:"Beach",price:6500,img:"coxsbazar.svg",alt:"Illustration of travellers on Cox's Bazar beach with a palm tree",short:"World's longest natural sea beach with sunsets and seafood.",best:"Nov – Mar",it:["Dhaka to Cox's Bazar, check-in, Laboni beach sunset","Inani beach, Himchari waterfall and Marine Drive","Sea-fish market visit, free time, return to Dhaka"]},
  {id:"saintmartin",name:"Saint Martin's Island",region:"Chattogram",type:"Beach",price:8900,img:"saintmartin.svg",alt:"Illustration of visitors on a coral island shore",short:"Bangladesh's only coral island with clear water and coconut groves.",best:"Nov – Feb",it:["Cox's Bazar to Teknaf, ship to the island, beach walk","Chhera Dwip at low tide, snorkelling area, bonfire dinner","Morning stroll, ship back, onward to Dhaka"]},
  {id:"sundarbans",name:"The Sundarbans",region:"Khulna",type:"Forest",price:9500,img:"sundarbans.svg",alt:"Illustration of visitors near mangrove trees on the river",short:"The world's largest mangrove forest and home of the Royal Bengal Tiger.",best:"Oct – Mar",it:["Dhaka to Khulna, board the launch, Mongla river cruise","Karamjal, Hiron Point and Kotka beach with a forest guide","Dimer Char, Katka watchtower, return to Khulna"]},
  {id:"bandarban",name:"Bandarban",region:"Chattogram",type:"Hill",price:8000,img:"bandarban.svg",alt:"Illustration of hikers with green hills and clouds",short:"Misty hills, Nilgiri, Nafakhum waterfall and Marma culture.",best:"Oct – Feb",it:["Dhaka to Bandarban, Meghla and Golden Temple","Nilgiri and Chimbuk hill by jeep, tribal village visit","Boga Lake or Nafakhum waterfall, return"]},
  {id:"sylhet",name:"Sylhet (Ratargul & Jaflong)",region:"Sylhet",type:"Forest",price:7200,img:"sylhet.svg",alt:"Illustration of visitors near swamp forest and tea hills",short:"Ratargul swamp forest, Jaflong stone-river and Bichanakandi.",best:"Jul – Nov",it:["Dhaka to Sylhet, Shahjalal Mazar and Keane Bridge","Ratargul boat ride and Jaflong stone collection","Bichanakandi and Lalakhal, return to Dhaka"]},
  {id:"srimangal",name:"Srimangal Tea Trail",region:"Sylhet",type:"Hill",price:5800,img:"srimangal.svg",alt:"Illustration of walkers among green tea garden rows",short:"Endless tea gardens, seven-layer tea and Lawachara forest.",best:"Oct – Apr",it:["Dhaka to Srimangal, tea garden walk, seven-layer tea","Lawachara National Park trek and Madhabpur Lake","Khasi village visit, shopping and return"]}
];
const PKG = {economy:4500, standard:7500, premium:12500};
const ADDON = {hotel:1200, guide:600, insurance:300};

/* ---------- Navigation toggle ---------- */
const navBtn = $(".nav-toggle"), navList = $(".nav-list");
if (navBtn) navBtn.addEventListener("click", () => {
  const open = navList.classList.toggle("open");
  navBtn.setAttribute("aria-expanded", open);
});

/* ---------- Hero slider ---------- */
(function slider() {
  const slides = $$(".slide"); if (!slides.length) return;
  const dotsBox = $(".dots"); let i = 0, timer;
  slides.forEach((_, n) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", "Go to slide " + (n + 1));
    b.addEventListener("click", () => { show(n); restart(); });
    dotsBox.appendChild(b);
  });
  function show(n) {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle("active", k === i));
    $$(".dots button").forEach((d, k) => d.classList.toggle("active", k === i));
  }
  const restart = () => { clearInterval(timer); timer = setInterval(() => show(i + 1), 5000); };
  $(".s-prev").addEventListener("click", () => { show(i - 1); restart(); });
  $(".s-next").addEventListener("click", () => { show(i + 1); restart(); });
  $(".slider").addEventListener("mouseenter", () => clearInterval(timer));
  $(".slider").addEventListener("mouseleave", restart);
  show(0); restart();
})();

/* ---------- Scroll-to-top ---------- */
(function toTop() {
  const b = $("#toTop"); if (!b) return;
  window.addEventListener("scroll", () => b.classList.toggle("show", window.scrollY > 300));
  b.addEventListener("click", () => window.scrollTo({top: 0, behavior: "smooth"}));
})();

/* ---------- Destination cards + filters ---------- */
(function destinations() {
  const grid = $("#destGrid"); if (!grid) return;
  const reg = $("#fRegion"), typ = $("#fType"), rng = $("#fPrice"), out = $("#priceOut"), count = $("#resultCount");
  function render() {
    const max = +rng.value; out.textContent = money(max);
    const list = DESTS.filter(d => (reg.value === "all" || d.region === reg.value) &&
      (typ.value === "all" || d.type === typ.value) && d.price <= max);
    grid.innerHTML = "";
    list.forEach(d => {
      const a = document.createElement("article"); a.className = "card-x";
      a.innerHTML = `<img src="images/${d.img}" alt="${d.alt}" loading="lazy" width="800" height="450">
        <div class="body"><h3>${d.name}</h3><div><span class="tag">${d.region}</span><span class="tag">${d.type}</span></div>
        <p>${d.short}</p><p class="price">From ${money(d.price)} / person</p>
        <a class="btn-main" href="destination-detail.html?d=${d.id}">View itinerary</a></div>`;
      grid.appendChild(a);
    });
    count.textContent = list.length ? `Showing ${list.length} of ${DESTS.length} destinations` : "No destinations match these filters. Try raising the price limit.";
  }
  [reg, typ, rng].forEach(el => el.addEventListener("input", render));
  $("#fReset").addEventListener("click", () => { reg.value = typ.value = "all"; rng.value = rng.max; render(); });
  render();
})();

/* ---------- Destination detail ---------- */
(function detail() {
  const box = $("#detail"); if (!box) return;
  const id = new URLSearchParams(location.search).get("d") || "sundarbans";
  const d = DESTS.find(x => x.id === id) || DESTS[2];
  document.title = d.name + " | Sundarban Trails";
  $("#crumbName").textContent = d.name;
  box.innerHTML = `<h1>${d.name}</h1><div class="two-col"><img src="images/${d.img}" alt="${d.alt}" width="800" height="450">
    <div><p>${d.short}</p><p><span class="tag">${d.region}</span><span class="tag">${d.type}</span></p>
    <p><strong>Best time:</strong> ${d.best}</p><p class="price">From ${money(d.price)} per person</p>
    <a class="btn-cta" href="booking.html">Book this tour</a></div></div>
    <h2>3-Day Itinerary</h2><ol>${d.it.map((t, n) => `<li><strong>Day ${n + 1}:</strong> ${t}</li>`).join("")}</ol>`;
})();

/* ---------- Shared form helpers ---------- */
function setErr(el, msg) {
  const e = document.getElementById(el.id + "Err") || document.getElementById(el.name + "Err");
  if (e) e.textContent = msg || "";
  if (el.type !== "radio") el.setAttribute("aria-invalid", msg ? "true" : "false");
  return !msg;
}
const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const phoneOk = v => /^(\+?88)?01[3-9]\d{8}$/.test(v.replace(/[\s-]/g, ""));

/* ---------- Booking: validation + estimator ---------- */
(function booking() {
  const f = $("#bookForm"); if (!f) return;
  const dateEl = f.date; dateEl.min = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  function estimate() {
    const n = Math.max(0, parseInt(f.travelers.value) || 0);
    let per = PKG[f.pkg.value] || 0;
    $$("input[name=addons]:checked", f).forEach(c => per += ADDON[c.value]);
    const total = n * per, disc = n >= 5 ? total * 0.10 : 0;
    $("#estTotal").textContent = money(total); $("#estDisc").textContent = "−" + money(disc);
    $("#estFinal").textContent = money(total - disc);
    $("#estNote").textContent = n >= 5 ? "Group discount of 10% applied (5+ travellers)." : "Book for 5 or more travellers to get 10% off.";
  }
  const checks = {
    fullName: el => setErr(el, el.value.trim().length < 3 ? "Please enter your full name (at least 3 characters)." : ""),
    email: el => setErr(el, !emailOk(el.value.trim()) ? "Enter a valid email, e.g. name@example.com." : ""),
    phone: el => setErr(el, !phoneOk(el.value) ? "Enter a valid Bangladeshi mobile number, e.g. 01705061951." : ""),
    date: el => {
      if (!el.value) return setErr(el, "Please choose your travel date.");
      return setErr(el, el.value < el.min ? "Travel date cannot be in the past. Please choose today or a later date." : "");
    },
    travelers: el => setErr(el, !(+el.value >= 1 && +el.value <= 50 && Number.isInteger(+el.value)) ? "Enter a whole number of travellers from 1 to 50." : ""),
    destination: el => setErr(el, !el.value ? "Please select a destination." : ""),
    pkg: el => setErr(el, !el.value ? "Please select a package." : "")
  };
  Object.keys(checks).forEach(k => f[k].addEventListener("blur", () => checks[k](f[k])));
  f.addEventListener("input", estimate); f.addEventListener("change", estimate);
  f.addEventListener("submit", e => {
    e.preventDefault();
    let ok = Object.keys(checks).map(k => checks[k](f[k])).every(Boolean);
    const tt = $("input[name=tourType]:checked", f);
    $("#tourTypeErr").textContent = tt ? "" : "Please choose a tour type."; ok = ok && !!tt;
    const msg = $("#bookOk");
    if (!ok) { msg.hidden = true; const first = $("[aria-invalid=true]", f); if (first) first.focus(); return; }
    msg.hidden = false;
    msg.innerHTML = `<strong>Thank you, ${f.fullName.value.trim()}!</strong> Your booking inquiry for ${f.destination.value} on ${f.date.value} has been received. Estimated total: ${$("#estFinal").textContent}. We will call you on ${f.phone.value} (prototype: no data is sent).`;
    msg.focus();
  });
  f.addEventListener("reset", () => setTimeout(() => { $$(".err", f).forEach(x => x.textContent = ""); $$("[aria-invalid]", f).forEach(x => x.removeAttribute("aria-invalid")); $("#bookOk").hidden = true; estimate(); }));
  const q = new URLSearchParams(location.search);
  if (q.get("pkg") && PKG[q.get("pkg")]) f.pkg.value = q.get("pkg");
  estimate();
})();

/* ---------- Contact form ---------- */
(function contact() {
  const f = $("#contactForm"); if (!f) return;
  const checks = {
    cName: el => setErr(el, el.value.trim().length < 2 ? "Please tell us your name." : ""),
    cEmail: el => setErr(el, !emailOk(el.value.trim()) ? "That email looks incomplete. Try name@example.com." : ""),
    cSubject: el => setErr(el, el.value.trim().length < 3 ? "Please add a short subject." : ""),
    cMessage: el => setErr(el, el.value.trim().length < 10 ? "Your message should be at least 10 characters." : "")
  };
  Object.keys(checks).forEach(k => f[k].addEventListener("blur", () => checks[k](f[k])));
  f.addEventListener("submit", e => {
    e.preventDefault();
    const ok = Object.keys(checks).map(k => checks[k](f[k])).every(Boolean);
    const m = $("#contactOk"); m.hidden = !ok;
    if (ok) { m.textContent = "Thanks! Your message was received (prototype: no data is sent)."; f.reset(); }
  });
})();

/* ---------- FAQ accordion ---------- */
$$(".faq-q").forEach(btn => btn.addEventListener("click", () => {
  const ans = document.getElementById(btn.getAttribute("aria-controls"));
  const open = btn.getAttribute("aria-expanded") === "true";
  btn.setAttribute("aria-expanded", !open); ans.classList.toggle("open", !open);
  btn.lastElementChild.textContent = open ? "+" : "−";
}));
