/*! room-lights-card 2.0.1 | MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i5 = decorators.length - 1, decorator; i5 >= 0; i5--)
    if (decorator = decorators[i5])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// node_modules/@lit/reactive-element/css-tag.js
var t = globalThis;
var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s = /* @__PURE__ */ Symbol();
var o = /* @__PURE__ */ new WeakMap();
var n = class {
  constructor(t4, e5, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t4, this.t = e5;
  }
  get styleSheet() {
    let t4 = this.o;
    const s4 = this.t;
    if (e && void 0 === t4) {
      const e5 = void 0 !== s4 && 1 === s4.length;
      e5 && (t4 = o.get(s4)), void 0 === t4 && ((this.o = t4 = new CSSStyleSheet()).replaceSync(this.cssText), e5 && o.set(s4, t4));
    }
    return t4;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t4) => new n("string" == typeof t4 ? t4 : t4 + "", void 0, s);
var i = (t4, ...e5) => {
  const o6 = 1 === t4.length ? t4[0] : e5.reduce((e6, s4, o7) => e6 + ((t5) => {
    if (true === t5._$cssResult$) return t5.cssText;
    if ("number" == typeof t5) return t5;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t5 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s4) + t4[o7 + 1], t4[0]);
  return new n(o6, t4, s);
};
var S = (s4, o6) => {
  if (e) s4.adoptedStyleSheets = o6.map((t4) => t4 instanceof CSSStyleSheet ? t4 : t4.styleSheet);
  else for (const e5 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e5.cssText, s4.appendChild(o7);
  }
};
var c = e ? (t4) => t4 : (t4) => t4 instanceof CSSStyleSheet ? ((t5) => {
  let e5 = "";
  for (const s4 of t5.cssRules) e5 += s4.cssText;
  return r(e5);
})(t4) : t4;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t4, s4) => t4;
var u = { toAttribute(t4, s4) {
  switch (s4) {
    case Boolean:
      t4 = t4 ? l : null;
      break;
    case Object:
    case Array:
      t4 = null == t4 ? t4 : JSON.stringify(t4);
  }
  return t4;
}, fromAttribute(t4, s4) {
  let i5 = t4;
  switch (s4) {
    case Boolean:
      i5 = null !== t4;
      break;
    case Number:
      i5 = null === t4 ? null : Number(t4);
      break;
    case Object:
    case Array:
      try {
        i5 = JSON.parse(t4);
      } catch (t5) {
        i5 = null;
      }
  }
  return i5;
} };
var f = (t4, s4) => !i2(t4, s4);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t4) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t4);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t4, s4 = b) {
    if (s4.state && (s4.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t4) && ((s4 = Object.create(s4)).wrapped = true), this.elementProperties.set(t4, s4), !s4.noAccessor) {
      const i5 = /* @__PURE__ */ Symbol(), h3 = this.getPropertyDescriptor(t4, i5, s4);
      void 0 !== h3 && e2(this.prototype, t4, h3);
    }
  }
  static getPropertyDescriptor(t4, s4, i5) {
    const { get: e5, set: r6 } = h(this.prototype, t4) ?? { get() {
      return this[s4];
    }, set(t5) {
      this[s4] = t5;
    } };
    return { get: e5, set(s5) {
      const h3 = e5?.call(this);
      r6?.call(this, s5), this.requestUpdate(t4, h3, i5);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t4) {
    return this.elementProperties.get(t4) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t4 = n2(this);
    t4.finalize(), void 0 !== t4.l && (this.l = [...t4.l]), this.elementProperties = new Map(t4.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t5 = this.properties, s4 = [...r2(t5), ...o2(t5)];
      for (const i5 of s4) this.createProperty(i5, t5[i5]);
    }
    const t4 = this[Symbol.metadata];
    if (null !== t4) {
      const s4 = litPropertyMetadata.get(t4);
      if (void 0 !== s4) for (const [t5, i5] of s4) this.elementProperties.set(t5, i5);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t5, s4] of this.elementProperties) {
      const i5 = this._$Eu(t5, s4);
      void 0 !== i5 && this._$Eh.set(i5, t5);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s4) {
    const i5 = [];
    if (Array.isArray(s4)) {
      const e5 = new Set(s4.flat(1 / 0).reverse());
      for (const s5 of e5) i5.unshift(c(s5));
    } else void 0 !== s4 && i5.push(c(s4));
    return i5;
  }
  static _$Eu(t4, s4) {
    const i5 = s4.attribute;
    return false === i5 ? void 0 : "string" == typeof i5 ? i5 : "string" == typeof t4 ? t4.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t4) => this.enableUpdating = t4), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t4) => t4(this));
  }
  addController(t4) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t4), void 0 !== this.renderRoot && this.isConnected && t4.hostConnected?.();
  }
  removeController(t4) {
    this._$EO?.delete(t4);
  }
  _$E_() {
    const t4 = /* @__PURE__ */ new Map(), s4 = this.constructor.elementProperties;
    for (const i5 of s4.keys()) this.hasOwnProperty(i5) && (t4.set(i5, this[i5]), delete this[i5]);
    t4.size > 0 && (this._$Ep = t4);
  }
  createRenderRoot() {
    const t4 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t4, this.constructor.elementStyles), t4;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t4) => t4.hostConnected?.());
  }
  enableUpdating(t4) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t4) => t4.hostDisconnected?.());
  }
  attributeChangedCallback(t4, s4, i5) {
    this._$AK(t4, i5);
  }
  _$ET(t4, s4) {
    const i5 = this.constructor.elementProperties.get(t4), e5 = this.constructor._$Eu(t4, i5);
    if (void 0 !== e5 && true === i5.reflect) {
      const h3 = (void 0 !== i5.converter?.toAttribute ? i5.converter : u).toAttribute(s4, i5.type);
      this._$Em = t4, null == h3 ? this.removeAttribute(e5) : this.setAttribute(e5, h3), this._$Em = null;
    }
  }
  _$AK(t4, s4) {
    const i5 = this.constructor, e5 = i5._$Eh.get(t4);
    if (void 0 !== e5 && this._$Em !== e5) {
      const t5 = i5.getPropertyOptions(e5), h3 = "function" == typeof t5.converter ? { fromAttribute: t5.converter } : void 0 !== t5.converter?.fromAttribute ? t5.converter : u;
      this._$Em = e5;
      const r6 = h3.fromAttribute(s4, t5.type);
      this[e5] = r6 ?? this._$Ej?.get(e5) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t4, s4, i5, e5 = false, h3) {
    if (void 0 !== t4) {
      const r6 = this.constructor;
      if (false === e5 && (h3 = this[t4]), i5 ?? (i5 = r6.getPropertyOptions(t4)), !((i5.hasChanged ?? f)(h3, s4) || i5.useDefault && i5.reflect && h3 === this._$Ej?.get(t4) && !this.hasAttribute(r6._$Eu(t4, i5)))) return;
      this.C(t4, s4, i5);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t4, s4, { useDefault: i5, reflect: e5, wrapped: h3 }, r6) {
    i5 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t4) && (this._$Ej.set(t4, r6 ?? s4 ?? this[t4]), true !== h3 || void 0 !== r6) || (this._$AL.has(t4) || (this.hasUpdated || i5 || (s4 = void 0), this._$AL.set(t4, s4)), true === e5 && this._$Em !== t4 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t4));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t5) {
      Promise.reject(t5);
    }
    const t4 = this.scheduleUpdate();
    return null != t4 && await t4, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t6, s5] of this._$Ep) this[t6] = s5;
        this._$Ep = void 0;
      }
      const t5 = this.constructor.elementProperties;
      if (t5.size > 0) for (const [s5, i5] of t5) {
        const { wrapped: t6 } = i5, e5 = this[s5];
        true !== t6 || this._$AL.has(s5) || void 0 === e5 || this.C(s5, void 0, i5, e5);
      }
    }
    let t4 = false;
    const s4 = this._$AL;
    try {
      t4 = this.shouldUpdate(s4), t4 ? (this.willUpdate(s4), this._$EO?.forEach((t5) => t5.hostUpdate?.()), this.update(s4)) : this._$EM();
    } catch (s5) {
      throw t4 = false, this._$EM(), s5;
    }
    t4 && this._$AE(s4);
  }
  willUpdate(t4) {
  }
  _$AE(t4) {
    this._$EO?.forEach((t5) => t5.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t4)), this.updated(t4);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t4) {
    return true;
  }
  update(t4) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t5) => this._$ET(t5, this[t5]))), this._$EM();
  }
  updated(t4) {
  }
  firstUpdated(t4) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t4) => t4;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t4) => t4 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t4) => null === t4 || "object" != typeof t4 && "function" != typeof t4;
var u2 = Array.isArray;
var d2 = (t4) => u2(t4) || "function" == typeof t4?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t4) => (i5, ...s4) => ({ _$litType$: t4, strings: i5, values: s4 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t4, i5) {
  if (!u2(t4) || !t4.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i5) : i5;
}
var N = (t4, i5) => {
  const s4 = t4.length - 1, e5 = [];
  let n5, l3 = 2 === i5 ? "<svg>" : 3 === i5 ? "<math>" : "", c4 = v;
  for (let i6 = 0; i6 < s4; i6++) {
    const s5 = t4[i6];
    let a3, u3, d3 = -1, f3 = 0;
    for (; f3 < s5.length && (c4.lastIndex = f3, u3 = c4.exec(s5), null !== u3); ) f3 = c4.lastIndex, c4 === v ? "!--" === u3[1] ? c4 = _ : void 0 !== u3[1] ? c4 = m : void 0 !== u3[2] ? (y2.test(u3[2]) && (n5 = RegExp("</" + u3[2], "g")), c4 = p2) : void 0 !== u3[3] && (c4 = p2) : c4 === p2 ? ">" === u3[0] ? (c4 = n5 ?? v, d3 = -1) : void 0 === u3[1] ? d3 = -2 : (d3 = c4.lastIndex - u3[2].length, a3 = u3[1], c4 = void 0 === u3[3] ? p2 : '"' === u3[3] ? $ : g) : c4 === $ || c4 === g ? c4 = p2 : c4 === _ || c4 === m ? c4 = v : (c4 = p2, n5 = void 0);
    const x2 = c4 === p2 && t4[i6 + 1].startsWith("/>") ? " " : "";
    l3 += c4 === v ? s5 + r3 : d3 >= 0 ? (e5.push(a3), s5.slice(0, d3) + h2 + s5.slice(d3) + o3 + x2) : s5 + o3 + (-2 === d3 ? i6 : x2);
  }
  return [V(t4, l3 + (t4[s4] || "<?>") + (2 === i5 ? "</svg>" : 3 === i5 ? "</math>" : "")), e5];
};
var S2 = class _S {
  constructor({ strings: t4, _$litType$: i5 }, e5) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u3 = t4.length - 1, d3 = this.parts, [f3, v2] = N(t4, i5);
    if (this.el = _S.createElement(f3, e5), P.currentNode = this.el.content, 2 === i5 || 3 === i5) {
      const t5 = this.el.content.firstChild;
      t5.replaceWith(...t5.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u3; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t5 of r6.getAttributeNames()) if (t5.endsWith(h2)) {
          const i6 = v2[a3++], s4 = r6.getAttribute(t5).split(o3), e6 = /([.?@])?(.*)/.exec(i6);
          d3.push({ type: 1, index: l3, name: e6[2], strings: s4, ctor: "." === e6[1] ? I : "?" === e6[1] ? L : "@" === e6[1] ? z : H }), r6.removeAttribute(t5);
        } else t5.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t5));
        if (y2.test(r6.tagName)) {
          const t5 = r6.textContent.split(o3), i6 = t5.length - 1;
          if (i6 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s4 = 0; s4 < i6; s4++) r6.append(t5[s4], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t5[i6], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t5 = -1;
        for (; -1 !== (t5 = r6.data.indexOf(o3, t5 + 1)); ) d3.push({ type: 7, index: l3 }), t5 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t4, i5) {
    const s4 = l2.createElement("template");
    return s4.innerHTML = t4, s4;
  }
};
function M(t4, i5, s4 = t4, e5) {
  if (i5 === E) return i5;
  let h3 = void 0 !== e5 ? s4._$Co?.[e5] : s4._$Cl;
  const o6 = a2(i5) ? void 0 : i5._$litDirective$;
  return h3?.constructor !== o6 && (h3?._$AO?.(false), void 0 === o6 ? h3 = void 0 : (h3 = new o6(t4), h3._$AT(t4, s4, e5)), void 0 !== e5 ? (s4._$Co ?? (s4._$Co = []))[e5] = h3 : s4._$Cl = h3), void 0 !== h3 && (i5 = M(t4, h3._$AS(t4, i5.values), h3, e5)), i5;
}
var R = class {
  constructor(t4, i5) {
    this._$AV = [], this._$AN = void 0, this._$AD = t4, this._$AM = i5;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t4) {
    const { el: { content: i5 }, parts: s4 } = this._$AD, e5 = (t4?.creationScope ?? l2).importNode(i5, true);
    P.currentNode = e5;
    let h3 = P.nextNode(), o6 = 0, n5 = 0, r6 = s4[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i6;
        2 === r6.type ? i6 = new k(h3, h3.nextSibling, this, t4) : 1 === r6.type ? i6 = new r6.ctor(h3, r6.name, r6.strings, this, t4) : 6 === r6.type && (i6 = new Z(h3, this, t4)), this._$AV.push(i6), r6 = s4[++n5];
      }
      o6 !== r6?.index && (h3 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e5;
  }
  p(t4) {
    let i5 = 0;
    for (const s4 of this._$AV) void 0 !== s4 && (void 0 !== s4.strings ? (s4._$AI(t4, s4, i5), i5 += s4.strings.length - 2) : s4._$AI(t4[i5])), i5++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t4, i5, s4, e5) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t4, this._$AB = i5, this._$AM = s4, this.options = e5, this._$Cv = e5?.isConnected ?? true;
  }
  get parentNode() {
    let t4 = this._$AA.parentNode;
    const i5 = this._$AM;
    return void 0 !== i5 && 11 === t4?.nodeType && (t4 = i5.parentNode), t4;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t4, i5 = this) {
    t4 = M(this, t4, i5), a2(t4) ? t4 === A || null == t4 || "" === t4 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t4 !== this._$AH && t4 !== E && this._(t4) : void 0 !== t4._$litType$ ? this.$(t4) : void 0 !== t4.nodeType ? this.T(t4) : d2(t4) ? this.k(t4) : this._(t4);
  }
  O(t4) {
    return this._$AA.parentNode.insertBefore(t4, this._$AB);
  }
  T(t4) {
    this._$AH !== t4 && (this._$AR(), this._$AH = this.O(t4));
  }
  _(t4) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t4 : this.T(l2.createTextNode(t4)), this._$AH = t4;
  }
  $(t4) {
    const { values: i5, _$litType$: s4 } = t4, e5 = "number" == typeof s4 ? this._$AC(t4) : (void 0 === s4.el && (s4.el = S2.createElement(V(s4.h, s4.h[0]), this.options)), s4);
    if (this._$AH?._$AD === e5) this._$AH.p(i5);
    else {
      const t5 = new R(e5, this), s5 = t5.u(this.options);
      t5.p(i5), this.T(s5), this._$AH = t5;
    }
  }
  _$AC(t4) {
    let i5 = C.get(t4.strings);
    return void 0 === i5 && C.set(t4.strings, i5 = new S2(t4)), i5;
  }
  k(t4) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i5 = this._$AH;
    let s4, e5 = 0;
    for (const h3 of t4) e5 === i5.length ? i5.push(s4 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s4 = i5[e5], s4._$AI(h3), e5++;
    e5 < i5.length && (this._$AR(s4 && s4._$AB.nextSibling, e5), i5.length = e5);
  }
  _$AR(t4 = this._$AA.nextSibling, s4) {
    for (this._$AP?.(false, true, s4); t4 !== this._$AB; ) {
      const s5 = i3(t4).nextSibling;
      i3(t4).remove(), t4 = s5;
    }
  }
  setConnected(t4) {
    void 0 === this._$AM && (this._$Cv = t4, this._$AP?.(t4));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t4, i5, s4, e5, h3) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t4, this.name = i5, this._$AM = e5, this.options = h3, s4.length > 2 || "" !== s4[0] || "" !== s4[1] ? (this._$AH = Array(s4.length - 1).fill(new String()), this.strings = s4) : this._$AH = A;
  }
  _$AI(t4, i5 = this, s4, e5) {
    const h3 = this.strings;
    let o6 = false;
    if (void 0 === h3) t4 = M(this, t4, i5, 0), o6 = !a2(t4) || t4 !== this._$AH && t4 !== E, o6 && (this._$AH = t4);
    else {
      const e6 = t4;
      let n5, r6;
      for (t4 = h3[0], n5 = 0; n5 < h3.length - 1; n5++) r6 = M(this, e6[s4 + n5], i5, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t4 = A : t4 !== A && (t4 += (r6 ?? "") + h3[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e5 && this.j(t4);
  }
  j(t4) {
    t4 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t4 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t4) {
    this.element[this.name] = t4 === A ? void 0 : t4;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t4) {
    this.element.toggleAttribute(this.name, !!t4 && t4 !== A);
  }
};
var z = class extends H {
  constructor(t4, i5, s4, e5, h3) {
    super(t4, i5, s4, e5, h3), this.type = 5;
  }
  _$AI(t4, i5 = this) {
    if ((t4 = M(this, t4, i5, 0) ?? A) === E) return;
    const s4 = this._$AH, e5 = t4 === A && s4 !== A || t4.capture !== s4.capture || t4.once !== s4.once || t4.passive !== s4.passive, h3 = t4 !== A && (s4 === A || e5);
    e5 && this.element.removeEventListener(this.name, this, s4), h3 && this.element.addEventListener(this.name, this, t4), this._$AH = t4;
  }
  handleEvent(t4) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t4) : this._$AH.handleEvent(t4);
  }
};
var Z = class {
  constructor(t4, i5, s4) {
    this.element = t4, this.type = 6, this._$AN = void 0, this._$AM = i5, this.options = s4;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t4) {
    M(this, t4);
  }
};
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t4, i5, s4) => {
  const e5 = s4?.renderBefore ?? i5;
  let h3 = e5._$litPart$;
  if (void 0 === h3) {
    const t5 = s4?.renderBefore ?? null;
    e5._$litPart$ = h3 = new k(i5.insertBefore(c3(), t5), t5, void 0, s4 ?? {});
  }
  return h3._$AI(t4), h3;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t4 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t4.firstChild), t4;
  }
  update(t4) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t4), this._$Do = D(r6, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
};
i4._$litElement$ = true, i4["finalized"] = true, s3.litElementHydrateSupport?.({ LitElement: i4 });
var o4 = s3.litElementPolyfillSupport;
o4?.({ LitElement: i4 });
(s3.litElementVersions ?? (s3.litElementVersions = [])).push("4.2.2");

