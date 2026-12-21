'use strict';

const byId = id => document.getElementById(id);
const actual = byId('actual');
const result = byId('result');
const choices = byId('choices');
const samples = ReplayChecks.cases;
let current;

function resetFeedback() {
  result.textContent = '';
  result.removeAttribute('data-state');
  actual.setAttribute('aria-invalid', 'false');
  actual.setAttribute('aria-describedby', 'help');
}

function compareOutput() {
  const {ok, message} = ReplayChecks.compare(current, actual.value);
  result.dataset.state = ok ? 'match' : 'different';
  result.textContent = message;
  actual.setAttribute('aria-invalid', String(!ok));
  actual.setAttribute('aria-describedby', ok ? 'help' : 'help result');
}

function useExample(rows) {
  actual.value = JSON.stringify(rows, null, 2);
  compareOutput();
}

function selectCase(sample) {
  if (current === sample) return;
  current = sample;
  for (const button of choices.children) {
    button.setAttribute('aria-pressed', String(button.value === sample.id));
  }
  byId('csv').textContent = sample.csv;
  byId('expected').textContent = JSON.stringify(sample.expected, null, 2);
  byId('hint').textContent = sample.hint;
  byId('download').href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(sample.csv);
  byId('download').download = sample.id + '.csv';
  actual.value = '';
  resetFeedback();
}

for (const sample of samples) {
  const button = document.createElement('button');
  button.type = 'button';
  button.value = sample.id;
  button.textContent = sample.title;
  button.addEventListener('click', () => selectCase(sample));
  choices.append(button);
}

actual.addEventListener('input', resetFeedback);
byId('compare').addEventListener('click', compareOutput);
byId('broken').addEventListener('click', () => useExample(current.broken));
byId('matching').addEventListener('click', () => useExample(current.expected));
byId('clear').addEventListener('click', () => {
  actual.value = '';
  resetFeedback();
  actual.focus();
});
selectCase(samples[0]);
