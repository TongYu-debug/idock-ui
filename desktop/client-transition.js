const toLength = (ea) => (typeof ea == "number" ? `${ea}px` : ea),
  EFFECTS = {
    "slide-up": (ea, ta) => ({ transform: `translateY(${toLength(ta.distance ?? "100%")})` }),
    "slide-down": (ea, ta) => ({ transform: `translateY(calc(-1 * (${toLength(ta.distance ?? "100%")})))` }),
    "slide-left": (ea, ta) => ({ transform: `translateX(${toLength(ta.distance ?? "100%")})` }),
    "slide-right": (ea, ta) => ({
      transform: `translateX(calc(-1 * (${toLength(ta.distance ?? "calc(100% + 60px)")})))`,
    }),
    "viewport-up": (ea, ta) => ({
      transform: `translateY(${toLength(ta.distance ?? Math.max(0, window.innerHeight - ea.getBoundingClientRect().top))})`,
    }),
    "fade-up": (ea, ta) => ({ transform: `translateY(${toLength(ta.distance ?? 20)})`, opacity: 0 }),
    zoom: (ea, ta) => ({ transform: `scale(${ta.scale ?? 1.25})`, opacity: 0 }),
  };
function resolveAnimeFrames(ea, ta) {
  const na = ta.effect,
    aa = Object.hasOwn(EFFECTS, na) ? EFFECTS[na] : null;
  if (!aa) return null;
  const ra = aa(ea, ta),
    oa = getComputedStyle(ea),
    ia = oa.transform && oa.transform !== "none" ? oa.transform : "",
    sa = { transform: ia || "none" };
  return ((ra.transform += ia ? ` ${ia}` : ""), "opacity" in ra && (sa.opacity = oa.opacity), [ra, sa]);
}
const ANIME_DEFAULTS = Object.freeze({ easing: "cubic-bezier(0.43, 0.77, 0.16, 1.00)", duration: 200 });
class Anime {
  constructor(ta, na, aa) {
    ((this.manager = ta),
      (this.target = na),
      (this.options = aa),
      (this.animation = null),
      (this.phase = "idle"),
      (this.frame = null),
      (this.pending = null),
      (this.entered = null),
      (this.leaving = null));
  }
  entry() {
    return (this.entered || (this.entered = this.run("enter")), this.entered);
  }
  leave() {
    return this.leaving
      ? this.leaving
      : this.target
        ? (this.settle(!1), (this.leaving = this.run("leave")), this.leaving)
        : Promise.resolve(!1);
  }
  run(ta) {
    this.phase = ta;
    let na;
    const aa = new Promise((ia) => {
        na = ia;
      }),
      ra = { resolve: na };
    this.pending = ra;
    const oa = this.options.duration ?? ANIME_DEFAULTS.duration;
    try {
      const ia = resolveAnimeFrames(this.target, this.options);
      if (!ia || oa <= 0 || !this.target.animate || this.target.isConnected === !1) return (this.settle(!0), aa);
      this.animation = this.target.animate(ta === "leave" ? [...ia].reverse() : ia, {
        duration: oa,
        easing: this.options.easing ?? ANIME_DEFAULTS.easing,
        fill: "both",
      });
      const sa = () => {
        this.pending === ra && this.settle(!0);
      };
      (this.animation.finished.then(sa, sa),
        ta === "enter" &&
          (this.animation.pause(),
          (this.animation.currentTime = 0),
          (this.frame = requestAnimationFrame(() => {
            ((this.frame = null), !this.manager.paused && this.pending === ra && this.animation.play());
          }))));
    } catch {
      this.settle(!0);
    }
    return aa;
  }
  settle(ta) {
    (this.frame !== null && cancelAnimationFrame(this.frame), (this.frame = null));
    const na = this.pending;
    this.pending = null;
    const aa = this.animation;
    ((this.animation = null), aa == null || aa.cancel());
    const ra = aa == null ? void 0 : aa.effect;
    (ra && "target" in ra && (ra.target = null),
      ta &&
        (this.phase === "leave"
          ? (this.manager.forget(this), (this.target = null), (this.phase = "left"))
          : (this.phase = "entered")),
      na == null || na.resolve(ta));
  }
  pause() {
    var ta;
    this.phase === "enter" && ((ta = this.animation) == null || ta.pause());
  }
  resume() {
    var ta;
    this.phase === "enter" && this.frame === null && ((ta = this.animation) == null || ta.play());
  }
  destroy() {
    (this.manager.forget(this), this.settle(!1), (this.target = null), (this.phase = "destroyed"));
  }
}
class AnimeManager {
  constructor() {
    ((this.animeInstanceList = []), (this.paused = !1), (this.pauseListeners = new Set()));
  }
  subscribePaused(ta) {
    return (this.pauseListeners.add(ta), ta(this.paused), () => this.pauseListeners.delete(ta));
  }
  get(ta) {
    return this.animeInstanceList.find((na) => na.target === ta);
  }
  create(ta, na) {
    this.remove(ta);
    const aa = new Anime(this, ta, { effect: "zoom", ...na });
    return (this.animeInstanceList.push(aa), aa);
  }
  add(ta, na = {}) {
    const aa = this.create(ta, na);
    return (aa.entry(), aa);
  }
  leave(ta, na = {}) {
    return (this.get(ta) ?? this.create(ta, na)).leave();
  }
  remove(ta) {
    var na;
    (na = this.get(ta)) == null || na.destroy();
  }
  forget(ta) {
    const na = this.animeInstanceList.indexOf(ta);
    na !== -1 && this.animeInstanceList.splice(na, 1);
  }
  clearWithin(ta) {
    const na = (aa) => aa && (ta === aa || (ta == null ? void 0 : ta.contains(aa)));
    for (const aa of [...this.animeInstanceList]) na(aa.target) && aa.destroy();
  }
  pauseAllAnimeInstances() {
    if (!this.paused) {
      this.paused = !0;
      for (const ta of this.pauseListeners) ta(!0);
      for (const ta of this.animeInstanceList) ta.pause();
    }
  }
  resumeAllAnimeInstances() {
    var ta;
    if (this.paused) {
      this.paused = !1;
      for (const na of this.pauseListeners) na(!1);
      for (const na of [...this.animeInstanceList])
        ((ta = na.target) == null ? void 0 : ta.isConnected) === !1 ? na.destroy() : na.resume();
    }
  }
}
