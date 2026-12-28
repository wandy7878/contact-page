{
  // メールの受け口のURLを '' の中に書く。空のあいだは送信せず、その旨を画面に表示する。
  const ENDPOINT = '';

  const $ = id => document.getElementById(id);
  const form = $('form'), button = $('submit'), notice = $('notice');
  const RULES = {
    name: v => v ? '' : 'お名前を入力してください。',
    email: v => !v ? 'メールアドレスを入力してください。'
      : /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(v) ? '' : '「name@example.com」のような形で入力してください。',
    topic: v => v ? '' : '種類を選んでください。',
    message: v => v ? '' : '内容を入力してください。',
  };
  const ICON = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16h.01"/></svg>';

  // エラーを欄の下に表示し、読み上げでも欄とつながるようにする
  const check = id => {
    const el = $(id), out = $(id + '-error'), text = RULES[id](el.value.trim());
    const hint = $(id + '-hint') ? id + '-hint' : '';
    out.hidden = !text;
    out.innerHTML = text ? ICON : '';
    if (text) { out.append(text); el.setAttribute('aria-invalid', 'true'); }
    else el.removeAttribute('aria-invalid');
    const ids = [hint, text ? id + '-error' : ''].filter(Boolean).join(' ');
    ids ? el.setAttribute('aria-describedby', ids) : el.removeAttribute('aria-describedby');
    return !text;
  };
  const say = (kind, title, body) => {
    notice.className = 'banner ' + kind;
    $('notice-icon').setAttribute('d', kind === 'error' ? 'M12 7v6M12 16h.01' : 'M12 11v5M12 8h.01');
    $('notice-title').textContent = title;
    $('notice-body').textContent = body;
    notice.hidden = false;
    notice.focus();
  };

  // 入力の途中では責めず、一度エラーが出た欄だけ、直した時点で消す
  for (const id in RULES) $(id).addEventListener('input', () => $(id).hasAttribute('aria-invalid') && check(id));

  let sending = false;
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (sending) return;
    notice.hidden = true;
    const wrong = Object.keys(RULES).filter(id => !check(id));
    if (wrong.length) return $(wrong[0]).focus();
    if (!ENDPOINT) return say('info', '入力内容に誤りはありません', '送信先がまだ設定されていないため、内容は送られていません。');

    sending = true;
    button.setAttribute('aria-disabled', 'true');
    button.textContent = '送信しています';
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new URLSearchParams(new FormData(form)),
      });
      // 受け口は、失敗しても200を返すことがあるので中身も確かめる
      if (!res.ok || (await res.json()).ok !== true) throw new Error('送信に失敗');
      form.reset();
      form.hidden = true;
      $('done').hidden = false;
      $('done-title').focus();
    } catch {
      say('error', '送信できませんでした', '入力内容は残っています。通信状況を確認し、もう一度送信してください。');
    }
    sending = false;
    button.removeAttribute('aria-disabled');
    button.textContent = '送信する';
  });
  $('again').addEventListener('click', () => { $('done').hidden = true; form.hidden = false; $('name').focus(); });
}
