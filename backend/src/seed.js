// backend/src/seed.js
const bcrypt = require('bcrypt');
const prisma = require('./prisma');

async function main() {
  const hash = await bcrypt.hash('password123', 10);

  const alice = await prisma.user.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: { email: 'alice@example.com', password: hash, name: 'Alice', bio: 'Loves hiking' },
  });
  const bob = await prisma.user.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: { email: 'bob@example.com', password: hash, name: 'Bob', bio: 'Coffee and code' },
  });
  const carol = await prisma.user.upsert({
    where: { email: 'carol@example.com' },
    update: {},
    create: { email: 'carol@example.com', password: hash, name: 'Carol', bio: 'Foodie' },
  });

  console.log('Seeded users:', alice.email, bob.email, carol.email);
  console.log('Password for all: password123');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());