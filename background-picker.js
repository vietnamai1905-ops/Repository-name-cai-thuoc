(() => {
  'use strict';
  const player = /^(hoangtu|kieuquyen)$/i.test(new URLSearchParams(location.search).get('player') || '')
    ? 'hoangtu' : 'nathan';
  const key = 'discipline4_background_' + player;
  const input = document.getElementById('backgroundFile');
  const choose = document.getElementById('chooseBackground');
  const reset = document.getElementById('resetBackground');
  const status = document.getElementById('backgroundStatus');
  if (!input || !choose || !reset) return;

  const override = document.createElement('style');
  override.textContent = 'body::before{background-image:var(--discipline4-background-image)!important}';
  document.head.appendChild(override);

  const apply = (value, announce = false) => {
    if (value) {
      document.body.style.setProperty('--discipline4-background-image', 'url("' + value + '")');
    } else {
      document.body.style.removeProperty('--discipline4-background-image');
    }
    reset.hidden = !value;
    if (status && announce) status.textContent = value ? 'Đã đổi hình nền' : 'Đã đặt lại hình nền mặc định';
    else if (status) status.textContent = value ? 'Đang dùng hình nền đã lưu trên thiết bị này' : 'Ảnh nền mặc định';
  };

  try {
    const saved = localStorage.getItem(key);
    if (saved) apply(saved);
  } catch (error) {
    console.warn('Không đọc được hình nền đã lưu.', error);
  }

  choose.addEventListener('click', () => { input.value = ''; input.click(); });
  reset.addEventListener('click', () => {
    try { localStorage.removeItem(key); } catch (error) { console.warn(error); }
    apply('');
    input.value = '';
  });
  input.addEventListener('change', () => {
    const file = input.files && input.files[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onerror = () => { if (status) status.textContent = 'Không đọc được ảnh. Anh thử chọn ảnh khác nhé.'; alert('Không đọc được ảnh. Anh thử chọn ảnh khác nhé.'); };
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => { if (status) status.textContent = 'Ảnh không hợp lệ hoặc không thể mở.'; alert('Ảnh không hợp lệ hoặc không thể mở.'); };
      image.onload = () => {
        const scale = Math.min(1, 1800 / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        const optimized = canvas.toDataURL('image/jpeg', 0.82);
        try {
          localStorage.setItem(key, optimized);
          apply(optimized, true);
        } catch (error) {
          if (status) status.textContent = 'Không lưu được ảnh; anh thử chọn ảnh nhỏ hơn.';
          alert('Ảnh quá lớn để lưu trên trình duyệt. Anh chọn ảnh khác có dung lượng nhỏ hơn nhé.');
        }
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
})();
