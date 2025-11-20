document.addEventListener('DOMContentLoaded', () => {
  const slider = document.querySelector('.hero-slider')
  if (!slider) return
  const data = window.HERO_SLIDES || []
  const interval = Number(slider.dataset.interval || 6000)
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  
  const originalSlides = data.map(item => {
    const slide = document.createElement('div')
    slide.className = 'hero-slide'
    
    // Create image wrapper for Ken Burns effect
    const imgWrapper = document.createElement('div')
    imgWrapper.className = 'hero-image-wrapper'
    const img = document.createElement('img')
    img.src = item.image
    img.alt = 'your slider image ' + item.title
    img.className = 'hero-image'
    imgWrapper.appendChild(img)
    
    const box = document.createElement('div')
    box.className = 'hero-content'
    const h2 = document.createElement('h2')
    h2.textContent = item.title
    h2.className = 'hero-title'
    const a = document.createElement('a')
    a.className = 'hero-link'
    a.textContent = 'READ MORE'
    a.href = item.link || '#'
    box.appendChild(h2)
    box.appendChild(a)
    slide.appendChild(imgWrapper)
    slide.appendChild(box)
    return slide
  })
  
  if (originalSlides.length === 0) return

  const track = document.createElement('div')
  track.className = 'hero-track'
  originalSlides.forEach(s => track.appendChild(s))

  const firstClone = originalSlides[0].cloneNode(true)
  const lastClone = originalSlides[originalSlides.length - 1].cloneNode(true)
  track.insertBefore(lastClone, track.firstChild)
  track.appendChild(firstClone)
  slider.appendChild(track)

  const dots = document.createElement('div')
  dots.className = 'hero-dots'
  originalSlides.forEach((_, i) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = i === 0 ? 'dot active' : 'dot'
    b.setAttribute('aria-label', 'Slide ' + (i + 1))
    b.addEventListener('click', () => goTo(i))
    dots.appendChild(b)
  })
  slider.appendChild(dots)

  let index = 1
  let timer
  let isTransitioning = false // CRITICAL: Prevent race conditions

  let width = slider.clientWidth
  
  function animateSlideContent(slide, direction = 'in') {
    const title = slide.querySelector('.hero-title')
    const link = slide.querySelector('.hero-link')
    const image = slide.querySelector('.hero-image')
    
    if (direction === 'in') {
      if (title) {
        title.style.transition = 'none'
        title.style.transform = 'translateY(50px)'
        title.style.opacity = '0'
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            title.style.transition = 'transform 1.2s cubic-bezier(0.22, 1, 0.36, 1), opacity 1s ease-out'
            title.style.transform = 'translateY(0)'
            title.style.opacity = '1'
          })
        })
      }
      if (link) {
        link.style.transition = 'none'
        link.style.transform = 'translateY(50px)'
        link.style.opacity = '0'
        setTimeout(() => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              link.style.transition = 'transform 1.2s cubic-bezier(0.22, 1, 0.36, 1), opacity 1s ease-out'
              link.style.transform = 'translateY(0)'
              link.style.opacity = '1'
            })
          })
        }, 300)
      }
      
      // Enhanced Ken Burns effect - slower and more dramatic
      if (image) {
        image.style.transform = 'scale(1.15)'
        image.style.transition = 'transform 12s cubic-bezier(0.22, 1, 0.36, 1)'
        setTimeout(() => {
          image.style.transform = 'scale(1.0)'
        }, 200)
      }
    } else {
      if (image) {
        image.style.transition = 'none'
        image.style.transform = 'scale(1.15)'
      }
    }
  }

  function render(skipTransition = false) {
    if (skipTransition) {
      track.style.transition = 'none'
    } else {
      track.style.transition = 'transform 1.4s cubic-bezier(0.22, 1, 0.36, 1)'
    }
    track.style.transform = `translateX(${-index * width}px)`
    
    if (skipTransition) {
      // Force reflow properly
      track.offsetHeight
      track.style.transition = ''
    }
    
    const current = (index - 1 + originalSlides.length) % originalSlides.length
    Array.from(dots.children).forEach((d, i) => d.classList.toggle('active', i === current))
    
    const currentSlide = track.children[index]
    if (currentSlide) {
      const delay = skipTransition ? 0 : 300
      setTimeout(() => animateSlideContent(currentSlide, 'in'), delay)
    }
  }

  function goTo(i) {
    if (isTransitioning) return // Prevent double clicks
    index = i + 1
    render()
    reset()
  }

  function next() {
    if (isTransitioning) return // KEY FIX: Block rapid scrolling
    isTransitioning = true
    index += 1
    render()
  }

  function prev() {
    if (isTransitioning) return // KEY FIX: Block rapid scrolling
    isTransitioning = true
    index -= 1
    render()
  }

  track.addEventListener('transitionend', () => {
    // Handle infinite loop repositioning
    if (index === 0) {
      index = originalSlides.length
      render(true) // Skip transition
    } else if (index === originalSlides.length + 1) {
      index = 1
      render(true) // Skip transition
    }
    isTransitioning = false // KEY FIX: Re-enable scrolling
  })

  render()

  function reset() {
    clearInterval(timer)
    timer = setInterval(next, interval)
  }
  if (!prefersReduced) reset()

  // Debounce wheel events to prevent spam
  let wheelTimeout
  slider.addEventListener('wheel', e => {
    if (!e.shiftKey || isTransitioning) return
    e.preventDefault()
    
    // Clear previous wheel timeout
    clearTimeout(wheelTimeout)
    
    wheelTimeout = setTimeout(() => {
      const h = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      if (h < 0) prev()
      else next()
      reset()
    }, 50) // Debounce by 50ms
    
  }, { passive: false })

  window.addEventListener('resize', () => {
    width = slider.clientWidth
    render(true) // Skip transition on resize
  })
  // Touch swipe navigation
  let sx = 0, sy = 0, moved = false
  const THRESH = 24
  slider.addEventListener('touchstart', e => {
    const t = e.changedTouches[0]
    sx = t.clientX; sy = t.clientY; moved = false
  }, { passive: true })
  slider.addEventListener('touchmove', () => { moved = true }, { passive: true })
  slider.addEventListener('touchend', e => {
    const t = e.changedTouches[0]
    const dx = t.clientX - sx
    const dy = t.clientY - sy
    if (moved && Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > THRESH) {
      if (dx < 0) next(); else prev(); reset()
    }
  })
  
  // Pause on hover (accessibility)
  slider.addEventListener('mouseenter', () => clearInterval(timer))
  slider.addEventListener('mouseleave', () => { if (!prefersReduced) reset() })
  slider.addEventListener('touchstart', () => clearInterval(timer))
  slider.addEventListener('touchend', () => { if (!prefersReduced) reset() })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearInterval(timer)
    else if (!prefersReduced) reset()
  })
})
