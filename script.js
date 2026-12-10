/* ===== Réglages ===== */
const WHATSAPP_NUMBER = "212600000000"; // ← remplacez par votre numéro (format international, sans +)
const FREE_SHIPPING = 500;               // livraison gratuite à partir de (DH)
const SIZES = ["S", "M", "L", "XL"];

/* ===== Produits ===== */
const PRODUCTS = [
  { id: "tshirt", name: "T-shirt oversize blanc", cat: "hauts", price: 149, tag: "Best-seller",
    img: "images/tshirt.jpeg", pos: "50% 50%",
    desc: "Coton épais 220 g, coupe ample, logo MY brodé bleu sur la poitrine." },
  { id: "hoodie", name: "Hoodie zippé noir", cat: "hauts", price: 399,
    img: "images/hoodie.jpeg", pos: "50% 50%",
    desc: "Molleton doux, capuche doublée, deux poches kangourou, logo blanc brodé." },
  { id: "jogging", name: "Jogging noir", cat: "bas", price: 299,
    img: "images/jogging.jpeg", pos: "50% 50%",
    desc: "Taille élastique avec cordon, bas de jambe resserré, poches latérales." },
  { id: "ensemble", name: "Ensemble hoodie + jogging noir", cat: "ensembles", price: 649, tag: "-100 DH", wide: true,
    img: "images/ensemble.jpeg", pos: "50% 50%",
    desc: "Le hoodie zippé et le jogging assortis, vendus ensemble au meilleur prix (au lieu de 698 DH)." },
  // Les photos ci-dessous contiennent déjà le badge « -100 DH » : pas de "tag" ici.
  { id: "chic", name: "Ensemble chic top satin + pantalon évasé", cat: "ensembles", price: 549, half: true, portrait: true,
    img: "images/chic-set.jpeg", pos: "50% 50%",
    desc: "Top satin noir à épaules dénudées et volant, pantalon évasé écru avec ceinture et étoile noire." },
  { id: "robe", name: "Robe royale bordeaux", cat: "robes", price: 499, half: true, portrait: true,
    img: "images/royal-dress.jpeg", pos: "50% 50%",
    desc: "Robe en satin bordeaux, col V, taille marquée et jupe à trois volants." },
];

/* ===== Utilitaires ===== */
const $ = (s) => document.querySelector(s);
const fmt = (n) => n.toLocaleString("fr-FR") + " DH";
let cart = [];
try { cart = JSON.parse(localStorage.getItem("mystore-cart")) || []; } catch (e) { cart = []; }
const save = () => { try { localStorage.setItem("mystore-cart", JSON.stringify(cart)); } catch (e) {} };

/* ===== Catalogue ===== */
const selected = {}; // taille choisie par produit
function renderGrid(filter = "all") {
  const list = PRODUCTS.filter(p => filter === "all" || p.cat === filter);
  $("#grid").innerHTML = list.map(p => {
    const size = selected[p.id] || "M";
    return `
    <article class="card ${p.wide ? "wide" : ""} ${p.half ? "half" : ""}">
      <div class="img-wrap ${p.portrait ? "portrait" : ""}">
        <img src="${p.img}" alt="${p.name}" style="object-position:${p.pos}" loading="lazy">
        ${p.tag ? `<span class="tag">${p.tag}</span>` : ""}
      </div>
      <div class="info">
        <div class="row"><h3>${p.name}</h3><span class="price">${fmt(p.price)}</span></div>
        <p class="desc">${p.desc}</p>
        <div class="sizes" role="group" aria-label="Taille">
          ${SIZES.map(s => `<button class="size ${s === size ? "sel" : ""}" data-id="${p.id}" data-size="${s}">${s}</button>`).join("")}
        </div>
        <button class="add" data-add="${p.id}">Ajouter au panier</button>
      </div>
    </article>`;
  }).join("");
}

$("#grid").addEventListener("click", (e) => {
  const sizeBtn = e.target.closest(".size");
  if (sizeBtn) {
    selected[sizeBtn.dataset.id] = sizeBtn.dataset.size;
    sizeBtn.parentElement.querySelectorAll(".size").forEach(b => b.classList.toggle("sel", b === sizeBtn));
    return;
  }
  const add = e.target.closest("[data-add]");
  if (add) addToCart(add.dataset.add, selected[add.dataset.add] || "M");
});

