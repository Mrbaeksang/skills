const notes = ['buy milk', 'call the bank'];
if (process.argv[2] === 'list') console.log(JSON.stringify(notes));
else { console.error('Use: node notes.mjs list'); process.exitCode = 2; }