// node_modules/@lit/reactive-element/decorators/custom-element.js
var t3 = (t4) => (e5, o6) => {
  void 0 !== o6 ? o6.addInitializer(() => {
    customElements.define(t4, e5);
  }) : customElements.define(t4, e5);
};

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t4 = o5, e5, r6) => {
  const { kind: n5, metadata: i5 } = r6;
  let s4 = globalThis.litPropertyMetadata.get(i5);
  if (void 0 === s4 && globalThis.litPropertyMetadata.set(i5, s4 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t4 = Object.create(t4)).wrapped = true), s4.set(r6.name, t4), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e5.get.call(this);
      e5.set.call(this, r7), this.requestUpdate(o6, n6, t4, true, r7);
    }, init(e6) {
      return void 0 !== e6 && this.C(o6, void 0, t4, e6), e6;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e5.call(this, r7), this.requestUpdate(o6, n6, t4, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t4) {
  return (e5, o6) => "object" == typeof o6 ? r4(t4, e5, o6) : ((t5, e6, o7) => {
    const r6 = e6.hasOwnProperty(o7);
    return e6.constructor.createProperty(o7, t5), r6 ? Object.getOwnPropertyDescriptor(e6, o7) : void 0;
  })(t4, e5, o6);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
}

// src/const.ts
var CARD_VERSION = "2.0.1";
var DEFAULT_ICON = "mdi:lightbulb-group";
var KEY_STEP = 5;
var PAGE_STEP = 10;
var KEY_DELAY_MS = 400;

// src/editor-parts.ts
function helperOf(text, name, title = "") {
  const key = `editor.${name}_helper`;
  const helper = text(key);
  return helper === key ? void 0 : helper.replace("{title}", () => title);
}
function dropdown(name, values, text) {
  return {
    name,
    required: true,
    selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } }
  };
}
function layoutField(layouts, text) {
  return dropdown("layout", layouts, text);
}
var editorHelperStyle = /* @__PURE__ */ (() => i`
    .editor-helper {
        margin: 8px 0 24px;
        padding: 0 16px;
        font-size: 12px;
        line-height: 1.4;
        color: var(--secondary-text-color);
    }
`)();

// src/types.ts
var LAYOUTS = ["full", "compact", "line"];
var ICON_MODES = ["auto", "custom"];
function iconModeOf(config) {
  return config.icon_mode ?? (config.icon ? "custom" : "auto");
}
function hasIcon(config) {
  return iconModeOf(config) === "auto" || !!config.icon;
}
var TURN_ONS = ["all", "lights", "scene"];
var TURN_OFFS = ["all", "lights"];
var REMOVED_OPTIONS = ["height_mode", "height", "max_height", "row_step", "scroll_indicator"];
function removedOptions(config) {
  return REMOVED_OPTIONS.filter((name) => name in config);
}

