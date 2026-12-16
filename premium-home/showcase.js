const motionButtons=document.querySelectorAll('.motion-toggle');
function refreshMotionLabel(){const lang=document.documentElement.lang.slice(0,2);const dictionary=window.showcaseTranslations[lang]||window.showcaseTranslations.de;const paused=document.body.classList.contains('motion-paused');motionButtons.forEach(button=>{button.textContent=dictionary[paused?'resumeMotion':'pauseMotion'];button.setAttribute('aria-pressed',String(paused))});}
motionButtons.forEach(button=>button.addEventListener('click',()=>{document.body.classList.toggle('motion-paused');refreshMotionLabel()}));
new MutationObserver(refreshMotionLabel).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
refreshMotionLabel();

const marquees = document.querySelectorAll('.marquee');
if ('IntersectionObserver' in window) {
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.classList.toggle('marquee-offscreen', !entry.isIntersecting);
    }
  });
  for (const marquee of marquees) visibility.observe(marquee);
}
