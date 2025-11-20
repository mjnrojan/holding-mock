const header = document.querySelector('.site-header')
const burger = document.querySelector('.burger')
const burgerIcon = burger ? burger.querySelector('.burger-icon') : null
const megaWho = document.getElementById('mega-who')
const megaWhat = document.getElementById('mega-what')
const megaFind = document.getElementById('mega-find')

function setHeaderSolid(on) {
  header.classList.toggle('solid', !!on)
}

function setHeaderPanel(panel) {
  header.classList.toggle('what', panel === 'what')
  header.classList.toggle('who', panel === 'who')
}

function animateMegaItems(container, delay = 0) {
  const items = container.querySelectorAll('li, .mega-title, .mega-desc')
  items.forEach((item, index) => {
    item.style.opacity = '0'
    item.style.transform = 'translateY(30px)'
    item.style.transition = 'opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1), transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)'
    
    setTimeout(() => {
      item.style.opacity = '1'
      item.style.transform = 'translateY(0)'
    }, delay + (index * 120))
  })
}

function openMega(panel) {
  if (megaFind) megaFind.classList.remove('open')
  megaWho.classList.remove('open')
  megaWhat.classList.remove('open')
  megaWho.hidden = panel !== 'who'
  megaWhat.hidden = panel !== 'what'
  if (megaFind) megaFind.hidden = true
  
  // Add staggered animation classes with slower timing
  if (panel === 'who') {
    megaWho.classList.add('open')
    setTimeout(() => animateMegaItems(megaWho, 400), 200)
  }
  if (panel === 'what') {
    megaWhat.classList.add('open')
    setTimeout(() => animateMegaItems(megaWhat, 400), 200)
  }
  
  megaWho.setAttribute('aria-modal', String(panel === 'who'))
  megaWhat.setAttribute('aria-modal', String(panel === 'what'))
  if (megaFind) megaFind.setAttribute('aria-modal', 'false')
  
  const isWhat = panel === 'what'
  burger.classList.toggle('open', isWhat)
  burger.setAttribute('aria-expanded', String(isWhat))
  if (burgerIcon) {
    burgerIcon.classList.toggle('fa-bars', !isWhat)
    burgerIcon.classList.toggle('fa-xmark', isWhat)
  }
  setHeaderSolid(true)
  setHeaderPanel(panel)
  document.querySelectorAll('.nav-item.has-mega .nav-link').forEach(l => l.classList.remove('active'))
  const activeBtn = document.querySelector(`.nav-item.has-mega[data-panel="${panel}"] .nav-link`)
  if (activeBtn) activeBtn.classList.add('active')
}

function closeMega() {
  if (megaFind) megaFind.classList.remove('open')
  megaWho.classList.remove('open')
  megaWhat.classList.remove('open')
  megaWho.hidden = true
  megaWhat.hidden = true
  if (megaFind) megaFind.hidden = true
  megaWho.setAttribute('aria-modal', 'false')
  megaWhat.setAttribute('aria-modal', 'false')
  if (megaFind) megaFind.setAttribute('aria-modal', 'false')
  // extras removed from markup
  burger.classList.remove('open')
  burger.setAttribute('aria-expanded', 'false')
  if (burgerIcon) {
    burgerIcon.classList.add('fa-bars')
    burgerIcon.classList.remove('fa-xmark')
  }
  setHeaderSolid(false)
  header.classList.remove('who', 'what')
  header.classList.remove('mega-all')
  document.querySelectorAll('.nav-item.has-mega .nav-link').forEach(l => l.classList.remove('active'))
}

document.querySelectorAll('.nav-item.has-mega .nav-link').forEach(btn => {
  const panel = btn.parentElement.dataset.panel
  btn.addEventListener('mouseenter', () => {
    if (window.matchMedia('(pointer:fine)').matches) openMega(panel)
  })
  btn.addEventListener('focusin', () => openMega(panel))
  btn.addEventListener('click', e => {
    e.preventDefault()
    openMega(panel)
  })
})

header.addEventListener('mouseleave', () => {
  if (window.matchMedia('(pointer:fine)').matches) closeMega()
})

burger.addEventListener('click', () => {
  const anyOpen = megaWhat.classList.contains('open') || megaWho.classList.contains('open')
  if (anyOpen) {
    closeMega()
    return
  }
  megaWho.hidden = false
  megaWhat.hidden = false
  if (megaFind) megaFind.hidden = false
  megaWho.classList.add('open')
  megaWhat.classList.add('open')
  if (megaFind) megaFind.classList.add('open')
  megaWho.setAttribute('aria-modal', 'true')
  megaWhat.setAttribute('aria-modal', 'true')
  if (megaFind) megaFind.setAttribute('aria-modal', 'true')
  // extras removed from markup
  burger.classList.add('open')
  burger.setAttribute('aria-expanded', 'true')
  if (burgerIcon) {
    burgerIcon.classList.remove('fa-bars')
    burgerIcon.classList.add('fa-xmark')
  }
  setHeaderSolid(true)
  header.classList.add('what')
  header.classList.add('mega-all')
})

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeMega()
})

document.addEventListener('click', e => {
  if (!header.contains(e.target)) closeMega()
})
