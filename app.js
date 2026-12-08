let rows = [];
let rowId = 0;

// ── 行追加 ──
function addRow() {
  const id = rowId++;
  rows.push({ id, date: '', from: '', to: '', count: '1', price: '', note: '', autoNote: true });
  renderEditor();
  renderPreview();
}

// ── 行削除 ──
function removeRow(id) {
  rows = rows.filter(r => r.id !== id);
  renderEditor();
  renderPreview();
}

// 往復チェックがONのときだけ、単価入力時に備考へ「◯◯円(往復)」の
// 半額を自動入力。編集パネル全体は再描画せず、備考inputだけをピンポイントで
// 書き換えて入力中にフォーカスが外れないようにする。
function updateRow(id, field, val) {
  const r = rows.find(r => r.id === id);
  if (!r) return;
  r[field] = val;

  if (field === 'price' && r.autoNote) {
    const price = parseFloat(val) || 0;
    r.note = price > 0 ? `${Math.round(price / 2).toLocaleString()}円(往復)` : '';
    const noteInput = document.querySelector(`input[data-note-id="${id}"]`);
    if (noteInput) noteInput.value = r.note;
  }

  renderPreview();
}

// 往復／片道の自動計算チェックボックスが切り替えられたとき
function toggleAutoNote(id, checked) {
  const r = rows.find(r => r.id === id);
  if (!r) return;
  r.autoNote = checked;

  if (checked) {
    const price = parseFloat(r.price) || 0;
    r.note = price > 0 ? `${Math.round(price / 2).toLocaleString()}円(往復)` : '';
  } else {
    r.note = '';
  }

  renderEditor();
  renderPreview();
}

function esc(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function inp(label, field, id, placeholder, type='text', isNoteField=false) {
  const r = rows.find(r => r.id === id);
  const val = r?.[field] || '';
  const readonly = isNoteField && r?.autoNote;
  const cls = readonly ? 'auto-filled' : '';
  const ro = readonly ? 'readonly' : '';
  const dataAttr = isNoteField ? `data-note-id="${id}"` : '';
  return `<div class="field-group">
    <label>${label}</label>
    <input type="${type}" value="${esc(val)}" placeholder="${placeholder}" class="${cls}" ${ro} ${dataAttr}
      oninput="updateRow(${id},'${field}',this.value)" />
    ${readonly ? '<div class="auto-hint">単価の半額を自動入力</div>' : ''}
  </div>`;
}

// ── 明細エディタ ──
function renderEditor() {
  const c = document.getElementById('rows-container');
  c.innerHTML = rows.map(r => `
    <div class="row-editor">
      <button class="del" onclick="removeRow(${r.id})">×</button>
      <div class="row-grid">
        <div>${inp('月日','date',r.id,'7/12')}</div>
        <div>${inp('人数','count',r.id,'1','number')}</div>
        <div>${inp('出発地','from',r.id,'品川')}</div>
        <div>${inp('到着地','to',r.id,'堺筋本町')}</div>
        <div>${inp('単価（往復）','price',r.id,'28220','number')}</div>
        <div class="wide checkbox-group">
          <label class="checkbox-label">
            <input type="checkbox" ${r.autoNote ? 'checked' : ''} onchange="toggleAutoNote(${r.id}, this.checked)" />
            片道料金を備考に自動計算する
          </label>
        </div>
        <div>${inp(r.autoNote ? '備考（自動）' : '備考','note',r.id,r.autoNote ? '14,110円(往復)' : '備考を入力', 'text', true)}</div>
      </div>
    </div>
  `).join('');
}

// ── 日付 ──
function fmtDate() {
  const d = new Date();
  const reiwa = d.getFullYear() - 2018;
  return `令和　${reiwa}　年　　${d.getMonth()+1}　月　${d.getDate()}　日`;
}

// ── プレビュー描画 ──
function renderPreview() {
  const g = id => document.getElementById(id)?.value || '';
  document.getElementById('p-to').textContent = g('to') || '宛先';
  document.getElementById('p-project').textContent = g('project') || '案件名';
  document.getElementById('p-date').textContent = fmtDate();

  const taxrate = parseFloat(document.getElementById('taxrate')?.value) || 10;
  let subtotal = 0;

  let html = '';
  rows.forEach(r => {
    const price = parseFloat(r.price) || 0;
    const count = parseInt(r.count) || 1;
    const total = price * count;
    subtotal += total;
    html += `<tr>
      <td>${esc(r.date)}</td>
      <td class="left">${esc(r.from)}</td>
      <td>⇔</td>
      <td class="left">${esc(r.to)}</td>
      <td>${esc(r.count)}</td>
      <td class="right">${price ? price.toLocaleString() : ''}</td>
      <td class="right">${total ? total.toLocaleString() : ''}</td>
      <td class="left">${esc(r.note)}</td>
    </tr>`;
  });

  const minRows = 28;
  for (let i = rows.length; i < minRows; i++) {
    html += `<tr><td></td><td></td><td>⇔</td><td></td><td></td><td></td><td></td><td></td></tr>`;
  }

  document.getElementById('p-rows').innerHTML = html;

  const tax = Math.round(subtotal * taxrate / (100 + taxrate));
  const grand = subtotal;

  document.getElementById('p-foot').innerHTML = `
    <tr>
      <td colspan="4" class="nb"></td>
      <td colspan="2" class="ft-label">交通費</td>
      <td class="ft-val">${subtotal.toLocaleString()}</td>
      <td class="nb"></td>
    </tr>
    <tr>
      <td colspan="4" class="nb"></td>
      <td colspan="2" class="ft-label ft-grand">内税　${taxrate} %</td>
      <td class="ft-val ft-grand">${tax.toLocaleString()}</td>
      <td class="nb"></td>
    </tr>
  `;

  document.getElementById('p-total').textContent = `¥${grand.toLocaleString()}`;
}

// ── クリア ──
function clearAll() {
  if (!confirm('宛先・案件名・明細行をすべてリセットしますか？')) return;
  document.getElementById('to').value = '';
  document.getElementById('project').value = '';
  rows = [];
  rowId = 0;
  renderEditor();
  renderPreview();
}

// ── PDF ──
async function downloadPDF() {
  const btn = document.getElementById('dl-btn');
  btn.disabled = true;
  btn.textContent = '生成中...';

  try {
    const el = document.getElementById('quote-paper');
    const canvas = await html2canvas(el, { scale: 0.9, useCORS: true, backgroundColor: '#ffffff' });
    const imgData = canvas.toDataURL('image/jpeg', 0.95);
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const ratio = canvas.width / canvas.height;
    let w = pageW - 10;
    let h = w / ratio;
    if (h > pageH - 10) { h = pageH - 10; w = h * ratio; }

    pdf.addImage(imgData, 'JPEG', (pageW - w) / 2, 5, w, h);

    const project = document.getElementById('project')?.value || '見積書';
    pdf.save(`${project}_見積書（交通費）.pdf`);
  } catch (e) {
    alert('PDF生成に失敗しました: ' + e.message);
  }

  btn.disabled = false;
  btn.textContent = '↓ PDFをダウンロード';
}

// ── イベント ──
['to', 'project', 'taxrate'].forEach(id => {
  document.getElementById(id)?.addEventListener('input', renderPreview);
});

// ── 初期化 ──
addRow();
renderPreview();
