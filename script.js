const imageInput = document.getElementById("imageInput");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const processBtn = document.getElementById("processBtn");
const statusText = document.getElementById("status");
const langSelect = document.getElementById("languageSelect");
const fontSelect = document.getElementById("fontSelect");
let img = new Image();

imageInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  const reader = new FileReader();
  reader.onload = function (event) {
    img.onload = function () {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
});

processBtn.addEventListener("click", async () => {
  if (!img.src) {
    alert("Сначала загрузи картинку!");
    return;
  }

  statusText.textContent = "Распознаю текст...";
  
  const result = await Tesseract.recognize(img, "eng", {
    logger: (info) => (statusText.textContent = info.status),
  });

  const originalText = result.data.text.trim();
  statusText.textContent = "Перевожу текст...";

  const targetLang = langSelect.value;
  const res = await fetch("https://translate.argosopentech.com/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      q: originalText,
      source: "en",
      target: targetLang,
      format: "text",
    }),
  });

  const data = await res.json();
  const translatedText = data.translatedText;

  statusText.textContent = "Отрисовываю перевод...";

  ctx.drawImage(img, 0, 0);
  ctx.font = `30px ${fontSelect.value}`;
  ctx.fillStyle = "white";
  ctx.strokeStyle = "black";
  ctx.lineWidth = 3;
  ctx.textAlign = "center";

  const lines = translatedText.split("\n");
  let y = 50;
  for (let line of lines) {
    ctx.strokeText(line, canvas.width / 2, y);
    ctx.fillText(line, canvas.width / 2, y);
    y += 40;
  }

  statusText.textContent = "Готово!";
});

document.getElementById("download").addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "translated_manga.png";
  link.href = canvas.toDataURL();
  link.click();
});
