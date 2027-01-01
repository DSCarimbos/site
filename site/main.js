/* DS Carimbos — menu mobile e carrossel (sem bibliotecas) */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Menu mobile ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("menu");
  if (toggle && nav) {
    var setMenu = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
      nav.classList.toggle("is-open", open);
    };
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  /* ---------- Carrossel ---------- */
  var slider = document.querySelector("[data-slider]");
  if (!slider) return;

  var track = slider.querySelector(".slides");
  var slides = Array.prototype.slice.call(track.children);
  var dots = Array.prototype.slice.call(slider.querySelectorAll(".dot"));
  var btnPrev = slider.querySelector(".prev");
  var btnNext = slider.querySelector(".next");
  var btnPlay = slider.querySelector(".slider-play");

  var INTERVAL = 4000; // tempo entre slides, em milissegundos
  var index = 0;
  var timer = null;
  var userPaused = reduceMotion; // quem prefere menos movimento não recebe rotação automática
  var hovering = false;
  var raf = 0;

  function render() {
    dots.forEach(function (d, i) {
      d.setAttribute("aria-current", i === index ? "true" : "false");
    });
  }

  function goTo(i) {
    index = (i + slides.length) % slides.length;
    track.scrollTo({ left: index * track.clientWidth, behavior: reduceMotion ? "auto" : "smooth" });
    render();
  }

  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
  }
  function start() {
    stop();
    if (userPaused || hovering || document.hidden) return;
    timer = setInterval(function () { goTo(index + 1); }, INTERVAL);
  }
  function setPlaying(playing) {
    userPaused = !playing;
    btnPlay.dataset.playing = String(playing);
    btnPlay.setAttribute("aria-label", playing ? "Pausar rotação automática" : "Retomar rotação automática");
    track.setAttribute("aria-live", playing ? "off" : "polite");
    start();
  }
  function manual(i) {
    goTo(i);
    if (!userPaused) setPlaying(false); // depois de navegar à mão, a rotação automática para
  }

  track.addEventListener("scroll", function () {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function () {
      var i = Math.round(track.scrollLeft / track.clientWidth);
      if (i !== index && i >= 0 && i < slides.length) { index = i; render(); }
    });
  }, { passive: true });

  btnPrev.addEventListener("click", function () { manual(index - 1); });
  btnNext.addEventListener("click", function () { manual(index + 1); });
  dots.forEach(function (d, i) { d.addEventListener("click", function () { manual(i); }); });
  btnPlay.addEventListener("click", function () { setPlaying(userPaused); });

  slider.addEventListener("mouseenter", function () { hovering = true; stop(); });
  slider.addEventListener("mouseleave", function () { hovering = false; start(); });
  slider.addEventListener("focusin", function () { hovering = true; stop(); });
  slider.addEventListener("focusout", function () { hovering = false; start(); });
  track.addEventListener("touchstart", function () { if (!userPaused) setPlaying(false); }, { passive: true });
  document.addEventListener("visibilitychange", start);
  window.addEventListener("resize", function () {
    track.scrollTo({ left: index * track.clientWidth, behavior: "auto" });
  });

  setPlaying(!reduceMotion);
  render();
})();
