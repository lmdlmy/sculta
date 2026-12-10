import '@google/model-viewer';
import './style.css';

const examples = {
  flange: 'units("mm")\nplate = box(80, 40, 8) | cut(cyl(10, 20))\n  | mat("steel", color=(0.38, 0.65, 0.88), metallic=0.45, roughness=0.4)',
  assembly: 'units("mm")\nbase = box(40, 30, 5, z0=0) | mat("base", color=(0.36, 0.61, 0.84))\npin = cyl(2, 10, z0=5) | mat("pin", color=(0.94, 0.65, 0.31))',
};

const script = document.querySelector('#script');
const example = document.querySelector('#example');
const generate = document.querySelector('#generate');
const download = document.querySelector('#download');
const format = document.querySelector('#format');
const viewer = document.querySelector('#viewer');
const status = document.querySelector('#status');
const details = document.querySelector('#details');

const worker = new Worker(new URL('./model-worker.js', import.meta.url), { type: 'module' });
let modelUrl;
let builtScript;

function setBusy(busy) {
  generate.disabled = busy;
  example.disabled = busy;
  download.disabled = busy || builtScript !== script.value;
}

function showStatus(message, error = false) {
  status.textContent = message;
  status.classList.toggle('error', error);
}

function generateModel() {
  if (generate.disabled) return;
  setBusy(true);
  showStatus('正在生成模型…');
  details.hidden = true;
  worker.postMessage({ action: 'generate', code: script.value });
}

worker.addEventListener('message', ({ data }) => {
  if (data.error) {
    if (data.reset) builtScript = undefined;
    showStatus(data.error, true);
  } else if (data.glb) {
    if (modelUrl) URL.revokeObjectURL(modelUrl);
    modelUrl = URL.createObjectURL(new Blob([data.glb], { type: 'model/gltf-binary' }));
    viewer.src = modelUrl;
    builtScript = data.code;
    showStatus(builtScript === script.value ? '模型已生成' : '脚本已修改，请重新生成');
    details.textContent = data.report;
    details.hidden = !data.report;
  } else {
    const url = URL.createObjectURL(new Blob([data.bytes], { type: 'application/octet-stream' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sculta-model.' + data.format;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showStatus('导出文件已生成');
  }
  setBusy(false);
});

worker.addEventListener('error', () => {
  showStatus('建模引擎无法启动，请刷新页面后重试。', true);
  setBusy(true);
});

viewer.addEventListener('error', () => {
  showStatus('三维预览加载失败，仍可下载已生成的模型。', true);
});

script.addEventListener('input', () => {
  example.value = 'custom';
  if (!generate.disabled) {
    setBusy(false);
    showStatus(builtScript === script.value ? '模型已生成' : '脚本已修改，请重新生成');
  }
});

example.addEventListener('change', () => {
  script.value = examples[example.value];
  generateModel();
});

script.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
    event.preventDefault();
    generateModel();
  }
});

generate.addEventListener('click', generateModel);
download.addEventListener('click', () => {
  setBusy(true);
  showStatus('正在导出…');
  worker.postMessage({ action: 'export', format: format.value.toLowerCase() });
});

script.value = examples.flange;
generate.disabled = false;
generateModel();
