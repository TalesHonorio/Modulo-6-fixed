
// app.js - inicialização global e helpers
// This file should be included before other script files.

document.addEventListener("DOMContentLoaded", () => {
  // default footer
  const authors = ["André", "Mirra Bernardo", "Tales Honório"];
  const footer = document.createElement("footer");
  footer.className = "footer";
  footer.innerHTML = `<div style="text-align:center;padding:1rem 0;border-top:1px solid #ddd;">Equipe: ${authors.join(" · ")}</div>`;
  document.body.appendChild(footer);

  // make all internal links work relative to project root
  document.querySelectorAll('a[href]').forEach(a => {
    const href = a.getAttribute('href');
    if (!href) return;
    // no-op for external links
    if (href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('#')) return;
    // ensure .html extension if path points to known pages without extension
    const known = ['index','usuarios','conta','listas','nova-lista','cria-user','lista'];
    try {
      const name = href.split('/').pop().split('.')[0];
      if (known.includes(name) && !href.includes('.html')) {
        a.setAttribute('href', href + '.html');
      }
    } catch(e){}
  });

  // simple mobile meta fix: add viewport if missing (most pages already have it)
});
