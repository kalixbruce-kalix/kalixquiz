#!/bin/bash
# End-to-end drive of Kalix Quiz Mania: name entry + multi-chapter selection.
AB="bash /workspace/.skills/browser-automation/scripts/ab"
BASE="http://localhost:3000"

echo "=== 1. open /quiz ==="
$AB open "$BASE/quiz" >/dev/null 2>&1

echo "=== 2. fill name ==="
$AB fill @e5 "Test Player" 2>&1 | tail -1

echo "=== 3. tick chapters 1, 3, 5 ==="
$AB click @e10 2>&1 | tail -1
$AB click @e12 2>&1 | tail -1
$AB click @e14 2>&1 | tail -1

echo "=== 4. selection summary ==="
$AB eval 'document.body.innerText.match(/[0-9]+ chapters? selected[^\n]*/)?.[0] ?? "none"' 2>&1 | tail -1

echo "=== 5. start the test ==="
$AB find text "Start the test" click 2>&1 | tail -1
sleep 4

echo "=== 6. first question text ==="
$AB eval 'document.body.innerText.slice(0,260)' 2>&1 | tail -1

echo "=== 7. answer all 20 ==="
for i in $(seq 1 20); do
  $AB eval '(()=>{const b=[...document.querySelectorAll("button")].filter(x=>/^[ABCD]\s/.test(x.innerText.trim()));if(b.length){b[0].click();return "clicked "+b.length}return "no options"})()' >/dev/null 2>&1
  sleep 0.7
done
sleep 4

echo "=== 8. final url + page ==="
$AB get url 2>&1 | tail -1
$AB eval 'document.body.innerText.slice(0,300)' 2>&1 | tail -1