document.querySelectorAll(".chip").forEach(chip => chip.addEventListener("click", () => {
  document.querySelectorAll(".chip").forEach(c => c.classList.toggle("active", c === chip));
  renderGrid(chip.dataset.filter);
}));

/* ===== Panier ===== */
function addToCart(id, size) {
  const line = cart.find(i => i.id === id && i.size === size);
  line ? line.qty++ : cart.push({ id, size, qty: 1 });
  save(); renderCart();
  const p = PRODUCTS.find(x => x.id === id);
  toast(`${p.name} (${size}) ajouté au panier`);
}
function changeQty(id, size, d) {
  const line = cart.find(i => i.id === id && i.size === size);
  if (!line) return;
  line.qty += d;
  if (line.qty <= 0) cart = cart.filter(i => i !== line);
  save(); renderCart();
}
function removeLine(id, size) {
  cart = cart.filter(i => !(i.id === id && i.size === size));
  save(); renderCart();
}
const total = () => cart.reduce((s, i) => s + PRODUCTS.find(p => p.id === i.id).price * i.qty, 0);

function renderCart() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  $("#cartCount").textContent = count;
  $("#checkout").disabled = count === 0;
  $("#cartItems").innerHTML = count === 0
    ? `<p class="empty">Votre panier est vide.<br>Choisissez une taille puis ajoutez un article.</p>`
    : cart.map(i => {
        const p = PRODUCTS.find(x => x.id === i.id);
        return `
        <div class="item">
          <img src="${p.img}" alt="" style="object-position:${p.pos}">
          <div>
            <h4>${p.name}</h4><small>Taille ${i.size} · ${fmt(p.price)}</small>
            <div class="qty">
              <button data-q="-1" data-id="${i.id}" data-size="${i.size}" aria-label="Retirer une unité">−</button>
              <span>${i.qty}</span>
              <button data-q="1" data-id="${i.id}" data-size="${i.size}" aria-label="Ajouter une unité">+</button>
            </div>
          </div>
          <div>
            <div class="item-price">${fmt(p.price * i.qty)}</div>
            <button class="remove" data-rm="1" data-id="${i.id}" data-size="${i.size}">Supprimer</button>
          </div>
        </div>`;
      }).join("");
  const t = total();
  $("#cartTotal").textContent = fmt(t);
  $("#shipNote").textContent = count === 0 ? "" :
    t >= FREE_SHIPPING ? "Livraison gratuite pour cette commande."
    : `Plus que ${fmt(FREE_SHIPPING - t)} pour la livraison gratuite.`;
}

$("#cartItems").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.q) changeQty(b.dataset.id, b.dataset.size, +b.dataset.q);
  if (b.dataset.rm) removeLine(b.dataset.id, b.dataset.size);
});

/* Commande via WhatsApp */
$("#checkout").addEventListener("click", () => {
  const lines = cart.map(i => {
    const p = PRODUCTS.find(x => x.id === i.id);
    return `• ${i.qty} × ${p.name} (taille ${i.size}) – ${fmt(p.price * i.qty)}`;
  }).join("\n");
  const msg = `Bonjour MY Store, je souhaite commander :\n${lines}\n\nTotal : ${fmt(total())}\nNom, ville et adresse de livraison :`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
});
$("#waContact").href = `https://wa.me/${WHATSAPP_NUMBER}`;

/* ===== Tiroir, menu, notification ===== */
const drawer = $("#drawer"), overlay = $("#overlay");
function setDrawer(open) {
  drawer.classList.toggle("open", open);
  overlay.classList.toggle("show", open);
  drawer.setAttribute("aria-hidden", String(!open));
  document.body.style.overflow = open ? "hidden" : "";
}
$("#openCart").addEventListener("click", () => setDrawer(true));
$("#closeCart").addEventListener("click", () => setDrawer(false));
overlay.addEventListener("click", () => setDrawer(false));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setDrawer(false); });

const nav = $("#nav"), burger = $("#burger");
burger.addEventListener("click", () => {
  burger.setAttribute("aria-expanded", String(nav.classList.toggle("open")));
});
nav.addEventListener("click", (e) => { if (e.target.tagName === "A") nav.classList.remove("open"); });

let toastTimer;
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

/* ===== Démarrage ===== */
renderGrid();
renderCart();