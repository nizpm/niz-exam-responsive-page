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







// Portfolio: filtro por pais
const filtros = [
  { boton: document.querySelector("#all"), clase: null },
  { boton: document.querySelector("#canada"), clase: "canada" },
  { boton: document.querySelector("#dubai"), clase: "dubai" },
  { boton: document.querySelector("#australia"), clase: "australia" },
  { boton: document.querySelector("#germany"), clase: "alemania" },
]
const items = document.querySelectorAll(".card.canada, .card.dubai, .card.australia, .card.alemania")
const temporizadores = new WeakMap()

function mostrar(item, visible) {
  clearTimeout(temporizadores.get(item))

  if (visible) {
    item.classList.remove("display_none")
    temporizadores.set(item, setTimeout(() => {
      item.classList.remove("desactive")
      item.classList.add("active")
    }, 100))
  } else {
    item.classList.remove("active")
    item.classList.add("desactive")
    temporizadores.set(item, setTimeout(() => item.classList.add("display_none"), 500))
  }
}

function activar(filtro) {
  filtros.forEach(f => f.boton.classList.toggle("foco_active", f === filtro))
  items.forEach(item => mostrar(item, !filtro.clase || item.classList.contains(filtro.clase)))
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

// Distancia real entre dos tarjetas (incluye el gap)
function pasoSlider() {
  return slider.children[1].offsetLeft - slider.children[0].offsetLeft
}

function irA(indice) {
  clearTimeout(timerReinicio)
  posicion = indice
  slider.classList.add("transition")
  slider.style.transform = `translateX(-${pasoSlider() * posicion}px)`
  control.forEach((c, i) => c.classList.toggle("foco", i === posicion % totalSlides))

  // Al llegar a las tarjetas duplicadas, vuelve al inicio sin animacion
  if (posicion === totalSlides) {
    timerReinicio = setTimeout(() => {
      slider.classList.remove("transition")
      slider.style.transform = "translateX(0px)"
      posicion = 0
    }, 500)
  }
}

function iniciarAutoplaySlider() {
  clearInterval(timerSlider)
  timerSlider = setInterval(() => irA(posicion + 1), 3000)
}

control.forEach((c, i) => c.addEventListener("click", () => {
  irA(i)
  iniciarAutoplaySlider()
}))

window.addEventListener("resize", () => {
  slider.classList.remove("transition")
  slider.style.transform = `translateX(-${pasoSlider() * posicion}px)`
})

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