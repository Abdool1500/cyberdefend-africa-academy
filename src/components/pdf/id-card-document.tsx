import { Document, Page, View, Text, Image, StyleSheet } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: {
    padding: 0,
  },
  card: {
    width: 243,
    height: 153,
    padding: 12,
    fontFamily: "Helvetica",
    backgroundColor: "#0b1220",
    color: "#f8fafc",
  },
  headerBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  institution: {
    fontSize: 8,
    fontWeight: 700,
    color: "#22d3ee",
  },
  role: {
    fontSize: 6,
    color: "#94a3b8",
    letterSpacing: 0.5,
  },
  body: {
    flexDirection: "row",
    gap: 10,
  },
  photo: {
    width: 54,
    height: 54,
    borderRadius: 4,
    objectFit: "cover",
  },
  photoFallback: {
    width: 54,
    height: 54,
    borderRadius: 4,
    backgroundColor: "#155e75",
    alignItems: "center",
    justifyContent: "center",
  },
  photoFallbackText: {
    fontSize: 16,
    fontWeight: 700,
    color: "#e0f2fe",
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 11,
    fontWeight: 700,
    marginBottom: 4,
  },
  infoLine: {
    flexDirection: "row",
    fontSize: 7,
    marginBottom: 2,
  },
  infoLabel: {
    color: "#94a3b8",
    width: 52,
  },
  infoValue: {
    color: "#f8fafc",
    fontWeight: 700,
  },
  footer: {
    marginTop: 10,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  barcode: {
    width: 130,
    height: 28,
  },
  qr: {
    width: 40,
    height: 40,
  },
});

export type IdCardData = {
  studentName: string;
  studentId: string;
  course: string;
  validThrough: string;
  photoUrl: string | null;
  qrDataUrl: string;
  barcodeDataUrl: string;
};

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

export function IdCardDocument({ data }: { data: IdCardData }) {
  return (
    <Document title={`Student ID - ${data.studentName}`}>
      <Page size={[243, 153]} style={styles.page}>
        <View style={styles.card}>
          <View style={styles.headerBar}>
            <Text style={styles.institution}>CyberDefend Africa Academy</Text>
            <Text style={styles.role}>STUDENT ID</Text>
          </View>

          <View style={styles.body}>
            {data.photoUrl ? (
              // eslint-disable-next-line jsx-a11y/alt-text -- react-pdf's Image has no alt prop
              <Image src={data.photoUrl} style={styles.photo} />
            ) : (
              <View style={styles.photoFallback}>
                <Text style={styles.photoFallbackText}>{initials(data.studentName)}</Text>
              </View>
            )}
            <View style={styles.info}>
              <Text style={styles.name}>{data.studentName}</Text>
              <View style={styles.infoLine}>
                <Text style={styles.infoLabel}>Department</Text>
                <Text style={styles.infoValue}>Cybersecurity Training</Text>
              </View>
              <View style={styles.infoLine}>
                <Text style={styles.infoLabel}>Course</Text>
                <Text style={styles.infoValue}>{data.course}</Text>
              </View>
              <View style={styles.infoLine}>
                <Text style={styles.infoLabel}>Student ID</Text>
                <Text style={styles.infoValue}>{data.studentId}</Text>
              </View>
              <View style={styles.infoLine}>
                <Text style={styles.infoLabel}>Valid Through</Text>
                <Text style={styles.infoValue}>{data.validThrough}</Text>
              </View>
            </View>
          </View>

          <View style={styles.footer}>
            {/* eslint-disable-next-line jsx-a11y/alt-text -- react-pdf's Image has no alt prop */}
            <Image src={data.barcodeDataUrl} style={styles.barcode} />
            {/* eslint-disable-next-line jsx-a11y/alt-text -- react-pdf's Image has no alt prop */}
            <Image src={data.qrDataUrl} style={styles.qr} />
          </View>
        </View>
      </Page>
    </Document>
  );
}
