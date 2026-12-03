// Marca o que um script síncrono da página insere no DOM, para a cópia não gravar em dobro:
// a cópia já tem o script, que recria esse conteúdo quando roda. Só nós inseridos enquanto um
// <script> executa (document.currentScript) são marcados: lazy-load, fetch e callbacks ficam de fora.
// Instalado com Page.addScriptToEvaluateOnNewDocument, portanto antes de qualquer script da página.
export const DYNAMIC_MARK_ATTR = 'data-pluck-dyn';

export const DYNAMIC_MARK_HOOK = `(() => {
  if (window.__pluckDynHook) return;
  window.__pluckDynHook = true;
  var ATTR = 'data-pluck-dyn';
  var isSync = function () { return !!document.currentScript; };
  var mark = function (n) { if (n && n.nodeType === 1) { try { n.setAttribute(ATTR, ''); } catch (e) {} } };
  var snap = function (p) { return p && p.childNodes ? Array.prototype.slice.call(p.childNodes) : []; };
  var diff = function (p, before) {
    if (!p || !p.childNodes) return;
    var old = new Set(before);
    for (var i = 0; i < p.childNodes.length; i++) if (!old.has(p.childNodes[i])) mark(p.childNodes[i]);
  };
  var wrap = function (proto, name, parentOf) {
    var orig = proto[name];
    if (typeof orig !== 'function') return;
    proto[name] = function () {
      if (!isSync()) return orig.apply(this, arguments);
      var parent = parentOf ? parentOf(this) : this;
      var before = snap(parent);
      var r = orig.apply(this, arguments);
      diff(parent, before);
      return r;
    };
  };
  var self = function (el) { return el; };
  var sibling = function (el) { return el.parentNode; };
  wrap(Node.prototype, 'appendChild', self);
  wrap(Node.prototype, 'insertBefore', self);
  wrap(Node.prototype, 'replaceChild', self);
  wrap(Element.prototype, 'append', self);
  wrap(Element.prototype, 'prepend', self);
  wrap(Element.prototype, 'before', sibling);
  wrap(Element.prototype, 'after', sibling);
  var iah = Element.prototype.insertAdjacentHTML;
  Element.prototype.insertAdjacentHTML = function (pos, html) {
    if (!isSync()) return iah.call(this, pos, html);
    var parent = (pos === 'beforebegin' || pos === 'afterend') ? this.parentNode : this;
    var before = snap(parent);
    var r = iah.call(this, pos, html);
    diff(parent, before);
    return r;
  };
  var desc = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
  if (desc && desc.set) {
    Object.defineProperty(Element.prototype, 'innerHTML', {
      configurable: desc.configurable,
      enumerable: desc.enumerable,
      get: desc.get,
      set: function (v) {
        if (!isSync()) return desc.set.call(this, v);
        var before = snap(this);
        desc.set.call(this, v);
        diff(this, before);
      }
    });
  }
})();`;
