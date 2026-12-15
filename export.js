const exportMediaTypes = {
  "./assets/e5d975a6670c4ec6.mp3": "audio/mpeg",
  "./assets/53e627c7d702d734.mp3": "audio/mpeg",
  "./assets/47b0fa14ea197dce.mp3": "audio/mpeg",
  "./assets/cc50dbe3c3899608.mp3": "audio/mpeg",
  "./assets/431f41b8159bb0da.m4a": "audio/mp4",
  "./assets/cb4e324193372740.mp3": "audio/mpeg",
  "./assets/43190f577cb54d0a.mp3": "audio/mpeg",
  "./assets/544aa67b9b0085db.m4a": "audio/mp4",
  "./assets/a5413b194ed0d3cb.mp3": "audio/mpeg",
  "./assets/288b0db6433e9613.mp3": "audio/mpeg",
  "./assets/1db4a2df2d2685ca.mp3": "audio/mpeg",
  "./assets/caaf2fe8b7547fd0.mp3": "audio/mpeg",
  "./assets/392ab14a996d4b5b.mp3": "audio/mpeg",
  "./assets/81acca132c9b3cf2.mp3": "audio/mpeg",
  "./assets/e8ab1e4b80f70e3f.mp3": "audio/mpeg",
  "./assets/8c2529ede0f42ba6.mp3": "audio/mpeg",
  "./assets/d4d98d125dddef24.mp3": "audio/mpeg",
  "./assets/0ed09f2944277f09.mp3": "audio/mpeg",
  "./assets/4f57a156303e24e2.mp3": "audio/mpeg",
  "./assets/2d01a2c705cd867b.mp3": "audio/mpeg",
  "./assets/503442983aa35c5b.woff": "font/woff",
  "./assets/c9f67fe85d32ddc9.woff": "font/woff",
  "./assets/7365d7ced3ad3789.woff": "font/woff",
  "./assets/4114641c4b945810.webp": "image/webp",
  "./assets/df20c95c38a2f568.mp3": "audio/mpeg"
};

async function inlineExportAssets(root) {
  const resources = root.querySelectorAll('[data-export]');
  if (!resources.length) return;

  const downloads = new Map();
  async function download(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`HTTP ${response.status}: ${path}`);
    return response;
  }
  function asDataURL(path) {
    if (!downloads.has(path)) {
      downloads.set(path, (async () => {
        const response = await download(path);
        const blob = new Blob([await response.arrayBuffer()], {type: exportMediaTypes[path]});
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(blob);
        });
      })());
    }
    return downloads.get(path);
  }

  root.querySelector('[data-preset-loader]').remove();
  const presetNode = root.querySelector('#presetData');
  const preset = JSON.parse(presetNode.textContent);
  const music = preset.music || {};
  for (const slots of [music, ...Object.values(music.rounds || {})]) {
    for (const kind of ['dance', 'run', 'final']) {
      const track = slots[kind];
      if (track && Object.hasOwn(exportMediaTypes, track.data)) {
        track.data = await asDataURL(track.data);
      }
    }
  }
  presetNode.textContent = JSON.stringify(preset).replace(/</g, '\\u003c');
  const reel = root.querySelector('#reelFx');
  reel.setAttribute('src', await asDataURL(reel.getAttribute('src')));

  for (const node of resources) {
    const isStyle = node.tagName === 'LINK';
    const path = node.getAttribute(isStyle ? 'href' : 'src');
    let content = await (await download(path)).text();
    if (isStyle) {
      for (const asset of Object.keys(exportMediaTypes)) {
        if (content.includes(asset)) content = content.replaceAll(asset, await asDataURL(asset));
      }
    }
    const inline = document.createElement(isStyle ? 'style' : 'script');
    inline.textContent = content;
    node.replaceWith(inline);
  }
}
