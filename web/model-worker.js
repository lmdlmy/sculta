import { loadSculta } from 'sculta-3d/edge';
import wasmUrl from 'sculta-3d/sculta.wasm?url';

let engine;
let currentSession;

self.addEventListener('message', async ({ data }) => {
  try {
    if (data.action === 'export') {
      const bytes = currentSession.exportSceneBytes(data.format);
      self.postMessage({ bytes, format: data.format }, [bytes.buffer]);
      return;
    }

    engine ??= await loadSculta(fetch(wasmUrl));
    const session = engine.createSession();
    try {
      const result = session.eval(data.code, { strict: true });
      const glb = session.exportSceneBytes('glb');
      currentSession?.free();
      currentSession = session;
      self.postMessage({ glb, code: data.code, report: result.text }, [glb.buffer]);
    } catch (error) {
      session.free();
      throw error;
    }
  } catch (error) {
    if (error instanceof WebAssembly.RuntimeError) {
      engine = undefined;
      currentSession = undefined;
      self.postMessage({ error: '建模引擎已重置，请重新生成模型。', reset: true });
      return;
    }
    self.postMessage({ error: error.message });
  }
});
