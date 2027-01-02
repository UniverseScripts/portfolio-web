import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Page } from "@/components/tower/Page";
import { To } from "@/components/tower/To";
import { CertificateViewer } from "@/components/ui/CertificateViewer";
import { ABOUT } from "@/content/addresses";
import { certificateDate, certificateRegistry, credentialNoun, schoolOrder } from "@/content/certifications";
import { previewSizes } from "@/content/certifications/previews";
import { PICTURES } from "@/content/tower-pictures";
import "../../inside.css";
import "./certificate.css";

const room = {
  "--school": `url(${PICTURES.school.src})`,
  "--tablet": `url(${PICTURES.tablet.src})`,
  "--binding": `url(${PICTURES.binding.src})`,
} as CSSProperties;

export function generateStaticParams() {
  return schoolOrder.map(({ id }) => ({ slug: id }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const cert = certificateRegistry[(await params).slug];
  if (!cert) return {};
  const noun = credentialNoun[cert.kind];
  const suffix = cert.title.toLowerCase().includes(noun) ? "" : ` — ${noun}`;
  const description = `${cert.title}${suffix}, from ${cert.authority}, ${cert.date}.`;
  return {
    title: { absolute: `${cert.title} — ${cert.authority} · Yoshio Nomura` },
    description,
    openGraph: { title: `${cert.title} · Yoshio Nomura`, description },
    robots: null,
  };
}

function verificationLabel(url: string) {
  switch (new URL(url).hostname) {
    case "www.credly.com": return "View badge on Credly";
    case "courses.edx.org": return "Verify on edX";
    default: return "Verify with the issuer";
  }
}

function Browse({ index }: { index: number }) {
  const count = schoolOrder.length;
  const previous = schoolOrder[(index + count - 1) % count];
  const next = schoolOrder[(index + 1) % count];
  return (
    <nav className="browse" aria-label="Certificates">
      <To href={`${ABOUT}#certificates`}><span aria-hidden="true">←</span> All certificates</To>
      <div>
        <To href={`/certificates/${previous.id}/`} aria-label={`Previous certificate, ${previous.title}`}>
          <span aria-hidden="true">←</span><span className="direction"> Previous</span>
        </To>
        <span className="position">{index + 1} of {count}</span>
        <To href={`/certificates/${next.id}/`} aria-label={`Next certificate, ${next.title}`}>
          <span className="direction">Next </span><span aria-hidden="true">→</span>
        </To>
      </div>
    </nav>
  );
}

export default async function CertificatePage({ params }: PageProps) {
  const cert = certificateRegistry[(await params).slug];
  if (!cert) notFound();
  const kind = credentialNoun[cert.kind];
  return (
    <Page className="certificate" style={room}>
      <div className="school-desk">
        <Browse index={schoolOrder.indexOf(cert)} />
        <article className="tabula" aria-labelledby="certificate-title">
          <div className="record leaf">
            <h1 id="certificate-title">{cert.title}</h1>
            <dl>
              <div><dt>Issued by</dt><dd>{cert.authority}</dd></div>
              <div><dt>Kind</dt><dd>{kind.charAt(0).toUpperCase() + kind.slice(1)}</dd></div>
              <div><dt>Date issued</dt><dd><time dateTime={cert.date}>{certificateDate(cert.date)}</time></dd></div>
              {cert.note && <div><dt>Detail</dt><dd>{cert.note}</dd></div>}
            </dl>
            {cert.verificationUrl && (
              <To className="verify" href={cert.verificationUrl} target="_blank" rel="noopener noreferrer">
                {verificationLabel(cert.verificationUrl)} <span aria-hidden="true">↗</span>
              </To>
            )}
          </div>
          <CertificateViewer cert={cert} size={previewSizes[cert.id]} />
        </article>
      </div>
    </Page>
  );
}
