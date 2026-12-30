// Settings card for Progress Sync. Saves config.json next to device.json, which the firmware reads at sleep.
CrossPoint.registerPlugin(async (container, api) => {
  const CONFIG = api.dir + '/config.json';
  const FILENAME_MATCHING = 0;
  const BINARY_MATCHING = 1;

  container.innerHTML =
    '<h2>Progress Sync</h2><p data-id="status">Loading…</p>' +
    '<div class="setting-row"><span class="setting-name">Sync server</span>' +
    '<span class="setting-control"><input type="text" data-id="server" placeholder="https://your-server"></span></div>' +
    '<div class="setting-row"><span class="setting-name">Username</span>' +
    '<span class="setting-control"><input type="text" data-id="user" autocomplete="username"></span></div>' +
    '<div class="setting-row"><span class="setting-name">Password</span>' +
    '<span class="setting-control"><input type="password" data-id="pass" autocomplete="current-password"></span></div>' +
    '<div class="setting-row"><button type="button" class="btn-small btn-add" data-id="save">Save</button></div>' +
    '<div data-id="matching" style="display:none"><p>This reader matches books by <b>filename</b>, but automatic ' +
    'uploads can only use <b>binary</b> matching. Until you switch, each book gets two records on the server.</p>' +
    '<button type="button" class="btn-small" data-id="binary">Use Binary matching</button></div>' +
    '<p style="color:#666">The same server and login as CrossPoint Sync in the reader\'s settings.</p>';
  const el = (id) => container.querySelector('[data-id="' + id + '"]');
  const status = (text) => { el('status').textContent = text; };
  const utf8 = (text) => new TextEncoder().encode(text);
  const b64 = (text) => btoa(String.fromCharCode(...utf8(text)));

  // Sync servers take MD5(password) as the key, and browsers have no MD5 of their own.
  function md5(text) {
    const data = utf8(text);
    const words = new Uint32Array((((data.length + 8) >> 6) + 1) * 16);
    data.forEach((byte, i) => { words[i >> 2] |= byte << (8 * (i % 4)); });
    words[data.length >> 2] |= 0x80 << (8 * (data.length % 4));
    words[words.length - 2] = data.length * 8;
    const shifts = [[7, 12, 17, 22], [5, 9, 14, 20], [4, 11, 16, 23], [6, 10, 15, 21]];
    const sum = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476];
    for (let block = 0; block < words.length; block += 16) {
      let [a, b, c, d] = sum;
      for (let i = 0; i < 64; i++) {
        const round = i >> 4;
        const mix = [(b & c) | (~b & d), (d & b) | (~d & c), b ^ c ^ d, c ^ (b | ~d)][round];
        const at = [i, 5 * i + 1, 3 * i + 5, 7 * i][round] % 16;
        const x = (a + mix + Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) + words[block + at]) | 0;
        const s = shifts[round][i % 4];
        [a, d, c, b] = [d, c, b, (b + ((x << s) | (x >>> (32 - s)))) | 0];
      }
      [a, b, c, d].forEach((v, i) => { sum[i] = (sum[i] + v) | 0; });
    }
    return sum.map((v) => [0, 8, 16, 24].map((s) => ((v >>> s) & 255).toString(16).padStart(2, '0')).join('')).join('');
  }

  async function readerSettings() {
    try {
      const list = await (await fetch('/api/settings?keys=koServerUrl,koUsername,koMatchMethod')).json();
      return Object.fromEntries(list.map((s) => [s.key, s.value]));
    } catch (e) {
      return {};
    }
  }
  const showMatching = (settings) => {
    el('matching').style.display = settings.koMatchMethod === FILENAME_MATCHING ? '' : 'none';
  };

  el('save').onclick = async () => {
    const server = el('server').value.trim().replace(/\/+$/, '');
    const user = el('user').value.trim();
    const pass = el('pass').value;
    if (!/^https?:\/\/[^/]/.test(server) || !user || !pass) {
      status('Fill in the server (starting with http:// or https://), username and password.');
      return;
    }
    const key = md5(pass);
    el('save').disabled = true;
    status('Checking the login…');
    try {
      const r = await api.relay('GET', server + '/users/auth',
        { 'x-auth-user': user, 'x-auth-key': key, Accept: 'application/vnd.koreader.v1+json' }, '');
      if (r.status === 401 || r.status === 403) throw new Error('wrong username or password');
      let answer = null;
      try { answer = JSON.parse(r.body); } catch (e) { /* not a sync server */ }
      if (r.status !== 200 || !answer) throw new Error('no sync server at that address (HTTP ' + r.status + ')');
      await api.writeFile(CONFIG, b64(JSON.stringify({ server, user, key })));
      el('pass').value = '';
      status('Saved. Your progress uploads when the reader sleeps after reading.');
    } catch (e) {
      status('Not saved: ' + e.message);
    } finally {
      el('save').disabled = false;
    }
  };

  el('binary').onclick = async () => {
    try {
      await fetch('/api/settings', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ koMatchMethod: BINARY_MATCHING })
      });
    } catch (e) { /* read back below */ }
    const settings = await readerSettings();
    showMatching(settings);
    status(settings.koMatchMethod === BINARY_MATCHING
      ? 'Now using Binary matching. Run Sync Progress once in each book you are reading.'
      : 'That did not work. Change it on the reader: Settings, Connectivity, CrossPoint Sync, Document Matching.');
  };

  let saved = null;
  try {
    const r = await fetch('/download?path=' + encodeURIComponent(CONFIG));
    if (r.ok) saved = await r.json();
  } catch (e) { /* not set up yet */ }
  const settings = await readerSettings();
  showMatching(settings);
  if (saved && saved.key) {
    el('server').value = saved.server;
    el('user').value = saved.user;
    status('Set up. To change it, enter the password again.');
  } else {
    // Start from the reader's own CrossPoint Sync settings. It reads a bare host as http.
    const url = settings.koServerUrl || '';
    el('server').value = url && !url.includes('://') ? 'http://' + url : url;
    el('user').value = settings.koUsername || '';
    status('Not set up yet.');
  }
});
