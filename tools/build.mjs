// Generates the 10 static pages of the MAG Consultant site.
// Run from anywhere:  node tools/build.mjs
// Header, footer and page bodies live here; edit this file, then run it, instead of
// editing the 10 HTML files one by one. Styles are in assets/css/site.css (not generated).
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), "..");

const NAV = [
  ["home", "Home", "index.html"],
  ["who", "Who We Are", "who-we-are.html"],
  ["what", "What We Do", "what-we-do.html"],
  ["team", "The Management Team", "the-management-team.html"],
  ["exp", "Experience", "experience/hotels.html"],
  ["contact", "Contact Us", "contact-us.html"],
];

const S = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const CATS = [
  ["hotels", "Hotels", S('<path d="M4 21V5l8-3 8 3v16"/><path d="M2 21h20"/><path d="M9 9h1M14 9h1M9 13h1M14 13h1"/><path d="M10 21v-4h4v4"/>')],
  ["resorts", "Resorts", S('<path d="M12 21V10"/><path d="M12 10C10 6 6 5 3 6c3 0 6 1.5 9 4z"/><path d="M12 10c2-4 6-5 9-4-3 0-6 1.5-9 4z"/><path d="M12 10c-1-3.5 0-6 2-8-1 2.5-1.2 5-2 8z"/><path d="M3 21c3-2 6-2 9 0s6 2 9 0"/>')],
  ["residential", "Residential", S('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v12h14V9"/><path d="M10 21v-6h4v6"/>')],
  ["mixed-use-buildings", "Mixed-use Buildings", S('<rect x="3" y="9" width="8" height="12"/><rect x="11" y="3" width="10" height="18"/><path d="M6 13h2M6 17h2M14 7h1M17 7h1M14 11h1M17 11h1M14 15h1M17 15h1"/>')],
  ["offices-showrooms", "Offices &amp; Showrooms", S('<rect x="5" y="2" width="14" height="20"/><path d="M9 6h1M14 6h1M9 10h1M14 10h1"/><path d="M7 14h10v8H7z"/>')],
];

// slot(label) is an empty placeholder; slot(label, [src, alt]) shows a photo instead
const slot = (label, photo, top = false) => photo
  ? `<div class="slot"><img src="${photo[0]}" alt="${photo[1]}" ${top ? "fetchpriority=\"high\"" : "loading=\"lazy\""} decoding="async"></div>`
  : `<div class="slot"><span>${label}</span></div>`;

function page({ key, title, root, body, desc }) {
  const nav = (cls) => NAV.map(([k, label, href]) =>
    `<li><a href="${root}${href}"${k === key ? ' aria-current="page"' : ""}>${label}</a></li>`).join("\n          ");
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} | MAG Consultant</title>
  <meta name="description" content="${desc}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@200;300;400;600&display=swap">
  <link rel="stylesheet" href="${root}assets/css/site.css">
  <script>document.documentElement.classList.add("js", "is-loading")</script>
</head>
<body>
  <div class="page-loader" aria-hidden="true">
    <div class="ld-ios">
      <span></span><span></span><span></span><span></span>
      <span></span><span></span><span></span><span></span>
    </div>
  </div>
  <a class="skip" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="wrap wrap--edge">
      <a class="brand" href="${root}index.html"><img src="${root}assets/img/logo-navy.png" alt="" width="77" height="44"><span>Mag Consultant</span></a>
      <nav class="nav-main" aria-label="Main">
        <ul>
          ${nav()}
        </ul>
      </nav>
      <details class="nav-mobile">
        <summary><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>Menu</summary>
        <nav aria-label="Main (mobile)">
          <ul>
          ${nav()}
          </ul>
        </nav>
      </details>
    </div>
  </header>

  <main id="main">
