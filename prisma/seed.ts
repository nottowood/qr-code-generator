import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.menuItem.deleteMany();

  const menus = [
    { name: "เอสเพรสโซ่ (ร้อน)", price: 50, category: "ร้อน" },
    { name: "เอสเพรสโซ่ (เย็น)", price: 60, category: "เย็น" },
    { name: "อเมริกาโน่ (ร้อน)", price: 55, category: "ร้อน" },
    { name: "อเมริกาโน่ (เย็น)", price: 65, category: "เย็น" },
    { name: "ลาเต้ (ร้อน)", price: 60, category: "ร้อน" },
    { name: "ลาเต้ (เย็น)", price: 70, category: "เย็น" },
    { name: "คาปูชิโน่ (ร้อน)", price: 60, category: "ร้อน" },
    { name: "คาปูชิโน่ (เย็น)", price: 70, category: "เย็น" },
    { name: "มอคค่า (ร้อน)", price: 65, category: "ร้อน" },
    { name: "มอคค่า (เย็น)", price: 75, category: "เย็น" },
    { name: "ชาเขียวลาเต้ (ร้อน)", price: 60, category: "ร้อน" },
    { name: "ชาเขียวลาเต้ (เย็น)", price: 70, category: "เย็น" },
    { name: "โกโก้ (ร้อน)", price: 55, category: "ร้อน" },
    { name: "โกโก้ (เย็น)", price: 65, category: "เย็น" },
    { name: "ชาไทย (เย็น)", price: 55, category: "เย็น" },
    { name: "น้ำส้มคั้นสด", price: 60, category: "เย็น" },
  ];

  for (const menu of menus) {
    await prisma.menuItem.create({ data: menu });
  }

  console.log("✅ เพิ่มเมนูตัวอย่างเรียบร้อย");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