// src/lights.ts
var domainOf = (entityId) => entityId.split(".")[0];
function lightsOf(config) {
  return longForm(config.lights);
}
function scenesOf(config) {
  return longForm(config.scenes);
}
function missingOf(hass, config) {
  const named = [...lightsOf(config), ...scenesOf(config)].map(({ entity }) => entity);
  const started = config.turn_on === "scene" && hasIcon(config) ? config.turn_on_scene : void 0;
  return [.../* @__PURE__ */ new Set([...named, config.adaptive_lighting, started])].filter((id) => !!id && !hass.states[id]);
}
function longForm(list) {
  if (!Array.isArray(list)) {
    return [];
  }
  return list.map((item) => typeof item === "string" ? { entity: item } : item).filter(
    (item) => !!item && typeof item === "object" && typeof item.entity === "string" && !!item.entity
  );
}
function areaOf(hass, entityId) {
  const entry = hass.entities?.[entityId];
  if (!entry) {
    return void 0;
  }
  return entry.area_id ?? (entry.device_id ? hass.devices?.[entry.device_id]?.area_id ?? void 0 : void 0);
}
function membersOf(entity) {
  if (!entity || domainOf(entity.entity_id) !== "light") {
    return [];
  }
  return stringList(entity.attributes.entity_id ?? entity.attributes.group_entities);
}
function targetsOf(entity, scripts = {}) {
  if (!entity) {
    return [];
  }
  const domain = domainOf(entity.entity_id);
  return domain === "scene" ? stringList(entity.attributes.entity_id) : domain === "script" ? scripts[entity.entity_id] ?? [] : [];
}
function lightsIn(config) {
  const found = /* @__PURE__ */ new Set();
  const walk = (value) => {
    if (typeof value === "string") {
      for (const match of value.matchAll(/\blight\.[a-z0-9_]+/g)) {
        found.add(match[0]);
      }
    } else if (Array.isArray(value)) {
      value.forEach(walk);
    } else if (value && typeof value === "object") {
      Object.entries(value).filter(([key]) => key !== "action" && key !== "service").forEach(([, inner]) => walk(inner));
    }
  };
  walk(config);
  return [...found];
}
function stringList(value) {
  return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
}
function isDimmable(entity) {
  const modes = entity?.attributes.supported_color_modes;
  return !!entity && domainOf(entity.entity_id) === "light" && Array.isArray(modes) && modes.some((mode) => mode !== "onoff");
}
var isOn = (entity) => entity?.state === "on";
var isUnavailable = (entity) => !entity || entity.state === "unavailable";
function brightnessPct(entity) {
  const brightness = entity?.attributes.brightness;
  return isOn(entity) && typeof brightness === "number" ? Math.max(1, Math.round(brightness / 255 * 100)) : void 0;
}
function lightColor(entity) {
  const rgb = entity?.attributes.rgb_color;
  if (!isOn(entity) || !Array.isArray(rgb) || rgb.length !== 3 || luminance(rgb) > WHITE_LUMINANCE) {
    return void 0;
  }
  return `rgb(${rgb.join(", ")})`;
}
var WHITE_LUMINANCE = 0.8;
function luminance(rgb) {
  const [r6, g2, b3] = rgb.map((value) => {
    const share = value / 255;
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r6 + 0.7152 * g2 + 0.0722 * b3;
}
function touches(hass, light, target) {
  return light === target || membersOf(hass.states[light]).includes(target) || membersOf(hass.states[target]).includes(light);
}
function placeOf(hass, scene, lights) {
  if (scene.position && scene.position !== "auto") {
    return lights.includes(scene.position) ? scene.position : "room";
  }
  const targets = targetsOf(hass.states[scene.entity]);
  const touched = lights.filter((light) => targets.some((target) => touches(hass, light, target)));
  return touched.length === 1 ? touched[0] : "room";
}
function sceneAreas(hass, sceneId, scripts = {}) {
  const areas = /* @__PURE__ */ new Set();
  for (const target of targetsOf(hass.states[sceneId], scripts)) {
    if (domainOf(target) !== "light") {
      continue;
    }
    const own = areaOf(hass, target);
    for (const area of own ? [own] : membersOf(hass.states[target]).map((member) => areaOf(hass, member))) {
      if (area) {
        areas.add(area);
      }
    }
  }
  return areas;
}
function roomState(hass, lights) {
  const on = lights.map((id) => hass.states[id]).filter(isOn);
  return { on: on.length, total: lights.length, color: lightColor(on[0]) };
}
function groupKind(hass, entityId) {
  const members = membersOf(hass.states[entityId]);
  if (!members.length) {
    return "none";
  }
  const entry = hass.entities?.[entityId];
  if (entry?.platform === "group") {
    return "left-out";
  }
  const device = entry?.device_id;
  return device && members.some((member) => hass.entities?.[member]?.device_id === device) ? "left-out" : "stands-in";
}
function areaLights(hass, area) {
  if (!area) {
    return [];
  }
  const lights = Object.values(hass.entities ?? {}).filter((entry) => !!entry && domainOf(entry.entity_id) === "light" && !entry.hidden && !entry.entity_category).map((entry) => entry.entity_id).filter((id) => hass.states[id] && areaOf(hass, id) === area);
  const replaced = new Set(lights.filter((id) => groupKind(hass, id) === "stands-in").flatMap((id) => membersOf(hass.states[id])));
  return lights.filter((id) => !replaced.has(id) && groupKind(hass, id) !== "left-out").sort((a3, b3) => entityName(hass, a3).localeCompare(entityName(hass, b3)));
}
function areaScenes(hass, area, lights, scripts = {}) {
  const scenes = Object.keys(hass.states).filter((id) => ["scene", "script"].includes(domainOf(id)));
  const chosen = area ? scenes.filter((id) => {
    const areas = sceneAreas(hass, id, scripts);
    if ([...areas].some((other) => other !== area)) {
      return false;
    }
    return areaOf(hass, id) === area || targetsOf(hass.states[id], scripts).some((target) => lights.some((light) => touches(hass, light, target)));
  }) : scenes.filter((id) => sceneAreas(hass, id, scripts).size >= 2);
  return chosen.sort((a3, b3) => entityName(hass, a3).localeCompare(entityName(hass, b3)));
}
function entityName(hass, entityId) {
  const state = hass.states[entityId];
  const name = state && hass.formatEntityName?.(state, [{ type: "device" }, { type: "entity" }]) || state?.attributes.friendly_name;
  return typeof name === "string" && name ? name : entityId;
}
function lightName(hass, entityId, lights, areaName) {
  const state = hass.states[entityId];
  if (!state) {
    return entityId;
  }
  const device = hass.entities?.[entityId]?.device_id;
  const alone = !!device && lights.filter((id) => hass.entities?.[id]?.device_id === device).length === 1;
  let name = "";
  if (hass.formatEntityName) {
    name = (alone ? hass.formatEntityName(state, [{ type: "device" }]) : "") || hass.formatEntityName(state, [{ type: "device" }, { type: "entity" }]);
  }
  name = name || entityName(hass, entityId);
  return withoutArea(name, areaName);
}
var SEPARATORS = "\\s,|/\\-\u2013\u2014";
function withoutArea(name, areaName) {
  if (!areaName) {
    return name;
  }
  const area = areaName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const first = new RegExp(`^${area}[${SEPARATORS}]+`, "iu");
  const started = first.test(name);
  const shorter = name.replace(first, "").replace(new RegExp(`[${SEPARATORS}]+${area}(?=[${SEPARATORS}]|$)`, "giu"), "").trim();
  if (!shorter || shorter === name.trim()) {
    return name;
  }
  return started ? shorter.charAt(0).toLocaleUpperCase() + shorter.slice(1) : shorter;
}
function firstArea(hass) {
  return Object.values(hass.areas ?? {}).filter((area) => !!area).sort((a3, b3) => a3.name.localeCompare(b3.name)).map((area) => area.area_id).find((area) => areaLights(hass, area).length > 0);
}

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "Room lights",
    description: "The lights of one room, each with its own brightness control, and the room's scenes",
    lights: "Lights",
    choose: "Add lights or scenes in the card's settings",
    missing_one: "Entity not found",
    missing_other: "{count} entities not found",
    invalid_configuration: "Invalid configuration. Lights and scenes must be lists.",
    removed_options: "These options are no longer used, {options}. Remove them.",
    invalid_layout: "Invalid layout. It must be full, compact or line.",
    invalid_icon_mode: "Invalid icon_mode. It must be auto or custom.",
    invalid_turn_on: "Invalid way of turning the lights on. turn_on must be all, lights or scene.",
    invalid_turn_off: "Invalid way of turning the lights off. turn_off must be all or lights.",
    off: "Off",
    on: "On",
    unavailable: "Unavailable",
    unavailable_named: "{name}, unavailable",
    lights_on: "{on}/{total} on",
    turn_on: "Turn the room's lights on",
    turn_off: "Turn the room's lights off",
    light_on: "Turn {name} on",
    light_off: "Turn {name} off",
    settings: "{name} settings",
    adaptive_lighting: "Adaptive lighting",
    brightness: "{name} brightness"
  },
  editor: {
    layout: "Layout",
    layout_helper: "Full takes a whole section's width. Compact fits in half a section, with each part on a single line. Line takes a whole section's width and a single row.",
    layout_full: "Full",
    layout_compact: "Compact",
    layout_line: "Line",
    area: "Area",
    area_helper: "Gives the card its name and icon",
    fill: "Fill in from the area",
    fill_helper: "Replaces the card's lights and scenes with the chosen area's. Without an area, the card's contents are replaced with the scenes that change the lights of several areas.",
    name: "Name",
    name_helper: "Left empty, the title shown is the area's name. If a space is set as its content, the title is hidden.",
    icon_mode: "Icon",
    icon_mode_helper: "Automatic is the area's icon. The icon is also the button that turns the room's lights on and off.",
    icon_mode_auto: "Automatic",
    icon_mode_custom: "Custom",
    icon: "Custom icon",
    icon_helper: "Left empty, no icon is shown and the card has no button for the room's lights",
    lights: "Lights",
    lights_helper: "Dimmable lights are bars, other lights and switches are tiles. A Zigbee light group is shown as one light.",
    light_entity: "Light or switch",
    light_name: "Name",
    light_name_helper: "Leave it empty to use the device's name",
    light_icon: "Icon",
    light_icon_helper: "Shown on the light's tile. A dimmable light's bar has no icon.",
    scenes: "Scenes and scripts",
    scenes_helper: "A scene that changes only one of the card's lights is shown with that light. Other scenes are buttons of their own under the lights, with the scripts.",
    scene_entity: "Scene or script",
    scene_name: "Name",
    scene_icon: "Icon",
    position: "Place",
    position_auto: "Automatic",
    position_room: "With the room's buttons",
    adaptive_lighting: "Adaptive Lighting switch",
    adaptive_lighting_helper: "Turns adaptive lighting on and off from the top of the card",
    turn_on: "Turning the room's lights on",
    turn_on_helper: "What the room's button turns on when every light is off",
    turn_on_all: "All lights",
    turn_on_lights_option: "Preselected lights",
    turn_on_scene_option: "A scene or script",
    turn_on_lights: "Lights to turn on",
    turn_on_scene: "Scene or script to start",
    turn_off: "Turning the room's lights off",
    turn_off_helper: "Which lights the room's button turns off when any light is on",
    turn_off_all: "All lights",
    turn_off_lights_option: "Preselected lights",
    turn_off_lights: "Lights to turn off"
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "Huoneen valot",
    description: "Yhden huoneen valot, jokaiselle kirkkauden s\xE4\xE4t\xF6, ja huoneen tilanteet",
    lights: "Valot",
    choose: "Lis\xE4\xE4 valot tai tilanteet kortin asetuksista",
    missing_one: "Entiteetti\xE4 ei l\xF6ydy",
    missing_other: "{count} entiteetti\xE4 ei l\xF6ydy",
    invalid_configuration: "Virheelliset asetukset. Valojen ja tilanteiden pit\xE4\xE4 olla listoja.",
    removed_options: "N\xE4m\xE4 asetukset eiv\xE4t ole en\xE4\xE4 k\xE4yt\xF6ss\xE4, {options}. Poista ne.",
    invalid_layout: "Virheellinen layout. Sen on oltava full, compact tai line.",
    invalid_icon_mode: "Virheellinen icon_mode. Sen on oltava auto tai custom.",
    invalid_turn_on: "Virheellinen valojen sytytt\xE4minen. Sytytt\xE4misen (turn_on) on oltava all, lights tai scene.",
    invalid_turn_off: "Virheellinen valojen sammuttaminen. Sammuttamisen (turn_off) on oltava all tai lights.",
    off: "Pois",
    on: "P\xE4\xE4ll\xE4",
    unavailable: "Ei saatavilla",
    unavailable_named: "{name}, ei saatavilla",
    lights_on: "{on}/{total} p\xE4\xE4ll\xE4",
    turn_on: "Sytyt\xE4 huoneen valot",
    turn_off: "Sammuta huoneen valot",
    light_on: "Sytyt\xE4 {name}",
    light_off: "Sammuta {name}",
    settings: "{name}, asetukset",
    adaptive_lighting: "Mukautuva valaistus",
    brightness: "{name}, kirkkaus"
  },
  editor: {
    layout: "Asettelu",
    layout_helper: "T\xE4ysi vie koko osion leveyden. Tiivis mahtuu puoleen osiosta, ja siin\xE4 jokainen osa on yhdell\xE4 rivill\xE4. Rivi on koko osion levyinen ja yhden rivin korkuinen.",
    layout_full: "T\xE4ysi",
    layout_compact: "Tiivis",
    layout_line: "Rivi",
    area: "Alue",
    area_helper: "Antaa kortille nimen ja kuvakkeen",
    fill: "T\xE4yt\xE4 alueelta",
    fill_helper: "Korvaa kortin valot ja tilanteet valitun alueen valoilla ja tilanteilla. Jos aluetta ei ole valittu, kortin sis\xE4lt\xF6 korvataan tilanteilla, jotka vaikuttavat usean eri alueen valoihin.",
    name: "Nimi",
    name_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 otsikkona n\xE4ytet\xE4\xE4n alueen nimi. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, otsikko piilotetaan.",
    icon_mode: "Kuvake",
    icon_mode_helper: "Automaattinen on alueen kuvake. Kuvake on my\xF6s painike, joka kytkee huoneen valot.",
    icon_mode_auto: "Automaattinen",
    icon_mode_custom: "Oma",
    icon: "Oma kuvake",
    icon_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 kuvaketta ei n\xE4ytet\xE4, eik\xE4 kortilla ole huoneen valojen painiketta",
    lights: "Valot",
    lights_helper: "Himmennett\xE4v\xE4t valot n\xE4kyv\xE4t palkkeina, muut valot ja kytkimet laattoina. Zigbee-valoryhm\xE4t n\xE4ytet\xE4\xE4n yhten\xE4 valaisimena.",
    light_entity: "Valo tai kytkin",
    light_name: "Nimi",
    light_name_helper: "J\xE4tt\xE4m\xE4ll\xE4 nimen sy\xF6tt\xE4m\xE4tt\xE4, k\xE4ytet\xE4\xE4n laitteen nime\xE4",
    light_icon: "Kuvake",
    light_icon_helper: "N\xE4ytet\xE4\xE4n valon laatassa. Himmennett\xE4vien valojen palkeissa ei ole kuvaketta.",
    scenes: "Tilanteet ja skriptit",
    scenes_helper: "Tilanne, joka muuttaa vain yht\xE4 kortin valoa, n\xE4ytet\xE4\xE4n kyseisen valon kanssa. Muut tilanteet ovat skriptien kanssa omina painikkeinaan valojen alla.",
    scene_entity: "Tilanne tai skripti",
    scene_name: "Nimi",
    scene_icon: "Kuvake",
    position: "Paikka",
    position_auto: "Automaattinen",
    position_room: "Huoneen painikkeissa",
    adaptive_lighting: "Adaptive Lighting -kytkin",
    adaptive_lighting_helper: "Kytkee mukautuvan valaistuksen p\xE4\xE4lle ja pois kortin yl\xE4osasta",
    turn_on: "Huoneen valojen sytytt\xE4minen",
    turn_on_helper: "Mit\xE4 huoneen painike sytytt\xE4\xE4, kun kaikki valot ovat pois p\xE4\xE4lt\xE4",
    turn_on_all: "Kaikki valot",
    turn_on_lights_option: "Esivalitut valot",
    turn_on_scene_option: "Tilanne tai skripti",
    turn_on_lights: "Sytytett\xE4v\xE4t valot",
    turn_on_scene: "K\xE4ynnistett\xE4v\xE4 tilanne tai skripti",
    turn_off: "Huoneen valojen sammuttaminen",
    turn_off_helper: "Mitk\xE4 valot huoneen painike sammuttaa, kun yksikin valo on p\xE4\xE4ll\xE4",
    turn_off_all: "Kaikki valot",
    turn_off_lights_option: "Esivalitut valot",
    turn_off_lights: "Sammutettavat valot"
  }
};

