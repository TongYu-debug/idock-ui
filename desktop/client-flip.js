// idock home view transition. See assets.json.
const HOME_VIEW_FLIP_DURATION = 420,
  HOME_VIEW_FLIP_EASING = "cubic-bezier(0.43, 0.77, 0.16, 1)";
async function runHomeViewFlipSequence({
  prepare: ea,
  waitForLayout: ta,
  readFirstRects: na,
  applyLayout: aa,
  startAnimation: ra,
  shouldContinue: oa = () => !0,
} = {}) {
  if ((ea(), await ta(), !oa())) return { cancelled: !0, firstRects: null };
  const ia = na();
  return (
    aa(),
    await ta(),
    oa() ? (await ra(ia).finished, { cancelled: !1, firstRects: ia }) : { cancelled: !0, firstRects: ia }
  );
}
function collectHomeCardRects(ea, { includeContent: ta = !1 } = {}) {
  const na = new Map();
  return (
    !ea ||
      typeof ea.querySelectorAll != "function" ||
      ea.querySelectorAll("[data-home-card-key]").forEach((aa) => {
        var sa, la;
        const ra = (sa = aa.dataset) == null ? void 0 : sa.homeCardKey;
        if (!ra || typeof aa.getBoundingClientRect != "function") return;
        const oa = aa.getBoundingClientRect(),
          ia = { left: oa.left, top: oa.top, width: oa.width, height: oa.height };
        (ta &&
          ((ia.contentRects = new Map()),
          (la = aa.querySelectorAll) == null ||
            la.call(aa, "[data-home-flip-part]").forEach((ca) => {
              const ua = ca.getBoundingClientRect();
              let da = ua;
              if (ca.hasAttribute("data-home-flip-text")) {
                const pa = ca.ownerDocument.createRange();
                (pa.selectNodeContents(ca), (da = pa.getBoundingClientRect()));
              }
              ia.contentRects.set(ca.dataset.homeFlipPart, {
                left: da.left,
                top: da.top,
                width: da.width,
                height: da.height,
                originX: da.left - ua.left,
                originY: da.top - ua.top,
              });
            })),
          na.set(ra, ia));
      }),
    na
  );
}
function resolveHomeFlipTransform(ea, ta) {
  return !ea || !ta || ea.width <= 0 || ea.height <= 0 || ta.width <= 0 || ta.height <= 0
    ? null
    : {
        translateX: ea.left - ta.left,
        translateY: ea.top - ta.top,
        scaleX: ea.width / ta.width,
        scaleY: ea.height / ta.height,
      };
}
function formatHomeFlipTransform(ea) {
  return `translate(${ea.translateX}px, ${ea.translateY}px) scale(${ea.scaleX}, ${ea.scaleY})`;
}
function createHomeFlipUnscaledFrames({ scaleX: ea, scaleY: ta }) {
  return Array.from({ length: 61 }, (na, aa) => {
    const ra = aa / 60,
      oa = 1 / (ea + (1 - ea) * ra),
      ia = 1 / (ta + (1 - ta) * ra);
    return { offset: ra, transformOrigin: "top right", transform: `scale(${oa}, ${ia})` };
  });
}
function createHomeContentFlipFrames({ first: ea, last: ta, firstCard: na, lastCard: aa }) {
  const ra = resolveHomeFlipTransform(na, aa);
  return !ra || !resolveHomeFlipTransform(ea, ta)
    ? []
    : Array.from({ length: 61 }, (oa, ia) => {
        const sa = ia / 60,
          la = 1 - sa,
          ca = ra.scaleX * la + sa,
          ua = ra.scaleY * la + sa,
          da = ((ea.left - na.left) * la + (ta.left - aa.left) * sa) / ca - (ta.left - aa.left),
          pa = ((ea.top - na.top) * la + (ta.top - aa.top) * sa) / ua - (ta.top - aa.top),
          fa = (ea.width * la + ta.width * sa) / (ta.width * ca),
          ha = (ea.height * la + ta.height * sa) / (ta.height * ua);
        return {
          offset: sa,
          transformOrigin: `${ta.originX || 0}px ${ta.originY || 0}px`,
          transform: `translate(${da}px, ${pa}px) scale(${fa}, ${ha})`,
        };
      });
}
function playHomeCardFlip({
  container: ea,
  firstRects: ta,
  duration: na = HOME_VIEW_FLIP_DURATION,
  easing: aa = HOME_VIEW_FLIP_EASING,
} = {}) {
  const ra = [];
  if (!ea || !(ta instanceof Map)) return { animations: ra, finished: Promise.resolve() };
  const oa = new Map();
  ea.querySelectorAll("[data-home-card-key]").forEach((sa) => {
    var ca;
    const la = (ca = sa.dataset) == null ? void 0 : ca.homeCardKey;
    la && oa.set(la, sa);
  });
  const ia = [...ta.values()].some((sa) => sa.contentRects instanceof Map);
  return (
    collectHomeCardRects(ea, { includeContent: ia }).forEach((sa, la) => {
      var pa, fa, ha;
      const ca = resolveHomeFlipTransform(ta.get(la), sa),
        ua = oa.get(la);
      if (!ca || !ua || typeof ua.animate != "function") return;
      const da = ua.animate(
        [
          { transformOrigin: "top left", transform: formatHomeFlipTransform(ca) },
          { transformOrigin: "top left", transform: "none" },
        ],
        { duration: na, easing: aa, fill: "both" },
      );
      (ra.push(da),
        (pa = ta.get(la)) != null &&
          pa.contentRects &&
          ((fa = ua.querySelectorAll) == null ||
            fa.call(ua, "[data-home-flip-part]").forEach((ga) => {
              if (typeof ga.animate != "function") return;
              const ya = createHomeContentFlipFrames({
                first: ta.get(la).contentRects.get(ga.dataset.homeFlipPart),
                last: sa.contentRects.get(ga.dataset.homeFlipPart),
                firstCard: ta.get(la),
                lastCard: sa,
              });
              ya.length && ra.push(ga.animate(ya, { duration: na, easing: aa, fill: "both" }));
            })),
        (ca.scaleX !== 1 || ca.scaleY !== 1) &&
          ((ha = ua.querySelectorAll) == null ||
            ha.call(ua, "[data-home-flip-unscaled]").forEach((ga) => {
              typeof ga.animate == "function" &&
                ra.push(ga.animate(createHomeFlipUnscaledFrames(ca), { duration: na, easing: aa, fill: "both" }));
            })));
    }),
    { animations: ra, finished: Promise.all(ra.map((sa) => sa.finished.catch(() => {}))).then(() => {}) }
  );
}
