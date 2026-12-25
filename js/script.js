/* MENU MOBILE: il pulsante a tre linee apre e chiude le voci */
const header = document.querySelector(".header");
const menuPulsante = document.querySelector(".menu-pulsante");

function apriMenu(aperto) {
  header.classList.toggle("menu-aperto", aperto);
  menuPulsante.setAttribute("aria-expanded", aperto);
  menuPulsante.setAttribute("aria-label", aperto ? "Chiudi il menu" : "Apri il menu");
}

menuPulsante.addEventListener("click", function () {
  apriMenu(!header.classList.contains("menu-aperto"));
});

/* quando si sceglie una voce il menu si richiude */
document.querySelectorAll(".voce-menu a").forEach(function (voce) {
  voce.addEventListener("click", function () {
    apriMenu(false);
  });
});


/* BARRA DEL MENU: appena si scorre diventa più sottile */
function controllaBarra() {
  header.classList.toggle("header-sottile", window.scrollY > 50);
}

window.addEventListener("scroll", controllaBarra, { passive: true });
controllaBarra();


/* GALLERIE: le immagini scorrono in fila, come su un nastro */
document.querySelectorAll(".galleria").forEach(function (galleria) {
  const immagini = galleria.querySelectorAll(".galleria-img");
  const sinistra = galleria.querySelector(".freccetta-sinistra");
  const destra = galleria.querySelector(".freccetta-destra");
  const ultima = immagini.length - 1;
  let attuale = 0;

  /* crea il nastro e ci mette dentro tutte le immagini */
  const nastro = document.createElement("div");
  nastro.className = "galleria-nastro";
  galleria.prepend(nastro);
  immagini.forEach(function (immagine) {
    nastro.append(immagine);
  });

  function mostra(numero) {
    /* non va mai prima della prima o dopo l'ultima */
    attuale = Math.max(0, Math.min(numero, ultima));
    nastro.style.transform = "translateX(-" + attuale * 100 + "%)";

    sinistra.classList.toggle("nascosta", attuale === 0);
    destra.classList.toggle("nascosta", attuale === ultima);
  }

  sinistra.addEventListener("click", function () {
    mostra(attuale - 1);
  });
  destra.addEventListener("click", function () {
    mostra(attuale + 1);
  });

  /* sul telefono si può anche scorrere con il dito */
  let inizioX = 0;
  let inizioY = 0;
  galleria.addEventListener("touchstart", function (evento) {
    inizioX = evento.touches[0].clientX;
    inizioY = evento.touches[0].clientY;
  }, { passive: true });
  galleria.addEventListener("touchend", function (evento) {
    const spostaX = evento.changedTouches[0].clientX - inizioX;
    const spostaY = evento.changedTouches[0].clientY - inizioY;
    if (Math.abs(spostaX) > 50 && Math.abs(spostaX) > Math.abs(spostaY)) {
      mostra(spostaX < 0 ? attuale + 1 : attuale - 1);
    }
  });

  mostra(0);
});


/* FASCICOLO: dice al CSS quanto è alto ogni progetto,
   e lo aggiorna quando cambia (schermo ruotato, immagini caricate...) */
const misuratore = new ResizeObserver(function (elementi) {
  elementi.forEach(function (elemento) {
    elemento.target.style.setProperty("--altezza", elemento.target.offsetHeight + "px");
  });
});

document.querySelectorAll(".progetto").forEach(function (progetto) {
  misuratore.observe(progetto);
});


/* FRECCE dell'elenco progetti: si disegnano quando appaiono scorrendo
   verso il basso e ogni volta che ci passa sopra il cursore */
function disegna(freccia) {
  freccia.classList.remove("da-disegnare");
  freccia.classList.add("si-disegna");
}

const guardaFrecce = new IntersectionObserver(function (elementi) {
  elementi.forEach(function (elemento) {
    const freccia = elemento.target;

    if (!elemento.isIntersecting && elemento.boundingClientRect.top > 0) {
      /* è ancora più in basso dello schermo: si nasconde e aspetta */
      freccia.classList.remove("si-disegna");
      freccia.classList.add("da-disegnare");
    } else if (elemento.intersectionRatio >= 0.4 && freccia.classList.contains("da-disegnare")) {
      /* se ne vede quasi metà: parte il disegno */
      disegna(freccia);
    }
  });
}, { threshold: [0, 0.4] });

document.querySelectorAll(".freccia").forEach(function (freccia) {
  guardaFrecce.observe(freccia);

  freccia.addEventListener("mouseenter", function () {
    disegna(freccia);
  });

  /* la classe si toglie solo alla fine, così il disegno si completa sempre */
  freccia.querySelector(".freccia-punta").addEventListener("animationend", function () {
    freccia.classList.remove("si-disegna");
  });
});


/* TESTI di About me e Passioni: entrano da sinistra ogni volta che si vedono */
const guardaTesti = new IntersectionObserver(function (elementi) {
  let ritardo = 0;

  elementi.forEach(function (elemento) {
    if (!elemento.isIntersecting) {
      /* uscito dallo schermo: si nasconde, pronto a rientrare */
      elemento.target.style.transitionDelay = "0s";
      elemento.target.classList.remove("visibile");
    } else if (elemento.intersectionRatio >= 0.2 && !elemento.target.classList.contains("visibile")) {
      /* se ne appaiono più insieme, entrano uno dopo l'altro */
      elemento.target.style.transitionDelay = ritardo + "s";
      ritardo += 0.2;
      elemento.target.classList.add("visibile");
    }
  });
}, { threshold: [0, 0.2] });

document.querySelectorAll(".about h2, .about p, .passioni h2, .passioni p").forEach(function (testo) {
  testo.classList.add("entrata");
  guardaTesti.observe(testo);
});
