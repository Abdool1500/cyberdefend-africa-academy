import { Document, Page, View, Text, Image, StyleSheet, Font } from "@react-pdf/renderer";

Font.register({
  family: "Helvetica-Oblique",
  fonts: [{ src: "Helvetica-Oblique" }],
});

const styles = StyleSheet.create({
  page: {
    padding: 48,
    fontFamily: "Helvetica",
    fontSize: 11,
    color: "#0f172a",
  },
  headerBar: {
    height: 6,
    backgroundColor: "#22d3ee",
    marginBottom: 24,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 32,
  },
  institution: {
    fontSize: 16,
    fontWeight: 700,
    color: "#0f172a",
  },
  tagline: {
    fontSize: 9,
    color: "#475569",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  date: {
    fontSize: 10,
    color: "#475569",
  },
  title: {
    fontSize: 20,
    fontWeight: 700,
    marginBottom: 16,
    color: "#0f172a",
  },
  paragraph: {
    marginBottom: 12,
    lineHeight: 1.6,
    color: "#1e293b",
  },
  infoBox: {
    marginTop: 12,
    marginBottom: 20,
    padding: 16,
    backgroundColor: "#f1f5f9",
    borderRadius: 6,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  infoLabel: {
    color: "#475569",
  },
  infoValue: {
    fontWeight: 700,
  },
  footer: {
    marginTop: 48,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  qr: {
    width: 72,
    height: 72,
  },
  qrCaption: {
    marginTop: 4,
    fontSize: 7,
    color: "#64748b",
    width: 90,
  },
  signatureBlock: {
    alignItems: "center",
  },
  signatureName: {
    fontSize: 16,
    marginBottom: 4,
    fontStyle: "italic",
  },
  signatureLine: {
    width: 180,
    borderTopWidth: 1,
    borderTopColor: "#94a3b8",
    marginBottom: 4,
  },
  signatureTitle: {
    fontSize: 9,
    color: "#475569",
  },
});

export type AdmissionLetterData = {
  studentName: string;
  program: string;
  semester: string;
  registeredAt: string;
  verificationCode: string;
  qrDataUrl: string;
};

export function AdmissionLetterDocument({ data }: { data: AdmissionLetterData }) {
  const issuedDate = new Date().toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <Document title={`Admission Letter - ${data.studentName}`}>
      <Page size="A4" style={styles.page}>
        <View style={styles.headerBar} />
        <View style={styles.header}>
          <View>
            <Text style={styles.institution}>CyberDefend Africa Academy</Text>
            <Text style={styles.tagline}>Professional Cybersecurity Training</Text>
          </View>
          <Text style={styles.date}>{issuedDate}</Text>
        </View>

        <Text style={styles.title}>Letter of Admission</Text>

        <Text style={styles.paragraph}>Dear {data.studentName},</Text>
        <Text style={styles.paragraph}>
          Congratulations! We are pleased to confirm your admission to the {data.program} program at
          CyberDefend Africa Academy for the {data.semester} cohort. This letter serves as official
          confirmation of your enrollment and your standing as a registered student of the Academy.
        </Text>
        <Text style={styles.paragraph}>
          We look forward to supporting you through hands-on labs, live mentorship, and career-focused
          certification as you build your career in cybersecurity.
        </Text>

        <View style={styles.infoBox}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Student Name</Text>
            <Text style={styles.infoValue}>{data.studentName}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Program</Text>
            <Text style={styles.infoValue}>{data.program}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Cohort</Text>
            <Text style={styles.infoValue}>{data.semester}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Registered On</Text>
            <Text style={styles.infoValue}>{data.registeredAt}</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <View>
            {/* eslint-disable-next-line jsx-a11y/alt-text -- react-pdf's Image has no alt prop */}
            <Image src={data.qrDataUrl} style={styles.qr} />
            <Text style={styles.qrCaption}>Scan to verify · {data.verificationCode}</Text>
          </View>
          <View style={styles.signatureBlock}>
            <Text style={styles.signatureName}>Abdulhakeem Umar</Text>
            <View style={styles.signatureLine} />
            <Text style={styles.signatureTitle}>Founder &amp; Director</Text>
            <Text style={styles.signatureTitle}>Certified AI Security Engineer (CAISE)</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}
