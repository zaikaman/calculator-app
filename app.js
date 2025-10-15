(function(){
  const display = document.getElementById('display');
  let current = '';
  const buttons = Array.from(document.querySelectorAll('.buttons button'));

  function update() { display.value = current || '0'; }

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const val = btn.textContent;
      if (val === 'C') {
        current = '';
      } else if (val === '=') {
        try {
          // Evaluate expression safely (simple eval for demo)
          // eslint-disable-next-line no-eval
          current = String(eval(current));
        } catch (e) {
          current = 'Error';
        }
      } else {
        current += val;
      }
      update();
    });
  });

  update();
})();
