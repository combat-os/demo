const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123456', 10);
  const admin = await prisma.user.upsert({
    where: { nrp: 'ADMIN001' },
    update: {},
    create: {
      nrp: 'ADMIN001',
      nama: 'Administrator',
      email: 'admin@combat.mil.id',
      password: adminPassword,
      role: 'ADMIN',
    },
  });
  console.log(`✅ Admin created: ${admin.nrp}`);

  // Create sample prajurit users
  const prajuritData = [
    { nrp: 'TNI001', nama: 'Serda Budi Santoso', email: 'budi@combat.mil.id', pangkat: 'Serda', satuan: 'Yonif 1/R', jabatan: 'Anggota' },
    { nrp: 'TNI002', nama: 'Praka Andi Wijaya', email: 'andi@combat.mil.id', pangkat: 'Praka', satuan: 'Yonif 1/R', jabatan: 'Anggota' },
    { nrp: 'TNI003', nama: 'Kopda Rudi Hartono', email: 'rudi@combat.mil.id', pangkat: 'Kopda', satuan: 'Yonif 2/R', jabatan: 'Wakasie' },
  ];

  const defaultPassword = await bcrypt.hash('prajurit123', 10);

  for (const data of prajuritData) {
    const { pangkat, satuan, jabatan, ...userData } = data;
    const user = await prisma.user.upsert({
      where: { nrp: userData.nrp },
      update: {},
      create: { ...userData, password: defaultPassword, role: 'PRAJURIT' },
    });

    await prisma.prajurit.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id, pangkat, satuan, jabatan },
    });

    console.log(`✅ Prajurit created: ${user.nrp} - ${user.nama}`);
  }

  console.log('✅ Seeding completed!');
  console.log('');
  console.log('Default credentials:');
  console.log('  Admin: NRP=ADMIN001, password=admin123456');
  console.log('  Prajurit: NRP=TNI001/TNI002/TNI003, password=prajurit123');
}

main()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
