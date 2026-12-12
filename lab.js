(() => {
  const lab = document.querySelector('.lab');
  if (!lab) return;

  const find = selector => lab.querySelector(selector);
  const target = find('#lab-target');
  const count = find('#lab-count');

  function update() {
    for (const input of [target, count]) {
      const value = input.value + '%';
      input.setAttribute('aria-valuetext', value);
      find('output[for="' + input.id + '"]').value = value;
    }

    // In this binary example the two consistent codes are (0,0) and (1,1).
    // Compare squared distances in integer percentages to preserve exact ties.
    const p = target.valueAsNumber;
    const q = count.valueAsNumber;
    const d2 = p ** 2 + q ** 2;
    const d3 = (100 - p) ** 2 + (100 - q) ** 2;
    const x = 75 + 2.2 * p;
    const y = 246 - 2.2 * q;
    find('#lab-point').setAttribute('transform', `translate(${x} ${y})`);
    for (const [id, selected] of [['#lab-two', d2 <= d3], ['#lab-three', d3 <= d2]]) {
      const segment = find(id);
      segment.setAttribute('visibility', selected ? 'visible' : 'hidden');
      const line = segment.querySelector('line');
      line.setAttribute('x1', x);
      line.setAttribute('y1', y);
    }

    const direct = p === 50 ? 'tie' : p > 50 ? '3' : '2';
    const answer = d2 === d3 ? 'tie' : d3 < d2 ? '3' : '2';
    const result = find('#lab-answer');
    result.textContent = `Direct answer ${direct} → QCV ${answer}`;
    result.style.color = answer === '3' ? 'var(--green)' : 'var(--ink)';
    let reason;
    if (answer === 'tie') {
      reason = 'Both answers are equally close. Move either slider to break the tie.';
    } else if (answer === '3') {
      reason = direct === '2' ? 'The count check corrects the initial answer.'
        : 'The closer endpoint gives the correct difference of 3.';
    } else {
      if (direct === '3') reason = 'An unreliable count overturns a correct answer.';
      else if (p === 0) reason = 'At 0% support for 3 more, even a certain bicycle count can only force a tie.';
      else reason = `To recover 3, raise the probability of five bicycles above ${100 - p}%.`;
    }
    find('#lab-why').textContent = reason;
  }

  lab.addEventListener('input', update);
  lab.querySelectorAll('button[data-example]').forEach(button => {
    button.addEventListener('click', () => {
      target.value = target.defaultValue;
      count.value = button.dataset.example;
      update();
    });
  });
  update();
})();
