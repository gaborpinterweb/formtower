import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getProjectsWithForms } from "@/lib/db/queries";
import { getAppBaseUrl } from "@/lib/env";
import { createFormAction, createProjectAction } from "@/app/(app)/projects/actions";

export const dynamic = "force-dynamic";

type ProjectsPageProps = {
  searchParams?: Promise<{ error?: string; success?: string }>;
};

export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const params = (await searchParams) ?? {};
  const projects = await getProjectsWithForms();
  const appBaseUrl = getAppBaseUrl().replace(/\/$/, "");

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Create project</CardTitle>
          <CardDescription>A project represents one client website.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={createProjectAction} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Project name</Label>
              <Input id="name" name="name" required placeholder="Acme Ltd" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description (optional)</Label>
              <Input id="description" name="description" placeholder="Marketing website forms" />
            </div>

            <div className="md:col-span-2">
              <Button type="submit">Create Project</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {params.error ? <p className="text-sm text-red-600">{params.error}</p> : null}
      {params.success ? <p className="text-sm text-emerald-600">{params.success}</p> : null}

      <div className="space-y-4">
        {projects.length ? (
          projects.map((project) => (
            <Card key={project.id}>
              <CardHeader>
                <CardTitle>{project.name}</CardTitle>
                <CardDescription>
                  {project.description || "No description"} · {project.forms.length} forms
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                {project.forms.length ? (
                  <div className="space-y-3">
                    {project.forms.map((form) => (
                      <div key={form.id} className="rounded-md border border-zinc-200 p-3 text-sm">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-medium">{form.name}</p>
                          <p className="text-xs text-zinc-500">{form.submissionCount} submissions</p>
                        </div>
                        <p className="mt-1 break-all text-xs text-zinc-600">
                          Endpoint: {appBaseUrl}/api/forms/{form.token}
                        </p>
                        <p className="mt-1 text-xs text-zinc-500">
                          Domains: {form.domainCount} · Recipients: {form.recipientCount}
                        </p>
                        {form.successRedirect ? (
                          <p className="mt-1 break-all text-xs text-zinc-500">
                            Redirect: {form.successRedirect}
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-zinc-500">No forms yet.</p>
                )}

                <div className="rounded-md border border-zinc-200 p-4">
                  <h3 className="mb-3 text-sm font-semibold">Create form for {project.name}</h3>
                  <form action={createFormAction} className="space-y-3">
                    <input type="hidden" name="projectId" value={project.id} />

                    <div className="space-y-2">
                      <Label htmlFor={`name-${project.id}`}>Form name</Label>
                      <Input id={`name-${project.id}`} name="name" required placeholder="Contact" />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor={`domains-${project.id}`}>Allowed domains</Label>
                      <Textarea
                        id={`domains-${project.id}`}
                        name="allowedDomainsRaw"
                        required
                        placeholder={`example.com\nwww.example.com`}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor={`recipients-${project.id}`}>Recipients</Label>
                      <Textarea
                        id={`recipients-${project.id}`}
                        name="recipientsRaw"
                        required
                        placeholder={`hello@example.com\nsupport@example.com`}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor={`success-${project.id}`}>Success redirect URL (optional)</Label>
                      <Input
                        id={`success-${project.id}`}
                        name="successRedirect"
                        type="url"
                        placeholder="https://example.com/thank-you"
                      />
                    </div>

                    <Button type="submit">Create Form</Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="py-6">
              <p className="text-sm text-zinc-500">
                Create your first project to start adding forms.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
