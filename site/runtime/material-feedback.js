export function materialFeedback(status) {
  let timer;

  function notify(message) {
    clearTimeout(timer);
    status.textContent = message;
    timer = setTimeout(() => status.replaceChildren(), 2200);
  }

  async function copy(value, success) {
    const trigger = document.activeElement;
    try {
      await navigator.clipboard.writeText(value);
      notify(success);
    } catch {
      clearTimeout(timer);
      const field = document.createElement('textarea');
      field.readOnly = true;
      field.rows = value.includes('\n') ? 5 : 1;
      field.value = value;
      field.setAttribute('aria-label', '请手动复制');
      field.addEventListener('keydown', event => {
        if (event.key === 'Escape') trigger.focus();
      });
      field.addEventListener('blur', () => status.replaceChildren());
      status.replaceChildren('请手动复制', field);
      field.focus();
      field.select();
    }
  }

  return { copy, notify };
}
