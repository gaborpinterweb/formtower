import { desc, eq, sql } from "drizzle-orm";

import { db } from "@/lib/db/client";
import { ensureDatabase } from "@/lib/db/bootstrap";
import {
  forms,
  formAllowedDomains,
  formRecipients,
  projects,
  providers,
  submissions,
  users,
} from "@/lib/db/schema";

export async function getSingleUser() {
  await ensureDatabase();
  const [user] = await db.select().from(users).limit(1);
  return user ?? null;
}

export async function getUserByEmail(email: string) {
  await ensureDatabase();
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return user ?? null;
}

export async function getProvider() {
  await ensureDatabase();
  const [provider] = await db.select().from(providers).limit(1);
  return provider ?? null;
}

export async function getDashboardStats() {
  await ensureDatabase();

  const [projectCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(projects);

  const [formCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(forms);

  const [submissionCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(submissions);

  const recentSubmissions = await db
    .select({
      id: submissions.id,
      createdAt: submissions.createdAt,
      status: submissions.status,
      error: submissions.error,
      projectName: projects.name,
      formName: forms.name,
    })
    .from(submissions)
    .innerJoin(forms, eq(forms.id, submissions.formId))
    .innerJoin(projects, eq(projects.id, forms.projectId))
    .orderBy(desc(submissions.createdAt))
    .limit(10);

  const projectsWithCounts = await db
    .select({
      projectId: projects.id,
      name: projects.name,
      submissionCount: sql<number>`count(${submissions.id})::int`,
    })
    .from(projects)
    .leftJoin(forms, eq(forms.projectId, projects.id))
    .leftJoin(submissions, eq(submissions.formId, forms.id))
    .groupBy(projects.id)
    .orderBy(projects.name);

  return {
    projectCount: Number(projectCount?.count ?? 0),
    formCount: Number(formCount?.count ?? 0),
    submissionCount: Number(submissionCount?.count ?? 0),
    recentSubmissions,
    projectsWithCounts,
  };
}

export type ProjectWithForms = {
  id: string;
  name: string;
  description: string | null;
  createdAt: Date;
  forms: Array<{
    id: string;
    name: string;
    token: string;
    successRedirect: string | null;
    createdAt: Date;
    recipientCount: number;
    domainCount: number;
    submissionCount: number;
  }>;
};

export async function getProjectsWithForms(): Promise<ProjectWithForms[]> {
  await ensureDatabase();
  const projectRows = await db.select().from(projects).orderBy(desc(projects.createdAt));
  if (!projectRows.length) {
    return [];
  }

  const formRows = await db.select().from(forms).orderBy(desc(forms.createdAt));

  const recipientCounts = await db
    .select({
      formId: formRecipients.formId,
      count: sql<number>`count(*)::int`,
    })
    .from(formRecipients)
    .groupBy(formRecipients.formId);

  const domainCounts = await db
    .select({
      formId: formAllowedDomains.formId,
      count: sql<number>`count(*)::int`,
    })
    .from(formAllowedDomains)
    .groupBy(formAllowedDomains.formId);

  const submissionCounts = await db
    .select({
      formId: submissions.formId,
      count: sql<number>`count(*)::int`,
    })
    .from(submissions)
    .groupBy(submissions.formId);

  const recipientMap = new Map(recipientCounts.map((row) => [row.formId, row.count]));
  const domainMap = new Map(domainCounts.map((row) => [row.formId, row.count]));
  const submissionMap = new Map(submissionCounts.map((row) => [row.formId, row.count]));

  return projectRows.map((project) => {
    const formsInProject = formRows
      .filter((form) => form.projectId === project.id)
      .map((form) => ({
        id: form.id,
        name: form.name,
        token: form.token,
        successRedirect: form.successRedirect,
        createdAt: form.createdAt,
        recipientCount: Number(recipientMap.get(form.id) ?? 0),
        domainCount: Number(domainMap.get(form.id) ?? 0),
        submissionCount: Number(submissionMap.get(form.id) ?? 0),
      }));

    return {
      id: project.id,
      name: project.name,
      description: project.description,
      createdAt: project.createdAt,
      forms: formsInProject,
    };
  });
}
