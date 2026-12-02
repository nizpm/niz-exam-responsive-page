// Menu mobile
const menuOpen = document.querySelector(".button_nav_open")
const menuClose = document.querySelector(".button_nav_close")
//
const nav375 = document.querySelector(".nav375")
const opacityNav = document.querySelector(".opacity_nav")


menuOpen.addEventListener("click", () => {
  nav375.classList.add("active")
  nav375.classList.add("active_padding")
  opacityNav.classList.add("shadow")
})


menuClose.addEventListener("click", () => {
  nav375.classList.remove("active")
  opacityNav.classList.remove("shadow")

  setTimeout(() => {
    nav375.classList.remove("active_padding")
  }, 50);
})



// Drop del nav
const dropNav375 = document.querySelectorAll(".drop_nav_375")
//
const linksDrop375 = document.querySelectorAll(".list_drop_nav375")
const expand = document.querySelectorAll(".expand")


for (let i = 0; i < dropNav375.length; i++) {
  dropNav375[i].addEventListener("click", () => {
    linksDrop375[i].classList.toggle("active")
    
    expand[i].classList.toggle("activesvg")
  })
}







// Portfolio: filtro por pais con transicion suave
const filtros = [
  { boton: document.querySelector("#all"), clase: null },
  { boton: document.querySelector("#canada"), clase: "canada" },
  { boton: document.querySelector("#dubai"), clase: "dubai" },
  { boton: document.querySelector("#australia"), clase: "australia" },
  { boton: document.querySelector("#germany"), clase: "alemania" },
]
const galeria = document.querySelector(".portfolio .container .gallery")
const items = [...galeria.querySelectorAll(".card")]

const reducirMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches
const MS_SALIDA = reducirMovimiento ? 0 : 250
const MS_MOVER = reducirMovimiento ? 0 : 450
const MS_ENTRADA = reducirMovimiento ? 0 : 350
const SUAVE = "cubic-bezier(0.2, 0.8, 0.2, 1)"

let animacionesActivas = []
let versionFiltro = 0

function animar(el, frames, opciones) {
  const a = el.animate(frames, opciones)
  animacionesActivas.push(a)
  return a
}

// true si todas terminaron, false si alguna se cancelo
function esperar(animaciones) {
  return Promise.all(animaciones.map(a => a.finished)).then(() => true, () => false)
}

async function activar(filtro) {
  filtros.forEach(f => f.boton.classList.toggle("foco_active", f === filtro))

  const miVersion = ++versionFiltro
  animacionesActivas.forEach(a => a.cancel())
  animacionesActivas = []

  const debeVerse = c => !filtro.clase || c.classList.contains(filtro.clase)
  const visibles = items.filter(c => !c.classList.contains("display_none"))
  const salen = visibles.filter(c => !debeVerse(c))
  const quedan = visibles.filter(debeVerse)
  const entran = items.filter(c => c.classList.contains("display_none") && debeVerse(c))

  if (!salen.length && !entran.length) return

  // 1. Las tarjetas que sobran se desvanecen
  if (salen.length && MS_SALIDA) {
    const salidas = salen.map(c => animar(c, [
      { opacity: 1, transform: "scale(1)" },
      { opacity: 0, transform: "scale(0.92)" },
    ], { duration: MS_SALIDA, easing: "ease-out", fill: "forwards" }))

    if (!(await esperar(salidas)) || miVersion !== versionFiltro) return
  }

  // 2. Mide, reacomoda y anima el cambio de lugar (tecnica FLIP)
  const altoAntes = galeria.offsetHeight
  const antes = quedan.map(c => c.getBoundingClientRect())

  salen.forEach(c => c.classList.add("display_none"))
  entran.forEach(c => c.classList.remove("display_none"))
  animacionesActivas.forEach(a => a.cancel())
  animacionesActivas = []

  const despues = quedan.map(c => c.getBoundingClientRect())
  const altoDespues = galeria.offsetHeight

  quedan.forEach((c, i) => {
    const dx = antes[i].left - despues[i].left
    const dy = antes[i].top - despues[i].top
    if (dx || dy) {
      animar(c, [
        { transform: `translate(${dx}px, ${dy}px)` },
        { transform: "translate(0, 0)" },
      ], { duration: MS_MOVER, easing: SUAVE })
    }
  })

  // 3. Las nuevas aparecen con un fundido
  entran.forEach(c => animar(c, [
    { opacity: 0, transform: "scale(0.92)" },
    { opacity: 1, transform: "scale(1)" },
  ], { duration: MS_ENTRADA, delay: MS_MOVER * 0.4, easing: "ease-out", fill: "backwards" }))

  // La galeria cambia de alto suavemente, para que lo de abajo no brinque
  if (altoAntes !== altoDespues) {
    animar(galeria, [
      { height: `${altoAntes}px` },
      { height: `${altoDespues}px` },
    ], { duration: MS_MOVER, easing: SUAVE })
  }
}