${body}
  </main>

  <footer class="site-footer">
    <div class="wrap">
      <p class="foot-name">Mag Consultant Co., Ltd</p>
      <address>
        55 Soi Charansanitwong 89/2, Charansanitwong Road, Bang O, Bang Phlat, Bangkok 10700, Thailand<br>
        Tel. <a href="tel:+66655287891">+66 65 528 7891</a><br>
        E-mail : <a href="mailto:pmagconsultant@gmail.com">pmagconsultant@gmail.com</a>
      </address>
      <p class="copy">&copy; copyright 2026 MAG Consultant</p>
    </div>
  </footer>
  <script>
    (function () {
      var done = function () { document.documentElement.classList.remove("is-loading"); };
      window.addEventListener("load", done);
      setTimeout(done, 4000); /* never hold the page longer than 4s */
    })();
  </script>
</body>
</html>
`;
}

// P(root, file, alt) points at a photo in assets/img/photos/ (copied from D:\MAG public/images)
const P = (root, file, alt = "") => [`${root}assets/img/photos/${file}.webp`, alt];
const PJ = (root, file, alt) => [`${root}assets/img/projects/${file}.webp`, alt];
const banner = (h1, label, mod = "", photo) => `    <section class="banner${mod ? " banner--" + mod : ""}">
      ${slot(label, photo, true)}
      <div class="wrap wrap--edge"><h1>${h1}</h1></div>
    </section>`;

const ph = (t) => `<p class="placeholder">${t}</p>`;

// ---------- pages ----------
const pages = [];

pages.push({ file: "index.html", key: "home", title: "Home", root: "",
  desc: "MAG Consultant, project management consultancy in Bangkok.",
  body: `${banner("Manage to Achieve Goal", "Hero photo, 1920 × 640", "home", P("", "hero-kene"))}

    <section class="tiles" aria-label="Introduction">
      <div class="tile">
        <h2>MAG Consultant</h2>
        <p>MAG Consultant is a project management consultancy in Thailand, specialising in all kinds of commercial developments and renovation projects. With more than 20 years of personal experience, our team has worked on more than 100 projects.</p>
      </div>
      <div class="tile tile--img">${slot("Project photo, 800 × 600", PJ("", "mag-ratchawong", "The Ratchawong Hotel"))}</div>
      <div class="tile tile--img">${slot("Project photo, 800 × 600", PJ("", "mag-baan100", "Baan 100, Royal Bangkok Sports Club"))}</div>
      <div class="tile">
        <h2>From concept to close-out</h2>
        <p>We support our clients from the initial concept and planning stage through construction and coordination to final project close-out, keeping every decision aligned with the client’s objectives.</p>
      </div>
      <div class="tile tile--img">${slot("Project photo, 800 × 600", PJ("", "mag-harn", "Harn Office Building"))}</div>
      <div class="tile tile--img">${slot("Project photo, 800 × 600", PJ("", "mag-avani", "Avani Samui"))}</div>
    </section>`});

pages.push({ file: "who-we-are.html", key: "who", title: "Who We Are", root: "",
  desc: "About MAG Consultant.",
  body: `${banner("Who We Are", "Banner photo, 1920 × 480", "", P("", "hero-openplan"))}

    <section class="tiles" aria-label="About the company">
      <div class="tile tile--tall">
        <h2>Company overview</h2>
        <p>MAG Consultant (MAG) is a project management company in Thailand and a specialist in commercial developments and renovation: offices, condominiums, hotels, hospitals, retail, education, recreation and leisure, factories and warehouses. Our team brings more than 20 years of personal experience across more than 100 projects.</p>
        <h3>Our mission</h3>
        <p>Manage to Achieve Goal. Our responsibility is to manage and develop the right method to achieve the project goal: completion on time, within budget and to the specified quality.</p>
        <h3>Our people</h3>
        <p>Professionals in project management (PM), construction management (CM) and quantity surveying (QS), making sure every client requirement and objective is delivered.</p>
      </div>
      <div class="tile tile--img tile--wide">${slot("Wide photo, 1200 × 600", P("", "mission"))}</div>
      <div class="tile">
        <h3>Quality policy</h3>
        <p>We aim to give quality, professional service to international standards, keep developing our people to meet client needs, and improve continuously for the highest client satisfaction.</p>
      </div>
      <div class="tile">
        <h3>Range of projects</h3>
        <p>Hotels, resorts, residential, condominiums, mixed-use buildings, educational buildings, factories and warehouses, hospitals, museums, railways, piers and embassies.</p>
      </div>
    </section>`});

pages.push({ file: "what-we-do.html", key: "what", title: "What We Do", root: "",
  desc: "Services offered by MAG Consultant.",
  body: `${banner("What We Do", "Banner photo, 1920 × 480", "", P("", "service"))}

    <section class="tiles" aria-label="Services">
      <div class="tile tile--img">${slot("Photo, 800 × 600", P("", "about", "Dynamic load test at Harn Office Building"))}</div>
      <div class="tile tile--img">${slot("Photo, 800 × 600", P("", "dplus-office", "D Plus office"))}</div>
      <div class="tile tile--quote"><p>On time, within budget, to the specified quality</p></div>
      <div class="tile">
        <p>A Thailand-based consultancy in project management, construction management and quantity surveying, with you from the initial concept to final close-out and beyond.</p>
        <h2 class="sub">Project Management</h2>
        <p>Planning and coordination through the whole development: project objectives and planning, design and stakeholder coordination, programme and progress review, and close-out.</p>
        <h2 class="sub">Construction Management</h2>
        <p>Construction delivery and site coordination: progress review against the programme, quality review against the specifications, and completion and handover.</p>
      </div>
      <div class="tile tile--img">${slot("Photo, 800 × 600", P("", "dplus-factory", "D Plus factory"))}</div>
      <div class="tile">
        <h2 class="sub">Quantity Surveying</h2>
        <p>Cost planning, measurement and commercial control: budgets, quantity measurement and cost review, tender support, variations and the final account.</p>
        <h2 class="sub">Design and Build</h2>
        <p>Design and build contracting and construction supervision for all types of building.</p>
      </div>
    </section>`});

// The Management Team: portrait grid like the reference. Click a portrait to open
// that person's details under the row (assets/js/team.js). Without JavaScript the
// details show under each portrait instead.
// To fill in a person: replace the slot with <img src="..." alt="Name">, and the
// name, position and bio paragraphs. Copy a <li class="member"> block to add someone.
const people = Array.from({ length: 3 }, (_, i) => `          <li class="member">
            <button class="member-photo" type="button" aria-label="Name Surname, Position" aria-expanded="false" aria-controls="team-detail">
              ${slot("Portrait, 1200 × 900")}
            </button>
            <div class="member-detail">
              <h2>Name Surname</h2>
              <p class="member-role">Position</p>
              <p class="placeholder">Background and responsibilities. One or two sentences.</p>
              <p class="placeholder">Years of experience and when they joined.</p>
            </div>
          </li>`).join("\n");
pages.push({ file: "the-management-team.html", key: "team", title: "The Management Team", root: "",
  desc: "The management team of MAG Consultant.",
  body: `    <section class="banner" aria-label="Team photo">
      ${slot("Banner photo, 1920 × 480", P("", "hero-dplus-office"), true)}
    </section>

    <section class="team-page" aria-labelledby="team-title">
      <ul class="team-grid" role="list">
        <li class="team-title"><h1 id="team-title">The Management Team</h1></li>
