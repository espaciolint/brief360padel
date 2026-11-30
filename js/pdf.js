/* Brief de marca · 360 Pádel — PDF de respuestas para enviar por WhatsApp */
(function () {
  'use strict';

  const C = window.BRIEF_CONFIG || {};
  const JSPDF = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
  let file = null, url = '', loading = null;

  function lib() {
    if (window.jspdf) return Promise.resolve(window.jspdf.jsPDF);
    if (!loading) {
      loading = new Promise((ok, fail) => {
        const s = document.createElement('script');
        s.src = JSPDF; s.async = true;
        s.onload = () => ok(window.jspdf.jsPDF);
        s.onerror = fail;
        document.head.appendChild(s);
      });
    }
    return loading;
  }

  // Las fuentes estándar del PDF no traen todos los símbolos
  const clean = (s) => String(s == null ? '' : s).replace(/[✓✔]/g, 'Sí').replace(/[^\x00-\xFF—–…‘’“”•]/g, '');

  function build(jsPDF, d) {
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const W = 210, H = 297, M = 18, TW = W - M * 2;
    const BLUE = [28, 62, 213], INK = [20, 20, 20], GREY = [110, 110, 110];
    let y = M;

    // Encabezado
    doc.setFillColor(...BLUE); doc.rect(M, y, 12, 12, 'F');
    doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(10);
    doc.text('eh.', M + 6, y + 7.6, { align: 'center' });
    doc.setTextColor(...INK); doc.setFontSize(10); doc.text('Estudio Creativo', M + 16, y + 5);
    doc.setTextColor(...BLUE); doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.text('by Edwar Hernández', M + 16, y + 9.5);
    y += 22;
    doc.setTextColor(...BLUE); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5);
    doc.text('BRIEF DE MARCA · REBRANDING', M, y);
    y += 9;
    doc.setTextColor(...INK); doc.setFontSize(22); doc.text('360 Pádel', M, y);
    y += 7;
    doc.setTextColor(...GREY); doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5);
    doc.text(clean('Respondido por ' + (d['Nombre completo'] || '—') + ' · ' + (d['Enviado'] || '')), M, y);
    y += 4;
    doc.setDrawColor(...BLUE); doc.setLineWidth(0.6); doc.line(M, y, W - M, y);
    y += 9;

    const room = (h) => { if (y + h > H - M) { doc.addPage(); y = M; } };

    Object.keys(d).filter((k) => k !== '_subject' && k !== 'Enviado').forEach((k) => {
      const label = clean(k === 'email' ? 'Correo electrónico' : k);
      const value = clean(d[k] || '—');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5);
      const lt = doc.splitTextToSize(label, TW);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5);
      const vt = doc.splitTextToSize(value, TW);
      const lh = lt.length * 4.4, vh = vt.length * 5;
      room(lh + Math.min(vh, 20) + 6);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...BLUE);
      doc.text(lt, M, y); y += lh;
      doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); doc.setTextColor(...INK);
      vt.forEach((line) => { room(5); doc.text(line, M, y); y += 5; });
      y += 5;
    });

    const pages = doc.getNumberOfPages();
    for (let i = 1; i <= pages; i++) {
      doc.setPage(i);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...GREY);
      doc.text('Brief de marca · 360 Pádel', M, H - 9);
      doc.text(i + ' / ' + pages, W - M, H - 9, { align: 'right' });
    }
    return doc.output('blob');
  }

  function fileName(d) {
    const n = String(d['Nombre completo'] || 'cliente').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
    return 'brief-360-padel-' + (n || 'cliente') + '.pdf';
  }

  function waLink(text) {
    const n = (C.contacto && C.contacto.whatsapp) || (C.whatsapp && C.whatsapp.phone) || '';
    return 'https://wa.me/' + n + '?text=' + encodeURIComponent(text);
  }

  function download() {
    const a = document.createElement('a');
    a.href = url; a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove();
  }

  // Se genera apenas aparece la pantalla final, para que compartir sea inmediato
  function prepare(d) {
    if (!d) return Promise.resolve(null);
    return lib().then((jsPDF) => {
      const blob = build(jsPDF, d);
      file = new File([blob], fileName(d), { type: 'application/pdf' });
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(blob);
      return file;
    });
  }

  function share(btn, d) {
    const label = btn.innerHTML;
    const done = () => { btn.disabled = false; btn.innerHTML = label; };
    const go = () => {
      const msg = 'Hola Edwar, te envío el brief de marca de 360 Pádel en PDF.';
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: 'Brief de marca · 360 Pádel', text: msg }).catch(() => {}).finally(done);
        return;
      }
      // Computador: se descarga el PDF y se abre el chat para adjuntarlo
      download();
      window.open(waLink(msg + ' (lo adjunto aquí)'), '_blank', 'noopener');
      done();
    };
    if (file) { go(); return; }
    btn.disabled = true;
    btn.innerHTML = '<span class="spin" aria-hidden="true"></span><span>Preparando PDF…</span>';
    prepare(d).then(go, () => {
      done();
      window.open(waLink('Hola Edwar, ya enviamos el brief de marca de 360 Pádel.'), '_blank', 'noopener');
    });
  }

  window.BriefPDF = { prepare, share };
})();