filtros.forEach(f => f.boton.addEventListener("click", () => activar(f)))
filtros[0].boton.classList.add("foco_active")


// Slider 1: opiniones (6 tarjetas reales + 3 duplicadas para el efecto infinito)
const slider = document.querySelector(".slider")
const control = document.querySelectorAll(".control_slider")
const totalSlides = control.length
let posicion = 0
let timerSlider
let timerReinicio
let arrastrandoSlider = false
let inicioSliderX = 0
let dxSlider = 0

// Distancia real entre dos tarjetas (incluye el gap)
function pasoSlider() {
  return slider.children[1].offsetLeft - slider.children[0].offsetLeft
}

function ponerTransform(px, conAnimacion) {
  slider.classList.toggle("transition", conAnimacion)
  slider.style.transform = `translateX(${px}px)`
}

function irA(indice) {
  clearTimeout(timerReinicio)
  posicion = indice
  ponerTransform(-pasoSlider() * posicion, true)
  control.forEach((c, i) => c.classList.toggle("foco", i === posicion % totalSlides))

  // Al llegar a las tarjetas duplicadas, vuelve al inicio sin animacion
  if (posicion === totalSlides) {
    timerReinicio = setTimeout(() => {
      ponerTransform(0, false)
      posicion = 0
    }, 500)
  }
}

function iniciarAutoplaySlider() {
  clearInterval(timerSlider)
  timerSlider = setInterval(() => {
    if (!arrastrandoSlider) irA(posicion + 1)
  }, 3000)
}

control.forEach((c, i) => c.addEventListener("click", () => {
  irA(i)
  iniciarAutoplaySlider()
}))

// Arrastre con mouse y tactil
slider.addEventListener("pointerdown", (e) => {
  if (e.pointerType === "mouse" && e.button !== 0) return

  clearInterval(timerSlider)
  clearTimeout(timerReinicio)
  if (posicion === totalSlides) posicion = 0
  ponerTransform(-pasoSlider() * posicion, false)

  arrastrandoSlider = true
  inicioSliderX = e.clientX
  dxSlider = 0
  slider.style.cursor = "grabbing"
  slider.setPointerCapture(e.pointerId)
})

slider.addEventListener("pointermove", (e) => {
  if (!arrastrandoSlider) return
  dxSlider = e.clientX - inicioSliderX

  // Cambia a la copia del final (y viceversa) para poder arrastrar hacia ambos lados
  if (dxSlider > 0 && posicion === 0) posicion = totalSlides
  else if (dxSlider < 0 && posicion === totalSlides) posicion = 0

  ponerTransform(-pasoSlider() * posicion + dxSlider, false)
})

function soltarSlider() {
  if (!arrastrandoSlider) return
  arrastrandoSlider = false
  slider.style.cursor = "grab"

  const umbral = pasoSlider() * 0.2
  if (dxSlider < -umbral) irA(posicion + 1)
  else if (dxSlider > umbral) irA(posicion - 1)
  else irA(posicion)

  iniciarAutoplaySlider()
}

slider.addEventListener("pointerup", soltarSlider)
slider.addEventListener("pointercancel", soltarSlider)
slider.addEventListener("dragstart", (e) => e.preventDefault())
slider.style.touchAction = "pan-y"
slider.style.userSelect = "none"
slider.style.cursor = "grab"

window.addEventListener("resize", () => ponerTransform(-pasoSlider() * posicion, false))

iniciarAutoplaySlider()


// Slider 2 / Slider Manual: carrusel de iconos arrastrable (mouse y tactil)
const sliderIcons = document.querySelector(".slider_icons")
const tarjetasIconos = sliderIcons.querySelectorAll(".card_slider")
const originales = sliderIcons.querySelectorAll(".card_slider:not(.duplicado)").length

