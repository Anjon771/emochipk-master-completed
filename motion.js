// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // The hammer walks along the sole, drives each nail in, then the shoe is turned over
  const nl = [...document.querySelectorAll(".nail")], NX = [[145, 303], [173, 302], [201, 301], [229, 301], [258, 301], [286, 302], [314, 303], [427, 307], [455, 307], [483, 308]];
  function scene(p) {
    const k = part(p, 0.03, 0.77) * 10, i = Math.min(9, Math.floor(k)), t = k - i, f = part(p, 0.81, 0.93), away = part(p, 0.77, 0.82);
    nl.forEach((n, j) => n.setAttribute("transform", `translate(0 ${j < i ? 36 : j === i ? 36 * part(t, 0.6, 0.68) : 0})`));
    const sw = t < 0.5 ? Math.sin(part(t, 0, 0.5) * Math.PI / 2) : 1 - part(t, 0.5, 0.64), x0 = NX[Math.max(0, i - 1)], x1 = NX[i], m = part(t, 0, 0.45);
    $("ham").setAttribute("transform", `translate(${x0[0] + (x1[0] - x0[0]) * m + away * 260} ${x1[1] - (t < 0.6 ? 40 : 40 - 36 * part(t, 0.6, 0.68)) - away * 260})`);
    $("hm").setAttribute("transform", `rotate(${sw * 42} 170 -52)`); $("ham").style.opacity = 1 - away;
    $("spk").setAttribute("transform", `translate(${x1[0]} ${x1[1]})`); $("spk").style.opacity = t > 0.62 && t < 0.86 && !away ? 1 : 0;
    const c = Math.cos(f * Math.PI); $("sx").setAttribute("transform", `scale(1 ${-(Math.abs(c) < 0.03 ? 0.03 : c)})`); $("shoe").setAttribute("transform", `translate(300 ${300 + f * 246 - Math.sin(f * Math.PI) * 120})`);
    $("nl").style.opacity = f > 0 ? 0 : 1; $("last").style.opacity = 1 - part(p, 0.78, 0.83);
  }
  const AT = [0, 0.24, 0.5, 0.8]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
