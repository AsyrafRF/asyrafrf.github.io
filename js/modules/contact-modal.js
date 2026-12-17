export function copyToClipboard(value, labelEl) {
  if (!labelEl) return;

  const showFeedback = (text) => {
    const prev = labelEl.textContent;
    labelEl.textContent = text;
    setTimeout(() => {
      labelEl.textContent = prev;
    }, 1800);
  };

  if (navigator.clipboard?.writeText) {
    navigator.clipboard
      .writeText(value)
      .then(() => showFeedback('Tersalin!'))
      .catch(() => showFeedback('Siap'));
  } else {
    showFeedback('Siap');
  }
}

export function initContactModal({
  contactData,
  modalEl,
  openBtnEl,
  closeBtnEl,
  formEl,
  nameInputEl,
  topicSelectEl,
  bodyInputEl,
  feedbackEl,
  emailDisplayEl,
  waDisplayEl,
  copyEmailBtnEl,
  copyEmailLabelEl,
  copyWaBtnEl,
  copyWaLabelEl,
  sendEmailBtnEl,
}) {
  if (emailDisplayEl) emailDisplayEl.textContent = contactData.email;
  if (waDisplayEl) waDisplayEl.textContent = contactData.whatsappDisplay;

  function isOpen() {
    return modalEl && !modalEl.classList.contains('hidden');
  }

  function open() {
    if (!modalEl) return;
    feedbackEl?.classList.add('hidden');
    modalEl.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
    nameInputEl?.focus();
  }

  function close() {
    if (!modalEl) return;
    modalEl.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
  }

  function getPayload() {
    const name = nameInputEl?.value.trim() || '';
    const topic = topicSelectEl?.value || 'Umum';
    const body = bodyInputEl?.value.trim() || '';

    if (!name || !body) {
      if (feedbackEl) {
        feedbackEl.textContent = 'Lengkapi nama dan pesan terlebih dahulu.';
        feedbackEl.classList.remove('hidden');
      }
      return null;
    }

    feedbackEl?.classList.add('hidden');
    return {
      name,
      topic,
      body,
      text: `Halo Asyraf, saya ${name}.\nTopik: ${topic}\n\n${body}`,
    };
  }

  function sendWhatsApp() {
    const payload = getPayload();
    if (!payload) return;
    const url = `https://wa.me/${contactData.whatsappNumber}?text=${encodeURIComponent(payload.text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function sendEmail() {
    const payload = getPayload();
    if (!payload) return;
    const subject = `[${payload.topic}] Pesan dari ${payload.name}`;
    const url = `mailto:${contactData.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(payload.text)}`;
    window.location.href = url;
  }

  openBtnEl?.addEventListener('click', open);
  closeBtnEl?.addEventListener('click', close);

  modalEl?.addEventListener('click', (event) => {
    if (event.target === modalEl) {
      close();
    }
  });

  copyEmailBtnEl?.addEventListener('click', () => {
    copyToClipboard(contactData.email, copyEmailLabelEl);
  });

  copyWaBtnEl?.addEventListener('click', () => {
    copyToClipboard(`+${contactData.whatsappNumber}`, copyWaLabelEl);
  });

  formEl?.addEventListener('submit', (event) => {
    event.preventDefault();
    sendWhatsApp();
  });

  sendEmailBtnEl?.addEventListener('click', sendEmail);

  return { open, close, isOpen };
}