// src/localize/localize.ts
var FILES = { "./languages/en.json": en_default, "./languages/fi.json": fi_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
var LANGUAGE_CODES = Object.keys(LANGUAGES).sort();
function translate(language, key) {
  for (const code of languageCodes(language)) {
    const text = read(LANGUAGES[code], key);
    if (text !== void 0) {
      return text;
    }
  }
  return read(LANGUAGES.en, key) ?? key;
}
function languageCodes(language) {
  const tag = (language ?? "en").trim().toLowerCase().replace(/_/g, "-");
  const base = tag.split("-")[0];
  return tag === base ? [base] : [tag, base];
}
function read(table, key) {
  let value = table;
  for (const part of key.split(".")) {
    if (value === null || typeof value !== "object") {
      return void 0;
    }
    value = value[part];
  }
  return typeof value === "string" ? value : void 0;
}
function browserLanguage() {
  return document.documentElement.lang || navigator.language || "en";
}

// src/editor.ts
function fromArea(hass, config, scripts = {}) {
  const lights = areaLights(hass, config.area);
  return { ...config, lights, scenes: areaScenes(hass, config.area, lights, scripts) };
}
async function readScripts(hass) {
  if (!hass.callWS) {
    return {};
  }
  const ids = Object.keys(hass.states).filter((id) => domainOf(id) === "script");
  const read2 = await Promise.all(
    ids.map(
      (id) => hass.callWS({ type: "script/config", entity_id: id }).then(
        (answer) => [id, lightsIn(answer.config)],
        () => void 0
      )
    )
  );
  return Object.fromEntries(read2.filter((entry) => entry !== void 0));
}
function compact(config) {
  const result = { ...config };
  const lights = lightsOf(config).map((light) => {
    const entry = { entity: light.entity };
    if (light.name) {
      entry.name = light.name;
    }
    if (light.icon) {
      entry.icon = light.icon;
    }
    return Object.keys(entry).length > 1 ? entry : entry.entity;
  });
  const scenes = scenesOf(config).map((scene) => {
    const entry = { entity: scene.entity };
    if (scene.name) {
      entry.name = scene.name;
    }
    if (scene.icon) {
      entry.icon = scene.icon;
    }
    if (scene.position && scene.position !== "auto") {
      entry.position = scene.position;
    }
    return Object.keys(entry).length > 1 ? entry : entry.entity;
  });
  result.lights = lights;
  result.scenes = scenes;
  if (result.turn_on !== "lights" || !result.turn_on_lights?.length) {
    delete result.turn_on_lights;
  }
  if (result.turn_on !== "scene") {
    delete result.turn_on_scene;
  }
  if (result.turn_on === "all") {
    delete result.turn_on;
  }
  if (result.turn_off !== "lights" || !result.turn_off_lights?.length) {
    delete result.turn_off_lights;
  }
  if (result.turn_off === "all") {
    delete result.turn_off;
  }
  if (result.layout === "full") {
    delete result.layout;
  }
  if (result.icon_mode === "auto") {
    delete result.icon;
  }
  if (result.icon_mode === "auto" || result.icon) {
    delete result.icon_mode;
  }
  for (const key of [
    "layout",
    "area",
    "name",
    "icon_mode",
    "icon",
    "adaptive_lighting",
    "turn_on",
    "turn_on_scene",
    "turn_off",
    "lights",
    "scenes"
  ]) {
    const value = result[key];
    if (value === void 0 || value === null || value === "" || Array.isArray(value) && !value.length) {
      delete result[key];
    }
  }
  return result;
}
var RoomLightsCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = { type: "custom:room-lights-card" };
  }
  setConfig(config) {
    this.config = { ...config };
  }
  render() {
    if (!this.hass) {
      return A;
    }
    const hass = this.hass;
    const lights = lightsOf(this.config);
    const ids = lights.map((light) => light.entity);
    const area = this.config.area ? hass.areas?.[this.config.area] : void 0;
    const data = {
      layout: "full",
      turn_on: "all",
      turn_off: "all",
      ...this.config,
      icon_mode: iconModeOf(this.config),
      lights,
      scenes: scenesOf(this.config).map((scene) => ({ position: "auto", ...scene }))
    };
    const custom = iconModeOf(this.config) === "custom";
    const button = hasIcon(this.config);
    const turnOn = this.config.turn_on ?? "all";
    const turnOff = this.config.turn_off ?? "all";
    return b2`
            ${this.form(data, [
      layoutField(LAYOUTS, (key) => this.text(key)),
      { name: "name", selector: { text: {} } },
      dropdown("icon_mode", ICON_MODES, (key) => this.text(key)),
      ...custom ? [{ name: "icon", selector: { icon: {} } }] : [],
      { name: "area", selector: { area: {} } }
    ])}
            <div class="fill">
                <ha-button appearance="filled" size="small" @click=${this.fill}>${this.text("editor.fill")}</ha-button>
                <p class="editor-helper">${this.text("editor.fill_helper")}</p>
            </div>
            ${this.form(data, [this.lightsField()])}
            <p class="editor-helper">${this.text("editor.lights_helper")}</p>
            ${this.form(data, [this.scenesField(lights, area?.name)])}
            <p class="editor-helper">${this.text("editor.scenes_helper")}</p>
            ${this.form(data, [
      { name: "adaptive_lighting", selector: { entity: { filter: [{ domain: "switch", integration: "adaptive_lighting" }] } } },
      ...button ? this.buttonFields(turnOn, turnOff, ids) : []
    ])}
        `;
  }
  /** What the room's button turns on and off. */
  buttonFields(turnOn, turnOff, ids) {
    return [
      {
        name: "turn_on",
        required: true,
        selector: {
          select: {
            mode: "dropdown",
            options: [
              { value: "all", label: this.text("editor.turn_on_all") },
              { value: "lights", label: this.text("editor.turn_on_lights_option") },
              { value: "scene", label: this.text("editor.turn_on_scene_option") }
            ]
          }
        }
      },
      ...turnOn === "lights" ? [{ name: "turn_on_lights", selector: { entity: { multiple: true, include_entities: ids } } }] : [],
      ...turnOn === "scene" ? [{ name: "turn_on_scene", selector: { entity: { filter: [{ domain: ["scene", "script"] }] } } }] : [],
      {
        name: "turn_off",
        required: true,
        selector: {
          select: {
            mode: "dropdown",
            options: [
              { value: "all", label: this.text("editor.turn_off_all") },
              { value: "lights", label: this.text("editor.turn_off_lights_option") }
            ]
          }
        }
      },
      ...turnOff === "lights" ? [{ name: "turn_off_lights", selector: { entity: { multiple: true, include_entities: ids } } }] : []
    ];
  }
  form(data, schema) {
    return b2`<ha-form
            .hass=${this.hass}
            .data=${data}
            .schema=${schema}
            .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
            .computeHelper=${(entry) => this.helper(entry.name)}
            @value-changed=${this.valueChanged}
        ></ha-form>`;
  }
  /** A field inside the object selector takes its helper from `description`, as ha-form's computeHelper doesn't reach it. */
  lightsField() {
    return {
      name: "lights",
      selector: {
        object: {
          multiple: true,
          label_field: "entity",
          description_field: "name",
          fields: {
            entity: {
              label: this.text("editor.light_entity"),
              required: true,
              selector: { entity: { filter: [{ domain: ["light", "switch"] }] } }
            },
            name: {
              label: this.text("editor.light_name"),
              description: this.text("editor.light_name_helper"),
              selector: { text: {} }
            },
            icon: {
              label: this.text("editor.light_icon"),
              description: this.text("editor.light_icon_helper"),
              selector: { icon: {} }
            }
          }
        }
      }
    };
  }
  /** A scene's place is offered among the card's lights: a dimmable light's row, or an on/off light's tile. */
  scenesField(lights, areaName) {
    const hass = this.hass;
    const ids = lights.map((light) => light.entity);
    const rows = lights.map((light) => ({ value: light.entity, label: light.name || lightName(hass, light.entity, ids, areaName) }));
    return {
      name: "scenes",
      selector: {
        object: {
          multiple: true,
          label_field: "entity",
          description_field: "name",
          fields: {
            entity: {
              label: this.text("editor.scene_entity"),
              required: true,
              selector: { entity: { filter: [{ domain: ["scene", "script"] }] } }
            },
            name: { label: this.text("editor.scene_name"), selector: { text: {} } },
            icon: { label: this.text("editor.scene_icon"), selector: { icon: {} } },
            position: {
              label: this.text("editor.position"),
              selector: {
                select: {
                  mode: "dropdown",
                  options: [
                    { value: "auto", label: this.text("editor.position_auto") },
                    { value: "room", label: this.text("editor.position_room") },
                    ...rows
                  ]
                }
              }
            }
          }
        }
      }
    };
  }
  static get styles() {
    return [
      editorHelperStyle,
      i`
                ha-form {
                    display: block;
                    margin-bottom: 8px;
                }

                .fill {
                    margin: 0 0 24px;
                    padding: 0 16px;
                }

                /* The area's helper sits under its button, inside the button's padding. */
                .fill .editor-helper {
                    margin: 6px 0 0;
                    padding: 0;
                }
            `
    ];
  }
  valueChanged(event) {
    this.changed({ ...this.config, ...event.detail.value });
  }
  async fill() {
    if (this.hass) {
      this.changed(fromArea(this.hass, this.config, await readScripts(this.hass)));
    }
  }
  changed(config) {
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: compact(config) }, bubbles: true, composed: true }));
  }
  text(key) {
    return translate(this.language(), key);
  }
  helper(name) {
    return helperOf((key) => this.text(key), name);
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
};
__decorateClass([
  n4({ attribute: false })
], RoomLightsCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], RoomLightsCardEditor.prototype, "config", 2);
RoomLightsCardEditor = __decorateClass([
  t3("room-lights-card-editor")
], RoomLightsCardEditor);

// src/layout.ts
var ROW_PX = 56;
var ROW_GAP_PX = 8;
var BORDER_PX = 2;
var HEADER_PX = 32;
var FULL_PAD_PX = 16;
var FULL_LINE_PX = 28;
var LINE_GAP_PX = 8;
var GROUP_GAP_PX = 12;
var COMPACT_PAD_PX = 12;
var COMPACT_LINE_PX = 24;
var COMPACT_TOP_PX = 6;
var TROUBLE_ROWS = { full: 2, compact: 3, line: 1 };
var HALF_TILE_PX = 144;
function heightOf(rows) {
  return rows * (ROW_PX + ROW_GAP_PX) - ROW_GAP_PX;
}
function rowsFor(pixels) {
  return Math.max(1, Math.ceil((pixels + ROW_GAP_PX) / (ROW_PX + ROW_GAP_PX)));
}
function tileLines(across) {
  let lines = 0;
  let left = false;
  for (const wide of across) {
    if (wide) {
      lines += 1;
      left = false;
    } else if (left) {
      left = false;
    } else {
      lines += 1;
      left = true;
    }
  }
  return lines;
}
function linesPx(lines, line) {
  return lines * line + (lines - 1) * LINE_GAP_PX;
}
function fullRows(groups, headed = true) {
  const parts = [...headed ? [HEADER_PX] : [], ...groups.filter((lines) => lines > 0).map((lines) => linesPx(lines, FULL_LINE_PX))];
  const gaps = Math.max(0, parts.length - 1) * GROUP_GAP_PX;
  return rowsFor(BORDER_PX + 2 * FULL_PAD_PX + parts.reduce((sum, part) => sum + part, 0) + gaps);
}
function compactRows(lines, headed = true) {
  const body = lines ? (headed ? COMPACT_TOP_PX : 0) + linesPx(lines, COMPACT_LINE_PX) : 0;
  return rowsFor(BORDER_PX + 2 * COMPACT_PAD_PX + (headed ? HEADER_PX : 0) + body);
}
function columnWidth(half, across) {
  return Math.ceil(Math.max(0, ...half, ...across.map((width) => (width - LINE_GAP_PX) / 2)));
}

// src/look.ts
var lookHeader = /* @__PURE__ */ (() => i`
    .look-header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        min-width: 0;
    }

    .look-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 20px;
        line-height: 24px;
        font-weight: 400;
        color: var(--primary-text-color);
    }

    /* Flex boxes without a line height: an inline icon's line box sits it below the disc's centre. */
    .look-disc {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 16%, transparent);
        color: var(--look-state, var(--state-icon-color, var(--secondary-text-color)));
        --mdc-icon-size: 20px;
    }

    .look-disc ha-icon {
        display: flex;
    }

    /* The title's 24 px line ends 4 px above the row's end, so this line starts 2 px under it. */
    .look-sub {
        flex: none;
        min-width: 0;
        margin-top: -2px;
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    /* Indented to the title: the disc and the gap. */
    .look-header:has(.look-disc) + .look-sub {
        padding-inline-start: 40px;
    }
`)();
var PROBLEM_ICONS = {
  /** Nothing has been chosen in the card's settings yet. */
  setup: "mdi:cog-outline",
  /** What is chosen doesn't exist, or the card can't draw it. */
  missing: "mdi:help-circle-outline",
  /** It exists, but has no data right now. */
  unavailable: "mdi:cloud-off-outline"
};
var IDS_GAP_PX = 6;
var IDS_EDGE_PX = 8;
var lookMessage = /* @__PURE__ */ (() => i`
    .look-message {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        font-size: 13px;
        line-height: 18px;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }

    .look-message > ha-icon {
        flex: none;
        display: flex;
    }

    .look-message-text {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .look-header + .look-message:not(.look-middle) {
        margin-top: 8px;
    }

    .look-message.look-middle {
        flex: 1 1 auto;
        box-sizing: border-box;
        justify-content: center;
        text-align: center;
    }

    .look-message.look-middle:not(.look-beside) {
        flex-direction: column;
        gap: 6px;
        --mdc-icon-size: 24px;
    }

    .look-plot > .look-message.look-middle {
        position: absolute;
        inset: 0;
        padding: 0 12px;
    }

    /* Beside its icon the text has one line, and the button after it stays whole. */
    .look-message.look-beside .look-message-text {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .look-message.look-beside .look-message-words {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* A 24 px target that leaves the line 18 px high. */
    .look-ids-button {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 24px;
        height: 24px;
        margin: -3px 0;
        padding: 0;
        border: 0;
        border-radius: 50%;
        vertical-align: middle;
        line-height: 0;
        background: none;
        color: inherit;
        cursor: pointer;
        --mdc-icon-size: 16px;
    }

    .look-ids-button ha-icon {
        display: flex;
    }

    .look-ids-button.look-pinned {
        background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
    }

    .look-ids-button:focus-visible {
        outline: 2px solid var(--primary-color);
    }

    @media (hover: hover) {
        .look-ids-button:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
        }
    }

    /* The tooltip's box, in the top layer, where no card clips it. */
    .look-ids {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        max-width: calc(100vw - 16px);
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        text-align: start;
        overflow-wrap: anywhere;
        user-select: text;
    }
`)();
var shownIds;
function hideIds() {
  shownIds?.togglePopover(false);
}
function showIds(button) {
  const popup = button.nextElementSibling;
  popup.togglePopover(true);
  const at = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const left = Math.min(at.left + at.width / 2 - width / 2, window.innerWidth - width - IDS_EDGE_PX);
  const above = at.top - IDS_GAP_PX - height;
  popup.style.left = `${Math.max(left, IDS_EDGE_PX)}px`;
  popup.style.top = `${above >= IDS_EDGE_PX ? above : at.bottom + IDS_GAP_PX}px`;
  shownIds = popup;
  window.addEventListener("scroll", hideIds, true);
}
function enterIds(event) {
  const button = event.currentTarget;
  button.popoverTargetElement = button.nextElementSibling;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) showIds(button);
}
function leaveIds(event) {
  const button = event.currentTarget;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) {
    button.nextElementSibling.togglePopover(false);
  }
}
function pinIds(event) {
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget;
  if (button.classList.toggle("look-pinned")) showIds(button);
  else button.nextElementSibling.togglePopover(false);
}
function closingIds(event) {
  if (event.newState !== "closed") return;
  const popup = event.currentTarget;
  popup.previousElementSibling?.classList.remove("look-pinned");
  if (shownIds === popup) {
    shownIds = void 0;
    window.removeEventListener("scroll", hideIds, true);
  }
}
function idsInfo(ids) {
  return b2`<button
            class="look-ids-button"
            type="button"
            aria-label=${ids.join(", ")}
            @pointerenter=${enterIds}
            @pointerleave=${leaveIds}
            @click=${pinIds}
        >
            <ha-icon icon="mdi:information-outline"></ha-icon>
        </button>
        <div class="look-ids" popover="auto" @beforetoggle=${closingIds} @click=${(event) => event.stopPropagation()}>
            ${ids.map((id) => b2`<div>${id}</div>`)}
        </div>`;
}
function message(classes, icon, text, ids) {
  return b2`<div class="look-message ${classes}">
        <ha-icon icon=${icon}></ha-icon>
        <div class="look-message-text">
            <span class="look-message-words" title=${classes.includes("look-beside") ? text : A}>${text}</span>
            ${ids.length ? idsInfo(ids) : A}
        </div>
    </div>`;
}
function problem(kind, text, { ids = [], beside = false } = {}) {
  return message(beside ? "look-middle look-beside" : "look-middle", PROBLEM_ICONS[kind], text, ids);
}

