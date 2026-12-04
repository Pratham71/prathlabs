import type { Metadata } from "next";
import type { ComponentType } from "react";
import Link from "next/link";
import { ViewTransition } from "react";
import { notFound } from "next/navigation";
import { ManPage, Section } from "@/components/Man";
import { StatusMark } from "@/components/StatusMark";
import { DitherImage } from "@/components/DitherImage";
import { Snippet } from "@/components/Snippet";
import { TextFigure } from "@/components/TextFigure";
import { Versions, type Stat } from "@/components/Versions";
import { getProject, projects, type Project } from "@/content/projects";
import { site } from "@/content/site";
import { ldJson, projectLd } from "@/lib/seo";
import { getRepo } from "@/lib/repo";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const p = getProject((await params).slug);
  return p
    ? {
        title: p.name,
        description: `${p.name}: ${p.summary}.`,
        alternates: { canonical: `/projects/${p.slug}` },
      }
    : {};
}

// `backticks` in a data note become <code>, like markdown would.
function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split("`").map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))}
    </>
  );
}

// Live numbers from GitHub first (each only if its call worked), then the project's own sourced facts.
async function stats(p: Project): Promise<{ cells: Stat[]; languages?: { name: string; share: number }[] }> {
  const live = await getRepo(p.repo);
  const cells: Stat[] = [];
  if (live.release) cells.push({ label: "release", value: live.release.tag, note: live.release.date });
  if (live.commits !== undefined) cells.push({ label: "commits", value: live.commits, note: "on main" });
  if (live.lastCommit) cells.push({ label: "last commit", value: live.lastCommit });
  return { cells: [...cells, ...(p.facts ?? [])], languages: live.languages };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  const { default: Body } = await import(`@/content/projects/${slug}.mdx`);
  // EXAMPLES is optional: <slug>.examples.mdx, if the project has one
  const Examples: ComponentType | null = await import(`@/content/projects/${slug}.examples.mdx`)
    .then((m: { default: ComponentType }) => m.default)
    .catch(() => null);
  const { cells, languages } = await stats(p);
  const diagrams = p.diagrams ?? [];

  return (
    <ManPage
      title={p.title}
      section={p.section}
      footLeft={site.handle}
      footMid={p.lang}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: ldJson(projectLd(p)) }}
      />
      <Section name="NAME" plain>
        <h1 className="project-name">
          <ViewTransition name={`project-${p.slug}`} share="morph">
            <span className="project-ref">{p.name}</span>
          </ViewTransition>{" "}
          <span className="muted">— {p.summary}</span>
        </h1>
      </Section>
      <Section name="STATUS">
        <StatusMark kind={p.status} />
      </Section>
      {p.install && (
        <Section name="SYNOPSIS">
          <Snippet tabs={p.install.tabs} label={`install ${p.name}`} />
          {p.install.note && (
            <p className="snippet-note muted">
              <Inline text={p.install.note} />
            </p>
          )}
        </Section>
      )}
      <Section name="DESCRIPTION">
        <div className="man-body">
          <Body />
        </div>
      </Section>
      {Examples && (
        <Section name="EXAMPLES">
          <div className="man-body">
            <Examples />
          </div>
        </Section>
      )}
      {(p.images.length > 0 || diagrams.length > 0) && (
        <Section name="FIGURES">
          <div className="figures">
            {p.images.map((im, i) => (
              <figure key={im.src}>
                <DitherImage
                  src={im.src}
                  alt={im.alt}
                  width={im.width}
                  height={im.height}
                />
                <figcaption>
                  <span className="muted">fig.{i + 1}</span> {im.caption}
                </figcaption>
              </figure>
            ))}
            {diagrams.map((d, i) => (
              <TextFigure key={d.caption} text={d.text} alt={d.alt} caption={d.caption} n={p.images.length + i + 1} />
            ))}
          </div>
        </Section>
      )}
      {(cells.length > 0 || (languages?.length ?? 0) > 0) && (
        <Section name="VERSIONS">
          <Versions stats={cells} languages={languages} slug={p.slug} />
        </Section>
      )}
      <Section name="STACK">
        <ul className="chips">
          {p.stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </Section>
      <Section name="SEE ALSO">
        <ul className="see-also">
          <li>
            <a href={p.repo} target="_blank" rel="noopener noreferrer">source(1)</a>
          </li>
          {p.links?.map((l) => (
            <li key={l.href}>
              <a href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>
            </li>
          ))}
          <li>
            <Link href="/" transitionTypes={["nav-back"]}>
              pratham(1)
            </Link>
          </li>
        </ul>
      </Section>
    </ManPage>
  );
}
