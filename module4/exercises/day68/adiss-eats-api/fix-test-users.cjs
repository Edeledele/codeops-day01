const fs = require('fs');
const argon2 = require('argon2');

async function main() {
  const file = 'src/users/user.repository.ts';
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const hash = await argon2.hash('TestPass123!');
  let currentId = null;

  for (let i = 0; i < lines.length; i++) {
    const idMatch = lines[i].match(/id:\s*(\d+)/);
    if (idMatch) currentId = Number(idMatch[1]);

    if (
      [1, 2].includes(currentId) &&
      lines[i].includes('passwordHash:')
    ) {
      lines[i] = lines[i].replace(
        /passwordHash: '[^']*'/,
        () => `passwordHash: '${hash}'`
      );
    }
  }

  fs.writeFileSync(file, lines.join('\n'));
  console.log('Both customer hashes completely replaced.');
}

main().catch(console.error);
