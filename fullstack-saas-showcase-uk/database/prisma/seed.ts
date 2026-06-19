import { PrismaClient } from '@prisma/client';
import { UserRole } from '../../common/enums';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const passwordHash = await bcrypt.hash('Password123!', 12);

  const acme = await prisma.organization.upsert({
    where: { slug: 'acme-analytics' },
    update: {},
    create: {
      slug: 'acme-analytics',
      name: 'Acme Analytics Ltd',
    },
  });

  const northwind = await prisma.organization.upsert({
    where: { slug: 'northwind-data' },
    update: {},
    create: {
      slug: 'northwind-data',
      name: 'Northwind Data Services',
    },
  });

  await prisma.user.upsert({
    where: { email: 'super@showcase.uk' },
    update: {},
    create: {
      email: 'super@showcase.uk',
      passwordHash,
      firstName: 'Sarah',
      lastName: 'Superadmin',
      role: UserRole.SUPER_ADMIN,
    },
  });

  const orgAdmin = await prisma.user.upsert({
    where: { email: 'admin@acme.uk' },
    update: {},
    create: {
      email: 'admin@acme.uk',
      passwordHash,
      firstName: 'Oliver',
      lastName: 'Orgadmin',
      role: UserRole.ORG_ADMIN,
      organizationId: acme.id,
    },
  });

  const dataManager = await prisma.user.upsert({
    where: { email: 'data@acme.uk' },
    update: {},
    create: {
      email: 'data@acme.uk',
      passwordHash,
      firstName: 'Diana',
      lastName: 'Datamanager',
      role: UserRole.DATA_MANAGER,
      organizationId: acme.id,
    },
  });

  await prisma.user.upsert({
    where: { email: 'viewer@acme.uk' },
    update: {},
    create: {
      email: 'viewer@acme.uk',
      passwordHash,
      firstName: 'Victor',
      lastName: 'Viewer',
      role: UserRole.VIEWER,
      organizationId: acme.id,
    },
  });

  await prisma.user.upsert({
    where: { email: 'admin@northwind.uk' },
    update: {},
    create: {
      email: 'admin@northwind.uk',
      passwordHash,
      firstName: 'Nina',
      lastName: 'Northadmin',
      role: UserRole.ORG_ADMIN,
      organizationId: northwind.id,
    },
  });

  const datasets = [
    {
      name: 'Customer Transactions Q1',
      slug: 'customer-transactions-q1',
      description: 'Aggregated customer transaction records for Q1 reporting',
      recordCount: 45200,
      tags: JSON.stringify(['finance', 'quarterly']),
      organizationId: acme.id,
      ownerId: dataManager.id,
    },
    {
      name: 'Product Inventory Snapshot',
      slug: 'product-inventory',
      description: 'Daily inventory levels across all warehouses',
      recordCount: 12800,
      tags: JSON.stringify(['inventory', 'operations']),
      organizationId: acme.id,
      ownerId: dataManager.id,
    },
    {
      name: 'Northwind Sales Pipeline',
      slug: 'sales-pipeline',
      description: 'CRM pipeline data for enterprise accounts',
      recordCount: 3400,
      tags: JSON.stringify(['sales', 'crm']),
      organizationId: northwind.id,
      ownerId: orgAdmin.id,
    },
  ];

  for (const dataset of datasets) {
    await prisma.dataset.upsert({
      where: {
        organizationId_slug: {
          organizationId: dataset.organizationId,
          slug: dataset.slug,
        },
      },
      update: {},
      create: dataset,
    });
  }

  console.log('Seed completed successfully');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
