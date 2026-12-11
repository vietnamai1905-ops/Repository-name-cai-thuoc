(() => {
  'use strict';
  const player = /^(hoangtu|kieuquyen)$/i.test(new URLSearchParams(location.search).get('player') || '')
    ? 'hoangtu' : 'nathan';
  const key = 'discipline4_background_' + player;
  const input = document.getElementById('backgroundFile');
  const choose = document.getElementById('chooseBackground');
  const reset = document.getElementById('resetBackground');
  if (!input || !choose || !reset) return;

  const apply = value => {
    if (value) {
      document.body.style.backgroundImage =
        'linear-gradient(135deg, rgba(4, 15, 20, .70), rgba(4, 15, 20, .58)), url("' + value + '")';
      document.body.style.backgroundAttachment = 'fixed';
      document.body.style.backgroundSize = 'cover';
      document.body.style.backgroundPosition = 'center';
    } else {
      document.body.style.removeProperty('background-image');
      document.body.style.removeProperty('background-attachment');
      document.body.style.removeProperty('background-size');
      document.body.style.removeProperty('background-position');
    }
    reset.hidden = !value;
  };

  try {
    const saved = localStorage.getItem(key);
    if (saved) apply(saved);
  } catch (error) {
    console.warn('Không đọc được hình nền đã lưu.', error);
  }

  choose.addEventListener('click', () => input.click());
  reset.addEventListener('click', () => {
    try { localStorage.removeItem(key); } catch (error) { console.warn(error); }
    apply('');
    input.value = '';
  });
  input.addEventListener('change', () => {
    const file = input.files && input.files[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onerror = () => alert('Không đọc được ảnh. Anh thử chọn ảnh khác nhé.');
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => alert('Ảnh không hợp lệ hoặc không thể mở.');
      image.onload = () => {
        const scale = Math.min(1, 1800 / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        const optimized = canvas.toDataURL('image/jpeg', 0.82);
        try {
          localStorage.setItem(key, optimized);
          apply(optimized);
        } catch (error) {
          alert('Ảnh quá lớn để lưu trên trình duyệt. Anh chọn ảnh khác có dung lượng nhỏ hơn nhé.');
        }
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
})();
