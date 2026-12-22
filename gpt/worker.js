/* TinyGPT on its own thread, so the page never waits for it */
importScripts('gpt.js');
let now = 0; const ready = loadGPT('');
ready.then(() => postMessage({ ready: 1 }), () => postMessage({ fail: 1 }));
onmessage = async e => {
  const id = now = e.data.id; if (!id) return;
  const g = await ready, text = cleanGPT(g, e.data.text); if (id !== now) return;
  postMessage({ id, you: text }); await writeGPT(g, text, (c, o) => postMessage({ id, c, o }), () => id === now); if (id === now) postMessage({ id, end: 1 });
};