let posIconos = 0 // desplazamiento en px
let arrastrando = false
let seMovio = false
let inicioX = 0
let inicioPos = 0
let timerIconos
let timerAjuste

const anchoCard = () => tarjetasIconos[0].getBoundingClientRect().width
const largoLoop = () => anchoCard() * originales

function mover(px, conAnimacion) {
  sliderIcons.classList.toggle("cero_transition", !conAnimacion)
  posIconos = px
  sliderIcons.style.transform = `translateX(${-px}px)`
}

// Posicion real en pantalla, tambien a mitad de una animacion
function posicionActual() {
  const m = new DOMMatrixReadOnly(getComputedStyle(sliderIcons).transform)
  return -m.m41
}

// Si se paso del largo de las tarjetas originales, vuelve al inicio sin animacion
function normalizar() {
  const largo = largoLoop()
  const normal = ((posIconos % largo) + largo) % largo
  if (Math.abs(normal - posIconos) > 0.5) mover(normal, false)
}

function avanzar() {
  clearTimeout(timerAjuste)
  mover(posIconos + anchoCard(), true)
  timerAjuste = setTimeout(normalizar, 520)
}

function iniciarAutoplayIconos() {
  clearInterval(timerIconos)
  timerIconos = setInterval(() => {
    if (!arrastrando) avanzar()
  }, 3000)
}

sliderIcons.addEventListener("pointerdown", (e) => {
  if (e.pointerType === "mouse" && e.button !== 0) return

  clearTimeout(timerAjuste)
  mover(posicionActual(), false)
  normalizar()

  arrastrando = true
  seMovio = false
  inicioX = e.clientX
  inicioPos = posIconos
  sliderIcons.classList.add("grabbin")
  sliderIcons.setPointerCapture(e.pointerId)
})

sliderIcons.addEventListener("pointermove", (e) => {
  if (!arrastrando) return

  const dx = e.clientX - inicioX
  if (Math.abs(dx) > 5) seMovio = true
  posIconos = inicioPos - dx

  // Da la vuelta mientras arrastras
  const largo = largoLoop()
  if (posIconos < 0) {
    posIconos += largo
    inicioPos += largo
  } else if (posIconos >= largo) {
    posIconos -= largo
    inicioPos -= largo
  }

  sliderIcons.style.transform = `translateX(${-posIconos}px)`
})

function soltar() {
  if (!arrastrando) return
  arrastrando = false
  sliderIcons.classList.remove("grabbin")

  const ancho = anchoCard()
  mover(Math.round(posIconos / ancho) * ancho, true)
  timerAjuste = setTimeout(normalizar, 520)
  iniciarAutoplayIconos()
}

sliderIcons.addEventListener("pointerup", soltar)
sliderIcons.addEventListener("pointercancel", soltar)

// Si arrastraste, no dispares el clic del enlace de la tarjeta
sliderIcons.addEventListener("click", (e) => {
  if (seMovio) {
    e.preventDefault()
    e.stopPropagation()
  }
}, true)

sliderIcons.addEventListener("dragstart", (e) => e.preventDefault())
sliderIcons.style.touchAction = "pan-y"
sliderIcons.style.userSelect = "none"

window.addEventListener("resize", () => mover(0, false))

iniciarAutoplayIconos()


// Acordeon
const elementos = document.querySelectorAll(".element")
const drops = document.querySelectorAll(".acordeon_drop")
const flechas = document.querySelectorAll(".expand_acordeon")

elementos.forEach((elemento, i) => {
  elemento.addEventListener("click", () => {
    const estabaAbierto = drops[i].classList.contains("drop_active")

    drops.forEach(d => d.classList.remove("drop_active"))
    flechas.forEach(f => f.classList.remove("active"))

    if (!estabaAbierto) {
      drops[i].classList.add("drop_active")
      flechas[i].classList.add("active")
    }
  })
})


// Boton scroll
const button_scroll = document.querySelector(".scroll_top")
const header = document.querySelector(".header")

window.addEventListener("scroll", () => {
  if (window.scrollY > 100) {
    button_scroll.classList.remove("hidden")
    header.classList.add("scroll")
  } else {
    button_scroll.classList.add("hidden")
    header.classList.remove("scroll")
  }
})