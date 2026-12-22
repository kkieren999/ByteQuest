// The sample uses the fictional coach offers in the Year 8 pilot.
(() => {
  const students = document.getElementById('students')
  const count = document.getElementById('count')
  const banksia = document.getElementById('banksia')
  const coral = document.getElementById('coral')
  const verdict = document.querySelector('.verdict')

  // Use cents for both quotes so the discount and the comparison stay exact.
  function money(cents) {
    return '$' + (cents / 100).toLocaleString('en-AU', {
      minimumFractionDigits: cents % 100 === 0 ? 0 : 2
    })
  }

  function compare() {
    const size = students.valueAsNumber
    const a = 40000 + size * (size >= 50 ? 1620 : 1800)
    const b = 16000 + size * 2100
    count.textContent = size
    banksia.textContent = money(a)
    coral.textContent = money(b)
    const decision = a === b
      ? 'Both coaches cost ' + money(a) + '.'
      : (a < b ? 'Banksia' : 'Coral') + ' costs ' + money(Math.abs(a - b)) + ' less.'
    verdict.textContent = decision
  }

  students.addEventListener('input', compare)
  students.disabled = false
  compare()
})()
