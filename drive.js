(() => {
  const btns = [...document.querySelectorAll('button')];
  const pick = (pred) => btns.find(pred);
  const cls = pick((b) => b.textContent.includes('Class 10'));
  if (cls) cls.click();
  return 'class10';
})()
