import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import '@fortawesome/fontawesome-free/css/all.min.css';
import './css/main.css';
import Swal from 'sweetalert2';

const jsInput = document.getElementById('jsInput');
const pyOutput = document.getElementById('pyOutput');
const btnTranspilar = document.getElementById('btnTranspilar');
const btnLimpiar = document.getElementById('btnLimpiar');
const btnCopiar = document.getElementById('btnCopiar');

const alerta = (icon, title, text) => {
  Swal.fire({ icon, title, text, confirmButtonText: 'Aceptar' });
};

const reglas = [
{ regex: /\/\/(.*)/g, reemplazo: '#$1' },
  { regex: /\bfunction\s+(\w+)\s*\((.*?)\)\s*\{/g, reemplazo: 'def $1($2):' },
  { regex: /\b(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?\(([^)]*)\)\s*=>\s*\{/g, reemplazo: 'def $1($2):' },
  { regex: /\b(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?(\w+)\s*=>\s*\{/g, reemplazo: 'def $1($2):' },
  { regex: /\b(?:const|let|var)\s+(\w+)\s*=\s*\(([^)]*)\)\s*=>\s*(.+?);?$/gm, reemplazo: 'def $1($2):\n    return $3' },
  { regex: /\b(?:const|let|var)\s+(\w+)\s*=\s*(\w+)\s*=>\s*(.+?);?$/gm, reemplazo: 'def $1($2):\n    return $3' },
  { regex: /\b(const|let|var)\s+/g, reemplazo: '' },
  { regex: /console\.log\((.*)\);?/g, reemplazo: 'print($1)' },
  { regex: /\b(true)\b/g, reemplazo: 'True' },
  { regex: /\b(false)\b/g, reemplazo: 'False' },
  { regex: /\b(null|undefined)\b/g, reemplazo: 'None' },
  { regex: /===|==/g, reemplazo: '==' },
  { regex: /!==|!=/g, reemplazo: '!=' },
  { regex: /&&/g, reemplazo: ' and ' },
  { regex: /\|\|/g, reemplazo: ' or ' },
  { regex: /\}\s*else\s*\{/g, reemplazo: 'else:' },
  { regex: /\bif\s*\((.*?)\)\s*\{/g, reemplazo: 'if $1:' },
  { regex: /\belse\s*\{/g, reemplazo: 'else:' },
  { regex: /\bwhile\s*\((.*?)\)\s*\{/g, reemplazo: 'while $1:' },
  { regex: /\bfor\s*\(\s*(\w+)\s+of\s+(\w+)\s*\)\s*\{/g, reemplazo: 'for $1 in $2:' },
  { regex: /\btry\s*\{/g, reemplazo: 'try:' },
  { regex: /\}\s*catch\s*\((\w+)\)\s*\{/g, reemplazo: 'except Exception as $1:' },
  { regex: /`([^`]*)\$\{([^}]+)\}([^`]*)`/g, reemplazo: 'f"$1{$2}$3"' }, // template strings -> f-string
  { regex: /\breturn\s+(.*?);?$/gm, reemplazo: 'return $1' },
  { regex: /;/g, reemplazo: '' },
  { regex: /\}/g, reemplazo: '' }
];

const transpilarJSPython = (codigo) => {
  let resultado = codigo.replace(/\r\n/g, '\n');

  // Arreglos y objetos básicos
  resultado = resultado.replace(/\{\s*([\w"']+\s*:\s*[^,}]+(?:\s*,\s*[\w"']+\s*:\s*[^,}]+)*)\s*\}/g, (_, cuerpo) => {
    const dict = cuerpo.replace(/(\w+)\s*:/g, '"$1":');
    return `{${dict}}`;
  });

  reglas.forEach(({ regex, reemplazo }) => {
    resultado = resultado.replace(regex, reemplazo);
  });

  let nivel = 0;
  return resultado
    .split('\n')
    .map((linea) => {
      const limpia = linea.trim();
      if (!limpia) return '';
      if (/^(else:|except\b)/.test(limpia) && nivel > 0) nivel--;
      const salida = `${'    '.repeat(nivel)}${limpia}`;
      if (limpia.endsWith(':')) nivel++;
      return salida;
    })
    .filter((l, idx, arr) => !(l === '' && arr[idx - 1] === ''))
    .join('\n')
    .trim();
};

btnTranspilar.addEventListener('click', () => {
  const codigo = jsInput.value;
  if (!codigo.trim()) {
    alerta('warning', '¡Atención!', 'Ingresa código JavaScript antes de transpilar.');
    return;
  }
  pyOutput.value = transpilarJSPython(codigo);
  alerta('success', '¡Listo!', 'Código transpilado a Python.');
});

btnLimpiar.addEventListener('click', () => {
  jsInput.value = '';
  pyOutput.value = '';
  jsInput.focus();
});

btnCopiar.addEventListener('click', () => {
  if (!pyOutput.value.trim()) {
    alerta('info', 'Sin código', 'No hay código resultante para copiar.');
    return;
  }
  navigator.clipboard.writeText(pyOutput.value);
  alerta('success', 'Copiado', 'Código Python copiado al portapapeles.');
}); 