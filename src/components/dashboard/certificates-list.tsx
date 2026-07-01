import { Award, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Certificate } from "@/types/database";

export function CertificatesList({ certificates }: { certificates: Certificate[] }) {
  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-6">
      <div className="flex items-center gap-2">
        <Award className="h-5 w-5 text-cyan-400" />
        <h2 className="font-heading text-base font-semibold">Certificates</h2>
      </div>
      {certificates.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          You haven&apos;t earned any certificates yet — complete a program to unlock one.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {certificates.map((cert) => (
            <li key={cert.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 p-4">
              <div>
                <p className="text-sm font-medium">{cert.title}</p>
                <p className="text-xs text-muted-foreground">
                  Issued {new Date(cert.issued_at).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}
                  {" · "}
                  {cert.verification_code}
                </p>
              </div>
              {cert.certificate_url && (
                <Button asChild size="sm" variant="outline" className="border-white/15 shrink-0">
                  <a href={cert.certificate_url} target="_blank" rel="noreferrer noopener">
                    <Download className="h-4 w-4" /> Download
                  </a>
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
