// 新しいユイシル（yuisil-web）への案内のリンクを組み立て、押されたら計測する。
// 対象は data-new-yuisil="<位置>" を付けた a 要素。位置は utm_content に入れる（notice / share_modal / footer）。
//
// UTM の決め方
// - α版の URL に utm_source が付いて来た人は、その utm_* をそのまま引き継ぐ（記事などの元の計測を壊さない）
// - それ以外は utm_source=yuisil-alpha&utm_medium=notice&utm_content=<位置>。
//   note の記事から来た人（参照元が note.com）は utm_campaign=note にして、α版を経由した note の流入と分かるようにする
(function () {
  var BASE = 'https://yuisil-web.vercel.app';
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

  function referrerHost() {
    try {
      return document.referrer ? new URL(document.referrer).hostname : '';
    } catch (e) {
      return '';
    }
  }

  function buildHref(path, position) {
    var url = new URL(path, BASE);
    var incoming = new URLSearchParams(window.location.search);
    if (incoming.get('utm_source')) {
      UTM_KEYS.forEach(function (key) {
        var value = incoming.get(key);
        if (value) url.searchParams.set(key, value);
      });
      return url.toString();
    }
    url.searchParams.set('utm_source', 'yuisil-alpha');
    url.searchParams.set('utm_medium', 'notice');
    var host = referrerHost();
    if (host === 'note.com' || host.slice(-9) === '.note.com') {
      url.searchParams.set('utm_campaign', 'note');
    }
    url.searchParams.set('utm_content', position);
    return url.toString();
  }

  function setup() {
    var links = document.querySelectorAll('a[data-new-yuisil]');
    Array.prototype.forEach.call(links, function (link) {
      var position = link.getAttribute('data-new-yuisil');
      link.href = buildHref(link.getAttribute('data-path') || '/', position);
      link.addEventListener('click', function () {
        if (typeof trackUIClick === 'function') trackUIClick('new_yuisil', position, 'link');
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setup);
  } else {
    setup();
  }
})();
