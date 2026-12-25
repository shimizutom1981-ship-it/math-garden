// Installed only in the opt-in game build. The iframe receives item IDs in
// the fragment, never a saved game, a name or a browser storage handle.
window.addEventListener('message', (event) => {
  if (event.data !== 'wardrobe-ready') return;
  for (const frame of document.querySelectorAll('iframe[data-fitting]')) {
    if (frame.contentWindow !== event.source) continue;
    const art = frame.previousElementSibling;
    art.style.visibility = 'hidden';
    frame.style.visibility = 'visible';
  }
});
window.FlowerFitting = {
  enabled: true,
  stage(outfit) {
    const ids = Object.values(FlowerCatalog.clean(outfit)).join(',');
    return (
      '<iframe data-fitting title="にわっちを まわしてみよう" sandbox="allow-scripts" ' +
      'style="visibility:hidden;position:absolute;inset:0;border:0;width:100%;height:100%" ' +
      'src="./wardrobe.html#stage=' +
      ids +
      '"></iframe>'
    );
  },
  open(outfit) {
    const modal = document.createElement('dialog');
    modal.style.cssText =
      'width:min(1140px,96vw);height:94dvh;max-width:96vw;max-height:94dvh;padding:0;border:0;border-radius:20px;background:#f7f6ef';
    modal.setAttribute('aria-label', 'にわっちの試着室');
    const close = document.createElement('button');
    close.textContent = 'とじる';
    close.style.cssText = 'margin:5px 10px;padding:5px 18px;min-height:38px';
    const frame = document.createElement('iframe');
    frame.title = 'にわっちの3D試着室';
    frame.setAttribute('sandbox', 'allow-scripts allow-downloads');
    frame.style.cssText = 'display:block;border:0;width:100%;height:calc(100% - 48px)';
    frame.src = './wardrobe.html#wear=' + Object.values(FlowerCatalog.clean(outfit)).join(',');
    modal.append(close, frame);
    close.onclick = () => modal.close();
    modal.onclose = () => modal.remove();
    document.body.append(modal);
    modal.showModal();
  },
};
