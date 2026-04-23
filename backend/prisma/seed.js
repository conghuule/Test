import { PrismaClient, DayOfWeek } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.classRegistration.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.class.deleteMany();
  await prisma.student.deleteMany();
  await prisma.parent.deleteMany();

  const parent1 = await prisma.parent.create({
    data: {
      name: "Nguyen Van A",
      phone: "0900000001",
      email: "parent1@example.com"
    }
  });

  const parent2 = await prisma.parent.create({
    data: {
      name: "Tran Thi B",
      phone: "0900000002",
      email: "parent2@example.com"
    }
  });

  const student1 = await prisma.student.create({
    data: {
      name: "Nguyen Minh Khang",
      dob: new Date("2015-03-10"),
      gender: "male",
      currentGrade: "Grade 5",
      parentId: parent1.id
    }
  });

  const student2 = await prisma.student.create({
    data: {
      name: "Nguyen Ha My",
      dob: new Date("2014-11-25"),
      gender: "female",
      currentGrade: "Grade 6",
      parentId: parent1.id
    }
  });

  const student3 = await prisma.student.create({
    data: {
      name: "Tran Bao Long",
      dob: new Date("2016-06-01"),
      gender: "male",
      currentGrade: "Grade 4",
      parentId: parent2.id
    }
  });

  await prisma.class.createMany({
    data: [
      {
        name: "Math Foundation",
        subject: "Math",
        dayOfWeek: DayOfWeek.MONDAY,
        timeSlot: "18:00-19:30",
        teacherName: "Teacher Linh",
        maxStudents: 20
      },
      {
        name: "English Speaking",
        subject: "English",
        dayOfWeek: DayOfWeek.WEDNESDAY,
        timeSlot: "18:00-19:30",
        teacherName: "Teacher Nam",
        maxStudents: 15
      },
      {
        name: "Science Discovery",
        subject: "Science",
        dayOfWeek: DayOfWeek.FRIDAY,
        timeSlot: "19:00-20:30",
        teacherName: "Teacher Hoa",
        maxStudents: 18
      }
    ]
  });

  await prisma.subscription.createMany({
    data: [
      {
        studentId: student1.id,
        packageName: "Starter 12",
        startDate: new Date("2026-01-01"),
        endDate: new Date("2026-12-31"),
        totalSessions: 12,
        usedSessions: 0
      },
      {
        studentId: student2.id,
        packageName: "Starter 8",
        startDate: new Date("2026-01-01"),
        endDate: new Date("2026-10-31"),
        totalSessions: 8,
        usedSessions: 2
      },
      {
        studentId: student3.id,
        packageName: "Starter 10",
        startDate: new Date("2026-02-01"),
        endDate: new Date("2026-11-30"),
        totalSessions: 10,
        usedSessions: 1
      }
    ]
  });

  console.log("Seed data inserted.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
