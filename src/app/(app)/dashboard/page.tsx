import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getDashboardStats } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Projects</CardDescription>
            <CardTitle>{stats.projectCount}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Forms</CardDescription>
            <CardTitle>{stats.formCount}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Total submissions</CardDescription>
            <CardTitle>{stats.submissionCount}</CardTitle>
          </CardHeader>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Projects</CardTitle>
            <CardDescription>Submission count by project.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.projectsWithCounts.length ? (
              stats.projectsWithCounts.map((project) => (
                <div
                  key={project.projectId}
                  className="flex items-center justify-between rounded-md border border-zinc-200 px-3 py-2"
                >
                  <span className="text-sm font-medium">{project.name}</span>
                  <span className="text-sm text-zinc-600">{project.submissionCount} submissions</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-zinc-500">No projects yet.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent submissions</CardTitle>
            <CardDescription>Latest inbound form submissions.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.recentSubmissions.length ? (
              stats.recentSubmissions.map((submission) => (
                <div key={submission.id} className="rounded-md border border-zinc-200 p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">
                      {submission.projectName} / {submission.formName}
                    </p>
                    <Badge variant={submission.status === "success" ? "success" : "error"}>
                      {submission.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-zinc-500">{formatDate(submission.createdAt)}</p>
                  {submission.error ? (
                    <p className="mt-1 text-xs text-red-600">{submission.error}</p>
                  ) : null}
                </div>
              ))
            ) : (
              <p className="text-sm text-zinc-500">No submissions yet.</p>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