// src/room-lights-card.ts
console.info(
  `%c  ROOM-LIGHTS-CARD 
%c  ${CARD_VERSION}     `,
  "color: orange; font-weight: bold; background: black",
  "color: white; font-weight: bold; background: dimgray"
);
var registry = window;
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
  type: "room-lights-card",
  name: translate(browserLanguage(), "common.name"),
  description: translate(browserLanguage(), "common.description"),
  documentationURL: "https://github.com/jesmak/room-lights-card",
  preview: true
});
var NARROW_PX = 400;
var LINE_BUTTON_PX = 36;
var SLACK_PX = 0.01;
var MISSING_ICON = "mdi:help-circle-outline";
var percents = /* @__PURE__ */ new Map();
function px(value) {
  return Number.parseFloat(value ?? "") || 0;
}
function fadeLine(line) {
  const left = Math.abs(line.scrollLeft);
  line.classList.toggle("scrolled", left > 1);
  line.classList.toggle("at-end", left + line.clientWidth >= line.scrollWidth - 1);
}
function textWidth(element) {
  const range = document.createRange();
  range.selectNodeContents(element);
  return range.getBoundingClientRect().width;
}
var TOUCH_SLACK_PX = 6;
function pctAt(event, bar) {
  const box = bar.getBoundingClientRect();
  const share = box.width > 0 ? (event.clientX - box.left) / box.width : 0;
  return Math.round(Math.min(1, Math.max(0, share)) * 100);
}
var RoomLightsCard = class extends i4 {
  constructor() {
    super(...arguments);
    this.pending = /* @__PURE__ */ new Map();
    this.narrow = false;
    this.across = /* @__PURE__ */ new Set();
    this.column = 0;
    /** What the tiles were last measured with: each one's name and scenes, and the card's padding. */
    this.tilesMeasured = "";
    this.shortMarks = /* @__PURE__ */ new Set();
    this.lineDrop = 0;
    this.lineDragged = false;
    /** Key presses waiting to be sent, per light, as each light's keys are sent on their own. */
    this.keyTimers = /* @__PURE__ */ new Map();
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.measureSoon());
    this.lineScroll = (event) => fadeLine(event.currentTarget);
    this.lineDown = (event) => {
      const line = event.currentTarget;
      this.lineDragged = false;
      if (event.pointerType !== "mouse" || event.button > 0 || line.scrollWidth <= line.clientWidth) return;
      this.lineDrag = { line, x: event.clientX, left: line.scrollLeft, moved: false, pointer: event.pointerId };
    };
    /** A drag starts once the mouse has moved a few pixels, so a click on a pill stays a click. */
    this.lineMove = (event) => {
      const drag = this.lineDrag;
      if (!drag) return;
      const moved = event.clientX - drag.x;
      if (!drag.moved && Math.abs(moved) < 4) return;
      if (!drag.moved) {
        drag.moved = true;
        drag.line.setPointerCapture?.(drag.pointer);
        drag.line.classList.add("dragging");
      }
      drag.line.scrollLeft = drag.left - moved;
    };
    this.lineUp = () => {
      this.lineDragged = this.lineDrag?.moved ?? false;
      this.lineDrag?.line.classList.remove("dragging");
      this.lineDrag = void 0;
    };
    /** A line that scrolls sideways has no scrollbar to drag, so a mouse's wheel scrolls it while it has more to show. */
    this.wheel = (event) => {
      const line = event.currentTarget;
      if (event.deltaX || event.shiftKey || line.scrollWidth <= line.clientWidth) return;
      const before = line.scrollLeft;
      line.scrollLeft += event.deltaY;
      if (line.scrollLeft !== before) event.preventDefault();
    };
    this.dragMove = (event) => {
      const drag = this.drag;
      if (!drag || !drag.moving && Math.abs(event.clientX - drag.x) < TOUCH_SLACK_PX) {
        return;
      }
      this.drag = { ...drag, moving: true, pct: pctAt(event, event.currentTarget) };
    };
    /** The change is sent when the bar is let go, not while it moves, so a light gets one command per drag. */
    this.dragEnd = (event) => {
      if (!this.drag) {
        return;
      }
      const { entity } = this.drag;
      const pct = pctAt(event, event.currentTarget);
      this.drag = void 0;
      if (!isUnavailable(this.hass?.states[entity])) {
        this.setBrightness(entity, pct);
      }
    };
    /** The browser took the pointer for scrolling: nothing is sent. */
    this.dragCancel = () => {
      this.drag = void 0;
    };
  }
  static getConfigElement() {
    return document.createElement("room-lights-card-editor");
  }
  /** Added from the picker, the card shows the first area, by name, that has lights. */
  static getStubConfig(hass) {
    const area = hass ? firstArea(hass) : void 0;
    if (!hass || !area) {
      return {};
    }
    const lights = areaLights(hass, area);
    return { area, lights, scenes: areaScenes(hass, area, lights) };
  }
  setConfig(config) {
    const language = browserLanguage();
    if (!config || config.lights !== void 0 && !Array.isArray(config.lights) || config.scenes !== void 0 && !Array.isArray(config.scenes)) {
      throw new Error(translate(language, "common.invalid_configuration"));
    }
    const removed = removedOptions(config);
    if (removed.length) {
      throw new Error(translate(language, "common.removed_options").replace("{options}", removed.join(", ")));
    }
    if (config.layout != null && !LAYOUTS.includes(config.layout)) {
      throw new Error(translate(language, "common.invalid_layout"));
    }
    if (config.icon_mode != null && !ICON_MODES.includes(config.icon_mode)) {
      throw new Error(translate(language, "common.invalid_icon_mode"));
    }
    if (config.turn_on != null && !TURN_ONS.includes(config.turn_on)) {
      throw new Error(translate(language, "common.invalid_turn_on"));
    }
    if (config.turn_off != null && !TURN_OFFS.includes(config.turn_off)) {
      throw new Error(translate(language, "common.invalid_turn_off"));
    }
    this.config = { ...config };
  }
  getCardSize() {
    return this.rows();
  }
  /** The rows are the card's only height, so the layout tab can't change them. The full layout is a whole section. */
  getGridOptions() {
    const rows = this.rows();
    if (this.kind() === "line") return { columns: 12, min_columns: 12, max_columns: 12, rows: 1, min_rows: 1, max_rows: 1 };
    return this.kind() === "compact" ? { columns: 6, min_columns: 6, max_columns: 12, rows, min_rows: rows, max_rows: rows } : { columns: 12, min_columns: 12, max_columns: 12, rows, min_rows: rows, max_rows: rows };
  }
  kind() {
    return this.config?.layout ?? "full";
  }
  /** The rows the card's parts take, from its config, and in the full layout from which tiles take both columns. */
  rows() {
    if (!this.config || this.kind() === "line") return 1;
    const room = this.room();
    if (this.isEmpty(room)) return TROUBLE_ROWS[this.kind()];
    const headed = this.headed(room);
    if (this.kind() === "compact") {
      const parts = [room.missing.length > 0, !!room.adaptive, room.toggles.length > 0, room.scenes.length > 0].filter(
        Boolean
      ).length;
      return compactRows(room.bars.length + parts, headed);
    }
    const across = (entity) => this.across.has(entity);
    return fullRows(
      [
        room.missing.length ? 1 : 0,
        room.bars.length,
        tileLines(room.toggles.map((light) => across(light.entity))),
        tileLines(room.roomScenes.map((scene) => across(scene.entity)))
      ],
      headed
    );
  }
  /** Whether there is nothing to show: no light or scene is chosen, or none of them is there. */
  isEmpty(room) {
    return !room.ids.length && !room.scenes.length;
  }
  /** Whether the card has a header. In the compact layout that is the icon and the name alone. */
  headed(room) {
    const own = hasIcon(this.config) || this.cardName() !== "";
    return own || this.kind() === "full" && !this.isEmpty(room) && (room.ids.length > 0 || !!room.adaptive);
  }
  /**
   * The card's lights by kind, and each scene's place: by a light it alone sets, or with the room's. Without Home
   * Assistant's states the kinds aren't known yet, and every light counts as one that turns on and off.
   */
  room() {
    const config = this.config;
    const hass = this.hass;
    const missing = hass ? missingOf(hass, config) : [];
    const there = ({ entity }) => !missing.includes(entity);
    const lights = lightsOf(config).filter(there);
    const ids = lights.map((light) => light.entity);
    const area = hass && config.area ? hass.areas?.[config.area] : void 0;
    const names = new Map(
      lights.map((light) => [light.entity, light.name || (hass ? lightName(hass, light.entity, ids, area?.name) : light.entity)])
    );
    const bars = lights.filter((light) => isDimmable(hass?.states[light.entity]));
    const toggles = lights.filter((light) => !bars.includes(light));
    const scenes = scenesOf(config).filter(there);
    const adaptive = config.adaptive_lighting && there({ entity: config.adaptive_lighting }) ? config.adaptive_lighting : void 0;
    const placed = new Map(ids.map((id) => [id, []]));
    const roomScenes = [];
    for (const scene of scenes) {
      const place = hass ? placeOf(hass, scene, ids) : "room";
      (placed.get(place) ?? roomScenes).push(scene);
    }
    return { ids, names, bars, toggles, placed, roomScenes, scenes, adaptive, missing };
  }
  /** A theme's font can arrive after the first render, and the tiles' widths are measured again once it has. */
  connectedCallback() {
    super.connectedCallback();
    void document.fonts?.ready.then(() => {
      this.tilesMeasured = "";
      this.requestUpdate();
    });
    if (this.hasUpdated) this.follow();
  }
  /**
   * A change still waiting for its keys to stop is sent at once, not lost, when the card leaves the page. A drag still
   * under way is forgotten, as its release never comes, such as when a popup closes under the finger.
   */
  disconnectedCallback() {
    super.disconnectedCallback();
    this.resizes?.disconnect();
    this.observed = void 0;
    cancelAnimationFrame(this.frame ?? 0);
    this.drag = void 0;
    for (const [entity, { timer, pct }] of this.keyTimers) {
      clearTimeout(timer);
      this.sendKeys(entity, pct);
    }
  }
  shouldUpdate(changed) {
    const previous = changed.get("hass");
    if (!this.config || !this.hass || changed.size > 1 || !changed.has("hass") || !previous) {
      return true;
    }
    if (previous.areas !== this.hass.areas || previous.entities !== this.hass.entities || previous.devices !== this.hass.devices || previous.locale !== this.hass.locale) {
      return true;
    }
    return this.watched().some((id) => previous.states[id] !== this.hass?.states[id]);
  }
  willUpdate(changed) {
    if (changed.has("hass") && this.pending.size) {
      const waiting = new Map(
        [...this.pending].filter(([id, pending]) => this.keyTimers.has(id) || this.hass?.states[id] === pending.state)
      );
      if (waiting.size !== this.pending.size) {
        this.pending = waiting;
      }
    }
  }
  updated() {
    if (this.isConnected) this.follow();
    this.renderRoot.querySelectorAll(".line").forEach(fadeLine);
  }
  /** Follows the ha-card's size, and measures it again. */
  follow() {
    const card = this.renderRoot.querySelector("ha-card") ?? void 0;
    if (card !== this.observed) {
      if (this.observed) this.resizes?.unobserve(this.observed);
      if (card) this.resizes?.observe(card);
      this.observed = card;
    }
    this.measureSoon();
  }
  measureSoon() {
    cancelAnimationFrame(this.frame ?? 0);
    this.frame = requestAnimationFrame(() => this.measure());
  }
  /**
   * The full layout's padding, by the card's width, its tiles' widths, from their names, and in either layout how much
   * of "unavailable" the bars have room for. A hidden card keeps the last.
   */
  measure() {
    const card = this.renderRoot.querySelector("ha-card");
    if (!card?.offsetWidth) return;
    this.measureMarks(card);
    if (this.kind() === "line") this.measureLine(card);
    if (this.kind() !== "full") return;
    const narrow = card.offsetWidth < NARROW_PX;
    if (narrow !== this.narrow) this.narrow = narrow;
    this.measureTiles(card);
  }
  /**
   * An unavailable light's bar says so in words while they fit whole beside its name, and as the icon alone, with the
   * words as its tooltip, when they don't. The words are laid out either way, hidden while only the icon shows, so
   * their width is known. The name's box stretches to fill the bar, so its text is measured instead.
   */
  measureMarks(card) {
    const short = /* @__PURE__ */ new Set();
    for (const bar of card.querySelectorAll(".bar.unavailable")) {
      const name = bar.querySelector(".bar-name");
      const mark = bar.querySelector(".mark");
      const words = bar.querySelector(".mark-text");
      if (!name || !mark || !words) continue;
      const style = getComputedStyle(bar);
      const room = bar.clientWidth - px(style.paddingLeft) - px(style.paddingRight);
      const icon = mark.firstElementChild instanceof HTMLElement ? mark.firstElementChild.offsetWidth : 0;
      const need = textWidth(name) + px(style.columnGap) + icon + px(getComputedStyle(mark).columnGap) + words.offsetWidth;
      if (need > room + SLACK_PX) short.add(bar.dataset.key ?? "");
    }
    if (short.size !== this.shortMarks.size || [...short].some((key) => !this.shortMarks.has(key))) this.shortMarks = short;
  }
  /**
   * A single light's name in the line layout keeps its whole width by leaving out the power button, then the cog, and
   * only then is cut. It is measured against the bar with its brightest value shown, so the buttons don't come and go
   * as the light is switched.
   */
  measureLine(card) {
    const bar = card.querySelector(":scope > .bar");
    const name = bar?.querySelector(".bar-name");
    if (!bar || !name) {
      if (this.lineDrop) this.lineDrop = 0;
      return;
    }
    const style = getComputedStyle(bar);
    const probe = document.createElement("span");
    probe.className = "value";
    probe.textContent = this.percent(100);
    bar.append(probe);
    const value = probe.offsetWidth;
    probe.remove();
    const room = bar.clientWidth - px(style.paddingLeft) - px(style.paddingRight) - this.lineDrop * LINE_BUTTON_PX;
    const need = textWidth(name) + px(style.columnGap) + value - SLACK_PX;
    const drop = need <= room ? 0 : need <= room + LINE_BUTTON_PX ? 1 : 2;
    if (drop !== this.lineDrop) this.lineDrop = drop;
  }
  /**
   * Each tile's content at its own width: one that needs more than half a 320 px card's content takes both columns,
   * at every width, and the columns are as wide as the tiles on them need. Computed widths are the layout's, so a
   * dialog's opening scale doesn't shrink them.
   */
  measureTiles(card) {
    const tiles = [...card.querySelectorAll(".tile")];
    const content = JSON.stringify([
      this.narrow,
      tiles.map((tile) => [tile.dataset.key, tile.querySelector(".tile-name")?.textContent, tile.querySelectorAll(".scene").length])
    ]);
    if (content === this.tilesMeasured) return;
    this.tilesMeasured = content;
    tiles.forEach((tile) => tile.classList.add("measuring"));
    const needs = tiles.map((tile) => ({ key: tile.dataset.key ?? "", need: px(getComputedStyle(tile).width) }));
    tiles.forEach((tile) => tile.classList.remove("measuring"));
    const wide = needs.filter(({ need }) => need > HALF_TILE_PX + SLACK_PX);
    const across = new Set(wide.map(({ key }) => key));
    const column = columnWidth(
      needs.filter((entry) => !across.has(entry.key)).map(({ need }) => need),
      wide.map(({ need }) => need)
    );
    if (across.size !== this.across.size || [...across].some((key) => !this.across.has(key))) this.across = across;
    if (column !== this.column) this.column = column;
  }
  watched() {
    const config = this.config;
    return [
      ...lightsOf(config).map((light) => light.entity),
      ...scenesOf(config).map((scene) => scene.entity),
      ...[config.adaptive_lighting, config.turn_on_scene].filter((id) => !!id)
    ];
  }
  render() {
    if (!this.hass || !this.config) {
      return A;
    }
    const room = this.room();
    const compact2 = this.kind() === "compact";
    const empty = this.isEmpty(room);
    if (this.kind() === "line") {
      return b2`<ha-card class="line-layout drop-${this.lineDrop}" style="height: ${heightOf(1)}px"
                >${empty ? b2`${this.ownHeader(room)}${this.trouble(room, true)}` : this.lineRow(room)}</ha-card
            >`;
    }
    const classes = [compact2 ? "compact" : "full", !compact2 && this.narrow ? "narrow" : ""].join(" ");
    return b2`
            <ha-card class=${classes} style="height: ${heightOf(this.rows())}px">
                ${this.headed(room) ? this.header(room, compact2, empty) : A}
                ${empty ? this.trouble(room, false) : b2`<div class="body">${this.missingLine(room)} ${compact2 ? this.compactBody(room) : this.fullBody(room)}</div>`}
            </ha-card>
        `;
  }
  /** What a card with nothing to show says: that nothing is chosen yet, or that nothing chosen is there. */
  trouble(room, beside) {
    return room.missing.length ? problem("missing", this.missingText(room), { ids: room.missing, beside }) : problem("setup", this.text("common.choose"), { beside });
  }
  missingText(room) {
    const count = room.missing.length;
    return this.text(count === 1 ? "common.missing_one" : "common.missing_other", { count: String(count) });
  }
  /** What is missing while the rest of the card is there, with the IDs behind the info button. */
  missingLine(room) {
    if (!room.missing.length) return A;
    return b2`<div class="look-message missing">
            <ha-icon icon=${MISSING_ICON}></ha-icon>
            <div class="look-message-text"><span class="look-message-words">${this.missingText(room)}</span> ${idsInfo(room.missing)}</div>
        </div>`;
  }
  /** The same in the line layout, which has no room for the words: they are the icon's tooltip. */
  missingMark(room) {
    if (!room.missing.length) return A;
    const words = this.missingText(room);
    return b2`<div class="missing-mark">
            <span role="img" title=${words} aria-label=${words}><ha-icon icon=${MISSING_ICON}></ha-icon></span>${idsInfo(room.missing)}
        </div>`;
  }
  /** The name set, or the area's. One of only spaces, or an empty one in YAML, is none. */
  cardName() {
    const config = this.config;
    if (config.name != null) return String(config.name).trim();
    const area = config.area ? this.hass?.areas?.[config.area] : void 0;
    return area?.name || this.text("common.lights");
  }
  /** The room's icon, which turns its lights on and off, in the colour of the first light that is on. Without one, nothing. */
  disc(room) {
    const config = this.config;
    if (!hasIcon(config)) return A;
    const area = config.area ? this.hass?.areas?.[config.area] : void 0;
    const icon = iconModeOf(config) === "custom" ? config.icon : area?.icon || DEFAULT_ICON;
    const state = roomState(this.hass, room.ids);
    const on = state.on > 0;
    const label = this.text(on ? "common.turn_off" : "common.turn_on");
    return room.ids.length ? b2`<button
                  class="look-disc room"
                  style=${this.litStyle(state)}
                  title=${label}
                  aria-label=${label}
                  @click=${() => this.toggleRoom(room.ids, on)}
              >
                  <ha-icon .icon=${icon}></ha-icon>
              </button>` : b2`<span class="look-disc"><ha-icon .icon=${icon}></ha-icon></span>`;
  }
  litStyle(state) {
    return state.on > 0 ? `--look-state: ${state.color ?? "var(--state-light-active-color, #ff9800)"}` : "";
  }
  /**
   * The line layout, one row of a sections view. A single dimmable light is its power button, cog and bar, with the
   * card's name in the bar. Several lights are the title with the status under it. Then every scene at the right, on a
   * strip that scrolls sideways when they don't all fit, and Adaptive Lighting at the end.
   */
  lineRow(room) {
    const name = this.cardName();
    const solo = room.ids.length === 1 && room.bars.length === 1 ? room.bars[0] : void 0;
    const scenes = room.scenes.length ? this.line(room.scenes.map((scene) => this.sceneButton(scene))) : A;
    const adaptive = room.adaptive ? this.adaptiveButton(room.adaptive, false) : A;
    const missing = this.missingMark(room);
    if (solo) {
      return b2`${this.disc(room)}${this.powerButton(solo, room)}${this.cogButton(solo, room)}${this.bar(solo, name, room)}${missing}${scenes}${adaptive}`;
    }
    const state = roomState(this.hass, room.ids);
    return b2`
            ${this.disc(room)}
            <div class="line-title">
                ${this.titleText()}
                ${room.ids.length ? b2`<div class="line-status ${this.allUnavailable(room.ids) ? "warning" : ""}">
                              ${this.status(room.ids, state.on)}
                          </div>` : A}
            </div>
            ${missing}<span class="line-end"></span>${scenes}${adaptive}
        `;
  }
  titleText() {
    const name = this.cardName();
    return name ? b2`<div class="look-title" title=${name}>${name}</div>` : A;
  }
  /** The icon and the name alone, all that stays of a header when there is nothing to show. */
  ownHeader(room) {
    return b2`${this.disc(room)}${this.titleText()}`;
  }
  /** The room's icon, which turns its lights on and off, its name, and in the full layout its status and Adaptive Lighting. */
  header(room, compact2, empty) {
    if (empty) return b2`<div class="look-header">${this.ownHeader(room)}</div>`;
    const state = roomState(this.hass, room.ids);
    const on = state.on > 0;
    const lit = this.litStyle(state);
    return b2`
            <div class="look-header">
                ${this.ownHeader(room)}${this.cardName() ? A : b2`<span class="line-end"></span>`}
                ${!compact2 && room.adaptive ? this.adaptiveButton(room.adaptive, false) : A}
                ${!compact2 && room.ids.length ? b2`<span class="status ${on ? "on" : ""} ${this.allUnavailable(room.ids) ? "warning" : ""}" style=${lit}
                              >${this.status(room.ids, state.on)}</span
                          >` : A}
            </div>
        `;
  }
  allUnavailable(ids) {
    return ids.every((id) => isUnavailable(this.hass?.states[id]));
  }
  /** "Pois", "2/6 päällä", or "Päällä" for a single light. */
  status(ids, on) {
    if (this.allUnavailable(ids)) {
      return this.text("common.unavailable");
    }
    if (on === 0) {
      return this.text("common.off");
    }
    return ids.length > 1 ? this.text("common.lights_on", { on: String(on), total: String(ids.length) }) : this.text("common.on");
  }
  /** Adaptive Lighting's switch: an icon button in the full layout's header, a pill with its name in the compact layout. */
  adaptiveButton(id, named) {
    const entity = this.hass?.states[id];
    const label = this.text("common.adaptive_lighting");
    const icon = b2`<ha-icon icon="mdi:theme-light-dark"></ha-icon>`;
    return b2`<button
            class="${named ? "adaptive-pill" : "icon-button adaptive"} ${isOn(entity) ? "on" : ""}"
            title=${label}
            aria-label=${label}
            aria-pressed=${isOn(entity) ? "true" : "false"}
            ?disabled=${isUnavailable(entity)}
            @click=${() => this.call("switch", "toggle", id)}
        >
            ${icon}${named ? b2`<span>${label}</span>` : A}
        </button>`;
  }
  /**
   * The full layout: a row for each dimmable light in one grid, so every bar starts and ends on the same lines, then
   * the on/off lights' tiles and the room's scenes' tiles in two columns. A grid with no scenes on its rows has no
   * column for them.
   */
  fullBody(room) {
    const single = room.ids.length === 1;
    const rowScenes = room.bars.some((light) => room.placed.get(light.entity).length);
    const columns = `--column: ${this.column}px`;
    return b2`
            ${room.bars.length ? b2`<div class="rows ${rowScenes ? "" : "bare"}">
                          ${room.bars.map(
      (light) => b2`<div class="row">
                                      ${this.powerButton(light, room)} ${this.cogButton(light, room)}
                                      ${this.bar(light, single ? "" : room.names.get(light.entity), room)}
                                      ${rowScenes ? b2`<div class="row-scenes">${room.placed.get(light.entity).map((scene) => this.sceneButton(scene))}</div>` : A}
                                  </div>`
    )}
                      </div>` : A}
            ${room.toggles.length ? b2`<div class="tiles" style=${columns}>${room.toggles.map((light) => this.toggleTile(light, room))}</div>` : A}
            ${room.roomScenes.length ? b2`<div class="tiles" style=${columns}>${room.roomScenes.map((scene) => this.sceneTile(scene))}</div>` : A}
        `;
  }
  /**
   * The compact layout, each part on a line of its own: Adaptive Lighting, a bar for each dimmable light with its power
   * button and cog inside it, the on/off lights, and every scene, those set on one light included.
   */
  compactBody(room) {
    const single = room.ids.length === 1;
    return b2`
            ${room.adaptive ? this.adaptiveButton(room.adaptive, true) : A}
            ${room.bars.length ? b2`<div class="bars">
                          ${room.bars.map(
      (light) => b2`<div class="compact-bar">
                                      ${this.bar(light, single ? "" : room.names.get(light.entity), room)}
                                      <div class="bar-ends">${this.powerButton(light, room)}${this.cogButton(light, room)}</div>
                                  </div>`
    )}
                      </div>` : A}
            ${room.toggles.length ? this.line(room.toggles.map((light) => this.togglePill(light, room))) : A}
            ${room.scenes.length ? this.line(room.scenes.map((scene) => this.scenePill(scene))) : A}
        `;
  }
  /**
   * A line of pills that scrolls sideways, by touch as any scroller does. It has no scrollbar, so a mouse scrolls it
   * by dragging it or with its wheel too.
   */
  line(pills) {
    return b2`<div
            class="line"
            @wheel=${this.wheel}
            @scroll=${this.lineScroll}
            @pointerdown=${this.lineDown}
            @pointermove=${this.lineMove}
            @pointerup=${this.lineUp}
            @pointercancel=${this.lineUp}
            @click=${{ handleEvent: (event) => this.lineClick(event), capture: true }}
        >
            ${pills}
        </div>`;
  }
  /** The click that ends a drag isn't a pill's. */
  lineClick(event) {
    if (this.lineDragged) {
      event.stopPropagation();
      event.preventDefault();
      this.lineDragged = false;
    }
  }
  powerButton(light, room) {
    const entity = this.hass?.states[light.entity];
    const on = isOn(entity);
    const label = this.text(on ? "common.light_off" : "common.light_on", { name: room.names.get(light.entity) });
    return b2`<button
            class="icon-button power ${on ? "on" : ""}"
            title=${label}
            aria-label=${label}
            aria-pressed=${on ? "true" : "false"}
            ?disabled=${isUnavailable(entity)}
            @click=${() => this.call("homeassistant", "toggle", light.entity)}
        >
            <ha-icon icon="mdi:power"></ha-icon>
        </button>`;
  }
  /** Opens the light's own dialog, for its colour, temperature and effects. */
  cogButton(light, room) {
    const label = this.text("common.settings", { name: room.names.get(light.entity) });
    return b2`<button class="icon-button cog" title=${label} aria-label=${label} @click=${() => this.moreInfo(light.entity)}>
            <ha-icon icon="mdi:cog"></ha-icon>
        </button>`;
  }
  colorOf(entity) {
    return lightColor(entity) ?? "var(--state-light-active-color, #ff9800)";
  }
  /** A light's brightness, with its name inside at the start, unless it is the card's only light, and its value at the end. */
  bar(light, name, room) {
    const entity = this.hass?.states[light.entity];
    const unavailable = isUnavailable(entity);
    const actual = brightnessPct(entity) ?? (isOn(entity) ? 100 : 0);
    const dragged = this.drag?.moving && this.drag.entity === light.entity ? this.drag : void 0;
    const shown = unavailable ? 0 : dragged?.pct ?? this.pending.get(light.entity)?.pct ?? actual;
    const value = !unavailable && shown > 0 ? this.percent(shown) : "";
    const label = room.names.get(light.entity);
    return b2`<div
            class="bar ${unavailable ? "unavailable" : ""} ${dragged ? "dragging" : ""}"
            style="--light-color: ${this.colorOf(entity)}"
            role="slider"
            data-key=${light.entity}
            tabindex=${unavailable ? "-1" : "0"}
            aria-label=${this.text("common.brightness", { name: label })}
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow=${shown}
            aria-valuetext=${unavailable ? this.text("common.unavailable") : value || this.text("common.off")}
            aria-disabled=${unavailable ? "true" : "false"}
            @pointerdown=${(event) => this.dragStart(event, light.entity)}
            @pointermove=${this.dragMove}
            @pointerup=${this.dragEnd}
            @pointercancel=${this.dragCancel}
            @keydown=${(event) => this.key(event, light.entity, shown)}
        >
            <div class="fill" style="width: ${shown}%"></div>
            <span class="bar-name" title=${name || A}>${name}</span>
            ${unavailable ? this.mark(light.entity) : value ? b2`<span class="value">${value}</span>` : A}
        </div>`;
  }
  /** "Unavailable" in a bar, with its icon in the warning colour, or the icon alone where the words don't fit. */
  mark(entity) {
    const words = this.text("common.unavailable");
    return b2`<span class="mark ${this.shortMarks.has(entity) ? "short" : ""}" title=${words}
            ><ha-icon icon="mdi:alert-circle-outline"></ha-icon><span class="mark-text">${words}</span></span
        >`;
  }
  /** The icon set for the light, or its entity's own, or the warning's while it is unavailable. */
  lightIcon(light, entity) {
    return isUnavailable(entity) ? b2`<ha-icon class="alert" icon="mdi:alert-circle-outline"></ha-icon>` : b2`<ha-state-icon .hass=${this.hass} .stateObj=${entity} .icon=${light.icon}></ha-state-icon>`;
  }
  /** A light's name, and that it is unavailable when it is, for its tooltip. */
  lightTitle(entity, name) {
    return isUnavailable(entity) ? this.text("common.unavailable_named", { name }) : name;
  }
  /**
   * An on/off light's tile, which toggles it. With scenes of its own, at its end behind a divider, it is a div with the
   * toggle a button that covers it, as a button can't hold the scenes' buttons.
   */
  toggleTile(light, room) {
    const entity = this.hass?.states[light.entity];
    const on = isOn(entity);
    const name = room.names.get(light.entity);
    const scenes = room.placed.get(light.entity);
    const classes = `tile light ${on ? "on" : ""} ${this.across.has(light.entity) ? "across" : ""} ${isUnavailable(entity) ? "unavailable" : ""}`;
    const title = this.lightTitle(entity, name);
    const style = on ? `--light-color: ${this.colorOf(entity)}` : "";
    const toggle = () => this.call("homeassistant", "toggle", light.entity);
    if (!scenes.length) {
      return b2`<button
                class=${classes}
                style=${style}
                data-key=${light.entity}
                title=${title}
                aria-pressed=${on ? "true" : "false"}
                ?disabled=${isUnavailable(entity)}
                @click=${toggle}
            >
                ${this.lightIcon(light, entity)}<span class="tile-name">${name}</span>
            </button>`;
    }
    return b2`<div class="${classes} has-scenes" style=${style} data-key=${light.entity}>
            <button
                class="cover"
                title=${title}
                aria-label=${title}
                aria-pressed=${on ? "true" : "false"}
                ?disabled=${isUnavailable(entity)}
                @click=${toggle}
            ></button>
            ${this.lightIcon(light, entity)}<span class="tile-name">${name}</span>
            <div class="tile-scenes">${scenes.map((scene) => this.sceneButton(scene))}</div>
        </div>`;
  }
  sceneName(scene) {
    return scene.name || (this.hass ? entityName(this.hass, scene.entity) : scene.entity);
  }
  sceneIcon(scene) {
    const entity = this.hass?.states[scene.entity];
    return scene.icon ? b2`<ha-icon .icon=${scene.icon}></ha-icon>` : b2`<ha-state-icon .hass=${this.hass} .stateObj=${entity}></ha-state-icon>`;
  }
  /** A scene as an icon, on a light's row or in its tile. */
  sceneButton(scene) {
    const name = this.sceneName(scene);
    return b2`<button
            class="icon-button scene ${this.flashed === scene.entity ? "flash" : ""}"
            title=${name}
            aria-label=${name}
            ?disabled=${isUnavailable(this.hass?.states[scene.entity])}
            @click=${() => this.activate(scene.entity)}
        >
            ${this.sceneIcon(scene)}
        </button>`;
  }
  sceneTile(scene) {
    const name = this.sceneName(scene);
    return b2`<button
            class="tile scene ${this.across.has(scene.entity) ? "across" : ""} ${this.flashed === scene.entity ? "flash" : ""}"
            data-key=${scene.entity}
            title=${name}
            ?disabled=${isUnavailable(this.hass?.states[scene.entity])}
            @click=${() => this.activate(scene.entity)}
        >
            ${this.sceneIcon(scene)}<span class="tile-name">${name}</span>
        </button>`;
  }
  togglePill(light, room) {
    const entity = this.hass?.states[light.entity];
    const on = isOn(entity);
    const name = room.names.get(light.entity);
    return b2`<button
            class="pill light ${on ? "on" : ""} ${isUnavailable(entity) ? "unavailable" : ""}"
            style=${on ? `--light-color: ${this.colorOf(entity)}` : ""}
            title=${this.lightTitle(entity, name)}
            aria-pressed=${on ? "true" : "false"}
            ?disabled=${isUnavailable(entity)}
            @click=${() => this.call("homeassistant", "toggle", light.entity)}
        >
            ${this.lightIcon(light, entity)}<span>${name}</span>
        </button>`;
  }
  scenePill(scene) {
    const name = this.sceneName(scene);
    return b2`<button
            class="pill scene ${this.flashed === scene.entity ? "flash" : ""}"
            title=${name}
            ?disabled=${isUnavailable(this.hass?.states[scene.entity])}
            @click=${() => this.activate(scene.entity)}
        >
            ${this.sceneIcon(scene)}<span>${name}</span>
        </button>`;
  }
  dragStart(event, entity) {
    if (event.button > 0 || isUnavailable(this.hass?.states[entity])) {
      return;
    }
    const bar = event.currentTarget;
    bar.setPointerCapture?.(event.pointerId);
    this.drag = { entity, pct: pctAt(event, bar), x: event.clientX, moving: event.pointerType !== "touch" };
  }
  key(event, entity, current) {
    const steps = {
      ArrowRight: KEY_STEP,
      ArrowUp: KEY_STEP,
      ArrowLeft: -KEY_STEP,
      ArrowDown: -KEY_STEP,
      PageUp: PAGE_STEP,
      PageDown: -PAGE_STEP
    };
    const target = event.key === "Home" ? 0 : event.key === "End" ? 100 : event.key in steps ? current + steps[event.key] : void 0;
    if (target === void 0 || isUnavailable(this.hass?.states[entity])) {
      return;
    }
    event.preventDefault();
    const pct = Math.min(100, Math.max(0, target));
    this.pending = new Map(this.pending).set(entity, { pct, state: this.hass?.states[entity] });
    clearTimeout(this.keyTimers.get(entity)?.timer);
    const timer = setTimeout(() => this.sendKeys(entity, pct), KEY_DELAY_MS);
    this.keyTimers.set(entity, { timer, pct });
  }
  /** A light that went unavailable while its keys waited can't be set, so its value is dropped instead. */
  sendKeys(entity, pct) {
    this.keyTimers.delete(entity);
    if (isUnavailable(this.hass?.states[entity])) {
      this.dropPending(entity);
    } else {
      this.setBrightness(entity, pct);
    }
  }
  /** 0 turns the light off. A value sent replaces any key presses still waiting on the light, as a drag's does. */
  setBrightness(entity, pct) {
    clearTimeout(this.keyTimers.get(entity)?.timer);
    this.keyTimers.delete(entity);
    const sent = { pct, state: this.hass?.states[entity] };
    this.pending = new Map(this.pending).set(entity, sent);
    const call = pct > 0 ? this.hass?.callService("light", "turn_on", { entity_id: entity, brightness_pct: pct }) : this.hass?.callService("light", "turn_off", { entity_id: entity });
    call?.catch(() => {
      if (this.pending.get(entity) === sent) {
        this.dropPending(entity);
      }
    });
  }
  dropPending(entity) {
    const pending = new Map(this.pending);
    pending.delete(entity);
    this.pending = pending;
  }
  /**
   * With any light on, turns off what `turn_off` says: every light of the card, or the ones chosen. With every light
   * off, turns on what `turn_on` says: all of them, the ones chosen, or a scene or script. A choice that names none of
   * the card's lights counts as all of them.
   */
  toggleRoom(ids, on) {
    const config = this.config;
    const chosen = (list) => {
      const found = (list ?? []).filter((id) => ids.includes(id));
      return found.length ? found : ids;
    };
    if (on) {
      this.call("homeassistant", "turn_off", config.turn_off === "lights" ? chosen(config.turn_off_lights) : ids);
    } else if (config.turn_on === "scene" && config.turn_on_scene) {
      this.activate(config.turn_on_scene);
    } else {
      this.call("homeassistant", "turn_on", config.turn_on === "lights" ? chosen(config.turn_on_lights) : ids);
    }
  }
  /** A scene has no state to show it ran, so its button flashes instead. */
  activate(entityId) {
    this.call(domainOf(entityId), "turn_on", entityId);
    this.flashed = entityId;
    setTimeout(() => {
      if (this.flashed === entityId) {
        this.flashed = void 0;
      }
    }, 600);
  }
  call(domain, service, entityId) {
    void this.hass?.callService(domain, service, { entity_id: entityId });
  }
  moreInfo(entityId) {
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
  }
  percent(pct) {
    const language = this.language();
    const format = percents.get(language) ?? new Intl.NumberFormat(language, { style: "percent" });
    percents.set(language, format);
    return format.format(pct / 100);
  }
  /** A text in the viewer's language, with `{name}` in it replaced, so a translation can put the value where it reads right. */
  text(key, values = {}) {
    return translate(this.language(), key).replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
  static get styles() {
    return [
      lookHeader,
      lookMessage,
      i`
                /*
                 * A column of the card's rows' height: the header at the top, and under it the groups of parts (the rows of
                 * lights, the on/off lights' tiles and the scenes' tiles), each keeping its own 8 px gaps. What the rows
                 * leave over goes evenly above, between and below the groups, which stay at least 12 px apart.
                 */
                ha-card {
                    box-sizing: border-box;
                    /* ha-card's own transition covers every property, so the card would change size slowly. */
                    transition: none;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    padding: 16px;
                    --light-off: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
                    --warning: var(--warning-color, #ffa600);
                    --warning-tint: color-mix(in srgb, var(--warning) 15%, transparent);
                }

                ha-card.narrow,
                ha-card.compact {
                    padding: 12px;
                }

                button {
                    padding: 0;
                    border: none;
                    background: none;
                    color: inherit;
                    font: inherit;
                    text-align: start;
                    cursor: pointer;
                }

                button:disabled {
                    opacity: 0.5;
                    cursor: default;
                }

                button:focus-visible,
                .bar:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                }

                .body {
                    flex: 1 1 auto;
                    min-height: 0;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-evenly;
                    gap: 12px;
                }

                .look-header ~ .body {
                    margin-top: 12px;
                }

                /*
                 * No line box of their own, which would drop their glyphs toward its baseline, below the middle. An icon
                 * that Home Assistant is still looking up is empty, so its width is set for the measures to count it.
                 */
                ha-icon,
                ha-state-icon {
                    display: flex;
                    flex: none;
                    width: var(--mdc-icon-size, 24px);
                    line-height: 0;
                    pointer-events: none;
                }

                /* The status, a pill that shows: neutral while every light is off, in the light's colour while one is on. */
                .status {
                    flex: none;
                    padding: 0 8px;
                    border-radius: 999px;
                    font-size: 12px;
                    line-height: 18px;
                    white-space: nowrap;
                    font-variant-numeric: tabular-nums;
                    color: var(--secondary-text-color);
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }

                .status.on {
                    color: var(--primary-text-color);
                    background: color-mix(in srgb, var(--look-state) 15%, transparent);
                }

                .icon-button {
                    flex: none;
                    display: grid;
                    place-items: center;
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    color: var(--secondary-text-color);
                    --mdc-icon-size: 20px;
                }

                .adaptive.on {
                    color: var(--primary-color);
                }

                /* The line layout: one 56 px row, 12 px at its sides, its buttons 28 px as the full layout's rows. */
                ha-card.line-layout {
                    flex-direction: row;
                    align-items: center;
                    gap: 8px;
                    padding: 0 12px;
                }

                .line-layout .icon-button {
                    width: 28px;
                    height: 28px;
                    --mdc-icon-size: 18px;
                }

                .line-layout .power,
                .line-layout .cog {
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }

                .line-layout .power.on {
                    background: color-mix(in srgb, var(--power-on) 16%, transparent);
                }

                .line-layout.drop-1 .power,
                .line-layout.drop-2 .power,
                .line-layout.drop-2 .cog {
                    display: none;
                }

                /* Wide enough to drag and to read the start of a name. The scenes beside it give way first, as they can scroll. */
                .line-layout > .bar {
                    flex: 1 1 96px;
                }

                /* The title keeps its whole width up to 60 % of the card, and the scenes scroll in what is left. */
                .line-title {
                    flex: none;
                    max-width: 60%;
                    min-width: 0;
                    display: flex;
                    flex-direction: column;
                }

                .line-layout .look-title {
                    font-size: 16px;
                    line-height: 20px;
                }

                .line-status {
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .line-status.warning {
                    color: var(--warning);
                }

                .line-layout .line {
                    flex: 0 1000 auto;
                    min-width: 0;
                    gap: 0;
                    margin-inline: 0;
                    padding-inline: 0;
                    --fade-end: 16px;
                }

                .line-layout .line.scrolled {
                    --fade-start: 16px;
                }

                .line-layout .line.at-end {
                    --fade-end: 0px;
                }

                .line-end {
                    margin-inline-start: auto;
                }

                .missing-mark {
                    flex: none;
                    display: flex;
                    align-items: center;
                    color: var(--secondary-text-color);
                    --mdc-icon-size: 20px;
                }

                /* A row: the power button and the cog, always on their discs as the row's own buttons, the bar, the scenes. */
                .rows {
                    display: grid;
                    grid-template-columns: 28px 28px minmax(0, 1fr) auto;
                    gap: 8px;
                    align-items: center;
                }

                .rows.bare {
                    grid-template-columns: 28px 28px minmax(0, 1fr);
                }

                .row {
                    display: contents;
                }

                .rows .icon-button {
                    width: 28px;
                    height: 28px;
                    --mdc-icon-size: 18px;
                }

                .rows .power,
                .rows .cog {
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }

                /* The power button is Home Assistant's own on colour for a light, whatever colour the light shines in. */
                .power {
                    --power-on: var(--state-light-active-color, #ff9800);
                }

                .power.on {
                    color: var(--power-on);
                }

                .rows .power.on {
                    background: color-mix(in srgb, var(--power-on) 16%, transparent);
                }

                .row-scenes {
                    display: flex;
                    justify-content: flex-end;
                }

                .bar {
                    position: relative;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    min-width: 0;
                    height: 28px;
                    padding: 0 10px;
                    box-sizing: border-box;
                    border-radius: 8px;
                    overflow: hidden;
                    background: var(--light-off);
                    cursor: pointer;
                    touch-action: pan-y;
                    user-select: none;
                }

                /* An unavailable light is on the warning colour's tint, as a status is, with its icon in that colour. */
                .bar.unavailable,
                .tile.light.unavailable,
                .pill.light.unavailable,
                .compact-bar:has(.bar.unavailable),
                .status.warning {
                    background: var(--warning-tint);
                }

                .compact .bar.unavailable {
                    background: none;
                }

                .bar.unavailable {
                    cursor: default;
                }

                .status.warning {
                    color: var(--primary-text-color);
                }

                /* Laid out whole even when only the icon shows, so measureMarks() can read the words' width. */
                .mark {
                    position: relative;
                    flex: none;
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    font-size: 12px;
                    white-space: nowrap;
                    --mdc-icon-size: 16px;
                }

                .mark.short .mark-text {
                    position: absolute;
                    inset-inline-end: 0;
                    visibility: hidden;
                }

                .mark ha-icon,
                .tile ha-icon.alert,
                .pill ha-icon.alert {
                    color: var(--warning);
                }

                /* The tint and the icon say it, and dimmed, the warning would be dimmed too. */
                .tile.light:disabled,
                .pill.light:disabled {
                    opacity: 1;
                }

                .fill {
                    position: absolute;
                    inset: 0 auto 0 0;
                    background: var(--light-color);
                    opacity: 0.55;
                    pointer-events: none;
                    transition: width 0.6s ease-out;
                }

                .bar.dragging .fill {
                    transition: none;
                }

                .bar-name,
                .value {
                    position: relative;
                    white-space: nowrap;
                    pointer-events: none;
                }

                .bar-name {
                    flex: 1 1 auto;
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    font-size: 14px;
                }

                .value {
                    flex: none;
                    font-size: 12px;
                    font-variant-numeric: tabular-nums;
                }

                /*
                 * Tiles in two columns, each as wide as the tiles on it need, as measured, and at least a quarter of the
                 * content less half the gap, so a line of two is never narrower than half the card. A tile whose content
                 * doesn't fit beside another takes both. The tiles start at the left and leave the rest of a wide card empty.
                 */
                .tiles {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, min(max(var(--column), calc(25% - 4px)), calc(50% - 4px))));
                    justify-content: start;
                    gap: 8px;
                }

                .tile {
                    position: relative;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    box-sizing: border-box;
                    min-width: 0;
                    height: 28px;
                    padding: 0 10px 0 8px;
                    border-radius: 8px;
                    font-size: 13px;
                    --mdc-icon-size: 18px;
                }

                .tile.across {
                    grid-column: 1 / -1;
                }

                .tile-name {
                    flex: 1 1 auto;
                    min-width: 0;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    pointer-events: none;
                }

                .tile ha-state-icon,
                .tile ha-icon,
                .pill ha-state-icon,
                .pill ha-icon {
                    flex: none;
                    color: var(--secondary-text-color);
                }

                /* A light is filled, as a thing with a state, and a scene is outlined, as an action, so the two never look alike. */
                .tile.light,
                .pill.light {
                    background: var(--light-off);
                }

                .tile.light.on,
                .pill.light.on {
                    background: color-mix(in srgb, var(--light-color) 22%, transparent);
                }

                .tile.light.on ha-state-icon,
                .pill.light.on ha-state-icon {
                    color: var(--light-color);
                }

                /* Its outline drawn inside it, as a border would add to its height. */
                .tile.scene,
                .pill.scene {
                    box-shadow: inset 0 0 0 1px var(--divider-color, rgba(127, 127, 127, 0.3));
                }

                .tile.has-scenes {
                    padding-inline-end: 2px;
                }

                .cover {
                    position: absolute;
                    inset: 0;
                    border-radius: inherit;
                }

                .cover:focus-visible {
                    outline-offset: -2px;
                }

                /* After the cover and above it, so the scenes take their own clicks. */
                .tile-scenes {
                    position: relative;
                    flex: none;
                    display: flex;
                    padding-inline-start: 4px;
                    border-inline-start: 1px solid color-mix(in srgb, var(--secondary-text-color) 30%, transparent);
                }

                .tile-scenes .icon-button {
                    width: 24px;
                    height: 24px;
                    --mdc-icon-size: 16px;
                }

                .tile.on .tile-scenes .icon-button {
                    color: var(--primary-text-color);
                }

                .rows .scene {
                    width: 28px;
                    height: 28px;
                    --mdc-icon-size: 18px;
                }

                /* Measuring: a tile at its content's own width. */
                .tile.measuring {
                    width: max-content;
                }

                .tile.measuring .tile-name {
                    flex: none;
                    overflow: visible;
                }

                /* What is missing takes a line of the card's own height, as the rows are counted in those. */
                .missing {
                    height: 28px;
                }

                .compact .missing {
                    height: 24px;
                }

                /* The words may be cut in a narrow compact card, but never take a second line. */
                .missing .look-message-text {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                }

                .missing .look-message-words {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                /* The compact layout: 16 px title, 24 px lines 8 px apart, the first 6 px under the header. */
                .compact .look-title {
                    font-size: 16px;
                    line-height: 20px;
                }

                /* The bars are one group, and the rows' leftover room goes around the groups, as in the full layout. */
                .compact .body {
                    gap: 8px;
                }

                .compact .look-header + .body {
                    margin-top: 6px;
                }

                .bars {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }

                /* The bar holds its light's power button and cog at its end, behind a divider. Only the bar is the slider. */
                .compact-bar {
                    display: flex;
                    align-items: center;
                    min-width: 0;
                    height: 24px;
                    border-radius: 6px;
                    overflow: hidden;
                    background: var(--light-off);
                }

                .compact .bar {
                    flex: 1 1 auto;
                    height: 24px;
                    padding: 0 8px;
                    border-radius: 0;
                    background: none;
                }

                .compact .bar-name {
                    font-size: 13px;
                }

                .bar-ends {
                    flex: none;
                    display: flex;
                    align-items: center;
                    height: 16px;
                    padding: 0 2px 0 3px;
                    border-inline-start: 1px solid color-mix(in srgb, var(--secondary-text-color) 30%, transparent);
                }

                .bar-ends .icon-button {
                    width: 20px;
                    height: 20px;
                    --mdc-icon-size: 14px;
                }

                /* A line of pills that scrolls sideways into the card's padding, fading out at an end with more to show. */
                .line {
                    --fade-start: 0px;
                    --fade-end: 24px;
                    display: flex;
                    gap: 6px;
                    overflow-x: auto;
                    scrollbar-width: none;
                    margin-inline: -12px;
                    padding-inline: 12px;
                    mask-image: linear-gradient(
                        to right,
                        transparent 0,
                        #000 var(--fade-start),
                        #000 calc(100% - var(--fade-end)),
                        transparent 100%
                    );
                    user-select: none;
                }

                .line.scrolled {
                    --fade-start: 24px;
                }

                .line.at-end {
                    --fade-end: 0px;
                }

                .line.dragging {
                    cursor: grabbing;
                }

                .line::-webkit-scrollbar {
                    display: none;
                }

                .pill {
                    flex: none;
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    height: 24px;
                    padding: 0 10px 0 8px;
                    border-radius: 999px;
                    font-size: 12px;
                    white-space: nowrap;
                    --mdc-icon-size: 15px;
                }

                /* Adaptive Lighting, a pill that chooses on a line of its own. 24 px high, its border drawn inside it. */
                .adaptive-pill {
                    align-self: flex-start;
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    box-sizing: border-box;
                    max-width: 100%;
                    height: 24px;
                    padding: 0 10px 0 8px;
                    border-radius: 999px;
                    font-size: 12px;
                    white-space: nowrap;
                    color: var(--primary-text-color);
                    box-shadow: inset 0 0 0 1px var(--divider-color);
                    --mdc-icon-size: 15px;
                }

                .adaptive-pill span {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .adaptive-pill ha-icon {
                    color: var(--secondary-text-color);
                }

                .adaptive-pill.on {
                    color: var(--primary-color);
                    box-shadow: inset 0 0 0 1px var(--primary-color);
                    background: color-mix(in srgb, var(--primary-color) 12%, transparent);
                }

                .adaptive-pill.on ha-icon {
                    color: var(--primary-color);
                }

                .flash {
                    animation: flash 0.6s;
                }

                @keyframes flash {
                    50% {
                        background: color-mix(in srgb, var(--primary-text-color) 30%, transparent);
                    }
                }

                @media (hover: hover) {
                    button.room:hover {
                        box-shadow: inset 0 0 0 1px var(--secondary-text-color);
                    }

                    .icon-button:hover:not(:disabled) {
                        color: var(--primary-text-color);
                        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    }

                    .rows .power:hover:not(:disabled),
                    .rows .cog:hover {
                        background: color-mix(in srgb, var(--secondary-text-color) 24%, transparent);
                    }

                    .rows .power.on:hover:not(:disabled) {
                        background: color-mix(in srgb, var(--power-on) 26%, transparent);
                    }

                    .bar:not(.unavailable):hover {
                        background: color-mix(in srgb, var(--secondary-text-color) 20%, transparent);
                    }

                    .compact .bar:not(.unavailable):hover {
                        background: color-mix(in srgb, var(--secondary-text-color) 8%, transparent);
                    }

                    button.tile:hover:not(:disabled),
                    .tile.has-scenes:has(.cover:hover:not(:disabled)),
                    .pill:hover:not(:disabled) {
                        box-shadow: inset 0 0 0 1px var(--secondary-text-color);
                    }

                    .adaptive-pill:not(.on):hover:not(:disabled) {
                        box-shadow: inset 0 0 0 1px var(--secondary-text-color);
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .flash {
                        animation: none;
                    }

                    .fill {
                        transition: none;
                    }
                }
            `
    ];
  }
};
__decorateClass([
  n4({ attribute: false })
], RoomLightsCard.prototype, "hass", 2);
__decorateClass([
  r5()
], RoomLightsCard.prototype, "config", 2);
__decorateClass([
  r5()
], RoomLightsCard.prototype, "drag", 2);
__decorateClass([
  r5()
], RoomLightsCard.prototype, "pending", 2);
__decorateClass([
  r5()
], RoomLightsCard.prototype, "flashed", 2);
__decorateClass([
  r5()
], RoomLightsCard.prototype, "narrow", 2);
__decorateClass([
  r5()
], RoomLightsCard.prototype, "across", 2);
__decorateClass([
  r5()
], RoomLightsCard.prototype, "column", 2);
__decorateClass([
  r5()
], RoomLightsCard.prototype, "shortMarks", 2);
__decorateClass([
  r5()
], RoomLightsCard.prototype, "lineDrop", 2);
RoomLightsCard = __decorateClass([
  t3("room-lights-card")
], RoomLightsCard);
export {
  RoomLightsCard
};