${people}
      </ul>
      <div class="team-panel" id="team-detail" role="region" aria-live="polite" hidden>
        <div class="team-panel-photo"></div>
        <div class="team-panel-body"></div>
        <button class="team-panel-close" type="button" aria-label="Close">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>
        </button>
      </div>
    </section>
    <script src="assets/js/team.js" defer></script>`});

pages.push({ file: "contact-us.html", key: "contact", title: "Contact Us", root: "",
  desc: "Contact MAG Consultant.",
  body: `${banner("Contact Us", "Banner photo, 1920 × 480", "", P("", "hero-driveway-4k"))}

    <section class="contact-tiles" aria-label="Contact details">
      <div class="ct-tall">${slot("Office photo, 800 × 1600", P("", "baan100-02", "Baan 100, Royal Bangkok Sports Club"))}</div>
      <div class="ct-a">${slot("Office photo, 800 × 800", P("", "oblique-02", "Oblique Residence"))}</div>
      <div class="ct-b">${slot("Office photo, 800 × 800", P("", "oblique-03", "Oblique Residence"))}</div>
      <div class="ct-info">
        <h2 class="section-head">MAG Consultant</h2>
        <address>
          55 Soi Charansanitwong 89/2, Charansanitwong Road,<br>
          Bang O, Bang Phlat, Bangkok 10700, Thailand<br><br>
          Tel. <a href="tel:+66655287891">+66 65 528 7891</a><br>
          E-mail : <a href="mailto:pmagconsultant@gmail.com">pmagconsultant@gmail.com</a><br>
          Office hours: Monday to Friday, 09:00 to 17:30
        </address>
        <!-- Sends through api/contact.js (Vercel function; locally: node tools/dev-server.mjs). -->
        <form class="form" id="contact-form" action="/api/contact" method="post">
          <div class="hp" aria-hidden="true"><label for="website">Website</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
          <div class="row">
            <div class="field"><label for="name">Name</label><input id="name" name="name" autocomplete="name" required></div>
            <div class="field"><label for="company">Company</label><input id="company" name="company" autocomplete="organization"></div>
          </div>
          <div class="row">
            <div class="field"><label for="email">E-mail</label><input id="email" name="email" type="email" autocomplete="email" required></div>
            <div class="field"><label for="phone">Phone</label><input id="phone" name="phone" type="tel" autocomplete="tel"></div>
          </div>
          <div class="field"><label for="message">Message</label><textarea id="message" name="message" required></textarea></div>
          <button class="btn" type="submit">Send message</button>
          <p class="form-status" role="status" aria-live="polite"></p>
        </form>
        <script src="assets/js/contact.js" defer></script>
      </div>
    </section>

    <section class="map" aria-label="Map">
      <iframe src="https://www.google.com/maps/embed?origin=mfe&amp;pb=!1m2!2m1!1s55+Soi+Charansanitwong+89/2,+Charansanitwong+Road,+Bang+O,+Bang+Phlat,+Bangkok+10700,+Thailand" title="Map: 55 Soi Charansanitwong 89/2, Bang Phlat, Bangkok" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
    </section>`});

// Project details per category, from the old site (D:\MAG src/data/projects.ts).
// status: left empty where the source does not say; the placeholder shows until it is filled.
// photo: file name in assets/img/projects/ (.webp). Categories without an entry keep 3 placeholder rows.
const PROJECTS = {
  "hotels": [
    { name: "The Ratchawong Hotel", photo: "mag-ratchawong", place: "Song Wat Road, Bangkok",
      text: "A riverside hotel by the Chao Phraya, in the historic Song Wat and Yaowarat district, blending historical identity, contemporary design and modern comfort. MAG Consultant served as the owner’s representative, steering the project through project management, construction management and quantity surveying." },
    { name: "Oblique Residence", photo: "mag-oblique", place: "Bang Muang, Bang Yai, Nonthaburi",
      text: "A 7-storey, 78-room modern urban-style hotel with sleek architecture and sharp, geometric lines. MAG Consultant provided project management, construction management and quantity surveying from the structure to completion, controlling quality, timeline and budget." },
    { name: "Kene Hotel Bangkok", photo: "mag-kene", place: "Bangkok", text: "MAG Consultant provided project management, construction management and quantity surveying." },
    { name: "Akara Hotel (Naklua)", photo: "mag-akara", place: "Naklua, Chonburi", text: "MAG Consultant provided project management, construction management and quantity surveying." },
    { name: "Vista Hotel", photo: "mag-vista", place: "Pattaya, Chonburi", text: "MAG Consultant provided project management, construction management and quantity surveying." },
  ],
  "resorts": [
    { name: "Avani Samui (Chaweng Beach Club)", photo: "mag-avani", place: "Chaweng Beach, Koh Samui",
      text: "Phase 1, the public area of the beach club. MAG Consultant provided project management, construction management and quantity surveying." },
  ],
  "residential": [
    { name: "Yannawa Residence", photo: "mag-yannawa", place: "Yannawa, Bangkok",
      text: "A neoclassical-style residential building with elegant symmetry, balanced proportions and warm tones, open to natural light. MAG Consultant provided project management and construction supervision." },
    { name: "K.Suradet House", photo: "mag-suradet", place: "Sathorn Road, Bangkok", text: "MAG Consultant provided project management, construction management and quantity surveying." },
    { name: "Plume Townhome", photo: "mag-plume", place: "Watcharapol, Bangkok", text: "MAG Consultant provided project management, construction management and quantity surveying." },
    { name: "Setthasiri Pattanakarn", photo: "mag-setthasiri", place: "Pattanakarn, Bangkok", text: "MAG Consultant provided project management, construction management and quantity surveying." },
    { name: "Philo Ladprao 18", photo: "mag-philo", place: "Ladprao 18, Bangkok", text: "MAG Consultant provided project management, construction management and quantity surveying." },
  ],
  "mixed-use-buildings": [
    { name: "Baan 100, Royal Bangkok Sports Club", photo: "mag-baan100", place: "1 Henri Dunant Road, Pathum Wan, Bangkok 10330",
      text: "The renovation of a 100-year-old historic building and a new building for club members, with fine dining, a café, a bar and a spa. Designed and built by Gooodlux Design Consultancy, with MAG Consultant as construction and project manager." },
  ],
  "offices-showrooms": [
    { name: "Harn Office Building", photo: "mag-harn", text: "An office building to DGNB standards. MAG Consultant provided project management, construction management and quantity surveying." },
    { name: "Volvo Showroom", photo: "mag-volvo", text: "MAG Consultant provided project management, construction management and quantity surveying." },
    { name: "Vadini Showroom", photo: "mag-vadini", text: "MAG Consultant provided project management, construction management and quantity surveying." },
  ],
};

// category banner photos (assets/img/photos/)
const BANNERS = { "hotels": "hero-ratchawong", "resorts": "mag-avani", "residential": "hero-house", "mixed-use-buildings": "baan100-01", "offices-showrooms": "hero-harn" };

for (const [slug, name] of CATS) {
  const strip = CATS.map(([s, n, icon]) =>
    `<li><a href="${s}.html"${s === slug ? ' aria-current="page"' : ""}><span class="ico">${icon}</span>${n}</a></li>`).join("\n          ");
  const list = PROJECTS[slug] || Array.from({ length: 3 }, () => ({}));
  const rows = list.map((p) => `        <li class="project">
          ${slot("Project photo, 800 × 600", p.photo && [`../assets/img/projects/${p.photo}.webp`, p.name])}
          <div>
            <h2>${p.name || "Project name"}</h2>
            <dl>
              <dt>Place</dt><dd>${p.place || "Location"}</dd>
              <dt>Status</dt><dd>${p.status || "Completed / Under construction"}</dd>
            </dl>
            ${p.text ? `<p>${p.text}</p>` : ph("Short project description: scope, size and role. Two to three sentences.")}
          </div>
        </li>`).join("\n");
  pages.push({ file: `experience/${slug}.html`, key: "exp", title: `${name} | Experience`, root: "../",
    desc: `MAG Consultant experience: ${name}.`,
    body: `    <nav class="cats" aria-label="Project categories">
      <div class="wrap">
        <ul>
          ${strip}
        </ul>
      </div>
    </nav>

${banner(name, "Category banner, 1920 × 480", "right", BANNERS[slug] && P("../", BANNERS[slug]))}

    <section class="section">
      <div class="wrap">
        <ul class="projects">
${rows}
        </ul>
      </div>
    </section>`});
}

for (const p of pages) {
  const path = join(OUT, p.file);
  mkdirSync(join(path, ".."), { recursive: true });
  writeFileSync(path, page(p));
}
console.log(`wrote ${pages.length} pages`);
