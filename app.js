const ids=['rack','code','name','plan','oh','expiry','add'];const $=id=>document.getElementById(id);let selectedFile=null;
$('image').addEventListener('change',e=>selectedFile=e.target.files[0]);
$('ocr').onclick=async()=>{if(!selectedFile){$('status').textContent='Pilih gambar screenshot dulu.';return}if(!window.Tesseract){$('status').textContent='OCR tidak tersedia. Pastikan internet aktif lalu muat ulang.';return}
$('status').textContent='Sedang membaca gambar…';try{const result=await Tesseract.recognize(selectedFile,'ind+eng',{logger:m=>{if(m.status==='recognizing text')$('status').textContent=`Membaca… ${Math.round((m.progress||0)*100)}%`}});$('raw').value=result.data.text;$('status').textContent='Selesai OCR. Periksa hasil sebelum menyimpan.'}catch(err){$('status').textContent='Gagal OCR: '+err.message}};
$('parse').onclick=()=>{const t=$('raw').value;const lines=t.split(/\n/).map(x=>x.trim()).filter(Boolean);if(!lines.length)return;
if(!$('rack').value){const m=t.match(/\b(?:RAK|RACK)?\s*([A-Z]{1,3}\d{1,3})\b/i);if(m)$('rack').value=m[1].toUpperCase()}
if(!$('code').value){const m=t.match(/\b\d{5,13}\b/);if(m)$('code').value=m[0]}
if(!$('expiry').value){const m=t.match(/\b\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}\b/);if(m)$('expiry').value=m[0]}
$('status').textContent='Beberapa data dikenali otomatis (rak/kode/tanggal jika ditemukan). Lengkapi nama, Planogram, OH, dan ADD secara manual.'};
function getRows(){return JSON.parse(localStorage.getItem('cekstok_rows')||'[]')}
function render(){const rows=getRows();$('history').innerHTML=rows.length?rows.slice().reverse().map((r,i)=>`<div class="entry"><b>${esc(r.name||'(nama belum diisi)')}</b><br>Rak: ${esc(r.rack)} • Kode: ${esc(r.code)}<br>Planogram: ${esc(r.plan)} • OH: ${esc(r.oh)} • Exp: ${esc(r.expiry)} • ADD: ${esc(r.add)}<br><small>${esc(r.date)}</small><button onclick="delRow(${rows.length-1-i})">Hapus</button></div>`).join(''):'Belum ada catatan.'}
function esc(s){return String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
$('save').onclick=()=>{const row=Object.fromEntries(ids.map(id=>[id,$(id).value.trim()]));if(!row.rack&&!row.code&&!row.name){alert('Isi minimal Rak, kode, atau nama barang.');return}row.date=new Date().toLocaleString('id-ID');const data=getRows();data.push(row);localStorage.setItem('cekstok_rows',JSON.stringify(data));ids.forEach(id=>$(id).value='');render();alert('Catatan tersimpan di perangkat.')};
window.delRow=i=>{const a=getRows();a.splice(i,1);localStorage.setItem('cekstok_rows',JSON.stringify(a));render()};
$('clear').onclick=()=>{if(confirm('Hapus seluruh riwayat di perangkat ini?')){localStorage.removeItem('cekstok_rows');render()}};
$('export').onclick=()=>{const a=getRows();if(!a.length)return alert('Riwayat kosong');const keys=['rack','code','name','plan','oh','expiry','add','date'];const csv=[keys.join(','),...a.map(r=>keys.map(k=>`"${String(r[k]||'').replace(/"/g,'""')}"`).join(','))].join('\n');const blob=new Blob(['\ufeff'+csv],{type:'text/csv'});const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='cek-stok.csv';link.click();URL.revokeObjectURL(link.href)};
render();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});

// CHECK EXPIRED read-only integration probe. The server-side proxy is disabled
// until an authorized API authentication method is configured in Vercel.
const apiMode = document.getElementById('apiMode');
const apiQuery = document.getElementById('apiQuery');
const apiLabel = document.getElementById('apiQueryLabel');
const apiStatus = document.getElementById('apiStatus');
const apiResult = document.getElementById('apiResult');
const apiSearch = document.getElementById('apiSearch');

if (apiMode) {
  apiMode.addEventListener('change', () => {
    const isRack = apiMode.value === 'rack';
    apiLabel.firstChild.textContent = isRack ? 'Kode rak' : 'PLU / Barcode';
    apiQuery.placeholder = isRack ? 'Contoh: NA1' : 'Masukkan PLU atau barcode';
    apiQuery.value = '';
  });

  apiSearch.addEventListener('click', async () => {
    const value = apiQuery.value.trim();
    if (!value) {
      apiStatus.textContent = 'Masukkan PLU/barcode atau kode rak terlebih dahulu.';
      return;
    }
    apiSearch.disabled = true;
    apiStatus.textContent = 'Menghubungi backend Vercel…';
    apiResult.textContent = '';
    const endpoint = apiMode.value === 'rack' ? 'item_by_rak' : 'getPlu';
    const param = apiMode.value === 'rack' ? 'rack' : 'plu';
    try {
      const url = `/api/cex?endpoint=${encodeURIComponent(endpoint)}&${param}=${encodeURIComponent(value)}`;
      const response = await fetch(url, {headers: {'Accept':'application/json'}});
      const body = await response.text();
      let formatted = body;
      try { formatted = JSON.stringify(JSON.parse(body), null, 2); } catch (_) {}
      apiResult.textContent = formatted.slice(0, 16000);
      if (response.status === 503) {
        apiStatus.textContent = 'Backend belum dikonfigurasi. Lihat README bagian Integrasi API.';
      } else if (!response.ok) {
        apiStatus.textContent = `Permintaan gagal (HTTP ${response.status}). Periksa konfigurasi autentikasi dan kontrak API.`;
      } else {
        apiStatus.textContent = 'Respons diterima. Struktur data belum dipetakan otomatis; periksa hasil di bawah.';
      }
    } catch (err) {
      apiStatus.textContent = 'Tidak dapat menghubungi backend: ' + err.message;
    } finally {
      apiSearch.disabled = false;
    }
  });
}
