// Android's system save dialog handles files created in the web workspace.
(() => {
  if (!window.MistakeLabAndroid) return;
  const urls = new Map();
  const create = URL.createObjectURL.bind(URL);
  const revoke = URL.revokeObjectURL.bind(URL);
  URL.createObjectURL = value => { const url = create(value); if (value instanceof Blob) urls.set(url, value); return url; };
  URL.revokeObjectURL = url => { urls.delete(url); revoke(url); };
  const click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    const blob = urls.get(this.href);
    if (!blob || (!this.download && this.target !== '_blank')) return click.call(this);
    if (blob.size > 15 * 1024 * 1024) { alert('This file is too large to save in the Android app. Use MistakeLab in your browser for files over 15 MB.'); return; }
    const filename = this.download || 'mistakelab-document.pdf';
    const reader = new FileReader();
    reader.onload = () => { try { window.MistakeLabAndroid.save(filename, blob.type || 'application/octet-stream', String(reader.result).split(',')[1]); } catch (e) { alert('Could not save the file: ' + e.message); } };
    reader.onerror = () => alert('Could not read the file for saving.');
    reader.readAsDataURL(blob);
  };
})();
