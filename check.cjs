// Τοπικός έλεγχος του δικού σου αρχείου content.js με Node.js.
const fs = require('node:fs');
const {join} = require('node:path');
const assert = require('node:assert/strict');
const source = fs.readFileSync(join(__dirname, 'content.js'), 'utf8');
const chapters = require('node:vm').runInNewContext(source + '\nchapters', {}, {filename:'content.js', timeout:2000});
const text = value => typeof value === 'string' && value.trim().length > 0;
const seen = new Set();
assert.ok(Array.isArray(chapters) && chapters.length, 'Λείπουν τα κεφάλαια.');
for (const {title, notes, qs} of chapters) {
  assert.ok(text(title) && Array.isArray(notes) && Array.isArray(qs) && notes.length && qs.length, 'Έλεγξε το κεφάλαιο ' + title);
  notes.forEach((note,i) => {
    assert.ok(Array.isArray(note) && note.length===2 && note.every(text), title+' — μάθημα '+(i+1)+'. Χρειάζονται τίτλος και κείμενο.');
  });
  qs.forEach((q,i) => {
    const where = title + ' — άσκηση ' + (i+1) + '. ';
    assert.ok(Array.isArray(q) && q.length===7 && q.slice(0,5).every(text) && text(q[6]), where + 'Έλεγξε την εκφώνηση, τις 4 απαντήσεις και την εξήγηση.');
    assert.ok(Number.isInteger(q[5]) && q[5]>=0 && q[5]<=3, where+'Η σωστή επιλογή χρειάζεται ακέραιο από 0 έως 3.');
    assert.equal(new Set(q.slice(1,5).map(x=>x.trim())).size,4,where+'Υπάρχουν ίδιες επιλογές.');
    assert.ok(!seen.has(q[0].trim()), where+'Υπάρχει ήδη αυτή η εκφώνηση.');
    seen.add(q[0].trim());
  });
  console.log(title, '·', notes.length, 'μαθήματα ·',qs.length,'ασκήσεις');
}
console.log('Έγκυρη δομή για',seen.size,'ασκήσεις. Έλεγξε χωριστά την ορθότητα των λύσεων.');
