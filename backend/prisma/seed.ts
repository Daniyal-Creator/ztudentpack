import { PrismaClient, Role, TaskStatus, Priority, ProjectStatus, ActivityType } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Start seeding...')

  // Create user
  const hashedPassword = await bcrypt.hash('password123', 10)
  const user = await prisma.user.upsert({
    where: { email: 'ztrenggono@gmail.com' },
    update: {},
    create: {
      email: 'ztrenggono@gmail.com',
      name: 'Zaki Trenggono',
      password: hashedPassword,
      image: 'https://ui-avatars.com/api/?name=Zaki+Trenggono&background=0d8abc&color=fff',
    },
  })

  console.log('Created user:', user)

  // Create team
  const team = await prisma.team.create({
    data: {
      name: 'Tim Pengembangan',
      description: 'Tim pengembangan produk utama',
    },
  })

  console.log('Created team:', team)

  // Add user as team owner
  const teamMember = await prisma.teamMember.create({
    data: {
      userId: user.id,
      teamId: team.id,
      role: Role.OWNER,
    },
  })

  console.log('Created team member:', teamMember)

  // Create projects
  const project1 = await prisma.project.create({
    data: {
      title: 'Aplikasi Manajemen Tugas',
      description: 'Pengembangan aplikasi manajemen tugas dengan fitur kolaborasi tim',
      status: ProjectStatus.ACTIVE,
      dueDate: new Date('2024-03-31'),
      creatorId: user.id,
      teamId: team.id,
    },
  })

  const project2 = await prisma.project.create({
    data: {
      title: 'Redesign Website',
      description: 'Redesign website perusahaan dengan tampilan modern',
      status: ProjectStatus.ACTIVE,
      dueDate: new Date('2024-02-28'),
      creatorId: user.id,
      teamId: team.id,
    },
  })

  console.log('Created projects:', { project1, project2 })

  // Create tasks for project 1
  const task1 = await prisma.task.create({
    data: {
      title: 'Setup Database Schema',
      description: 'Mendesain dan mengimplementasikan schema database untuk aplikasi',
      status: TaskStatus.COMPLETED,
      priority: Priority.HIGH,
      dueDate: new Date('2024-01-15'),
      creatorId: user.id,
      assigneeId: user.id,
      projectId: project1.id,
      teamId: team.id,
    },
  })

  const task2 = await prisma.task.create({
    data: {
      title: 'Implementasi Authentication',
      description: 'Membuat sistem login dan registrasi user',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.HIGH,
      dueDate: new Date('2024-01-20'),
      creatorId: user.id,
      assigneeId: user.id,
      projectId: project1.id,
      teamId: team.id,
    },
  })

  const task3 = await prisma.task.create({
    data: {
      title: 'Buat UI Dashboard',
      description: 'Mendesain dan mengimplementasikan dashboard utama',
      status: TaskStatus.TODO,
      priority: Priority.MEDIUM,
      dueDate: new Date('2024-01-25'),
      creatorId: user.id,
      assigneeId: user.id,
      projectId: project1.id,
      teamId: team.id,
    },
  })

  // Create tasks for project 2
  const task4 = await prisma.task.create({
    data: {
      title: 'Research Design Trend',
      description: 'Mencari trend design terbaru untuk website',
      status: TaskStatus.TODO,
      priority: Priority.LOW,
      dueDate: new Date('2024-01-18'),
      creatorId: user.id,
      assigneeId: user.id,
      projectId: project2.id,
      teamId: team.id,
    },
  })

  const task5 = await prisma.task.create({
    data: {
      title: 'Buat Mockup Homepage',
      description: 'Mendesain mockup untuk halaman utama',
      status: TaskStatus.TODO,
      priority: Priority.MEDIUM,
      dueDate: new Date('2024-01-22'),
      creatorId: user.id,
      assigneeId: user.id,
      projectId: project2.id,
      teamId: team.id,
    },
  })

  // Create some standalone tasks
  const task6 = await prisma.task.create({
    data: {
      title: 'Meeting Review Sprint',
      description: 'Meeting review sprint mingguan',
      status: TaskStatus.TODO,
      priority: Priority.MEDIUM,
      dueDate: new Date('2024-01-12'),
      creatorId: user.id,
      assigneeId: user.id,
      teamId: team.id,
      isRecurring: true,
      recurringPattern: 'weekly',
      recurringEndDate: new Date('2024-12-31'),
    },
  })

  console.log('Created tasks:', { task1, task2, task3, task4, task5, task6 })

  // Create activities
  await prisma.activity.createMany({
    data: [
      {
        action: ActivityType.PROJECT_CREATED,
        description: `Membuat project "${project1.title}"`,
        userId: user.id,
        projectId: project1.id,
        teamId: team.id,
      },
      {
        action: ActivityType.PROJECT_CREATED,
        description: `Membuat project "${project2.title}"`,
        userId: user.id,
        projectId: project2.id,
        teamId: team.id,
      },
      {
        action: ActivityType.TEAM_CREATED,
        description: `Membuat tim "${team.name}"`,
        userId: user.id,
        teamId: team.id,
      },
      {
        action: ActivityType.TASK_CREATED,
        description: `Membuat task "${task1.title}"`,
        userId: user.id,
        taskId: task1.id,
        projectId: project1.id,
        teamId: team.id,
      },
      {
        action: ActivityType.TASK_COMPLETED,
        description: `Menyelesaikan task "${task1.title}"`,
        userId: user.id,
        taskId: task1.id,
        projectId: project1.id,
        teamId: team.id,
      },
      {
        action: ActivityType.TASK_CREATED,
        description: `Membuat task "${task2.title}"`,
        userId: user.id,
        taskId: task2.id,
        projectId: project1.id,
        teamId: team.id,
      },
      {
        action: ActivityType.TASK_ASSIGNED,
        description: `Menugaskan task "${task2.title}" kepada diri sendiri`,
        userId: user.id,
        taskId: task2.id,
        projectId: project1.id,
        teamId: team.id,
      },
    ],
  })

  console.log('Created activities')

  // Create some notifications
  await prisma.notification.createMany({
    data: [
      {
        title: 'Task Akan Datang',
        message: `Task "${task2.title}" akan jatuh tempo dalam 3 hari`,
        type: 'DEADLINE_REMINDER',
        userId: user.id,
      },
      {
        title: 'Task Ditugaskan',
        message: `Anda ditugaskan untuk task "${task3.title}"`,
        type: 'TASK_ASSIGNED',
        userId: user.id,
      },
    ],
  })

  console.log('Created notifications')

  console.log('Seeding finished.')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })