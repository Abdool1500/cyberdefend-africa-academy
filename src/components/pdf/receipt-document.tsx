import { Document, Page, View, Text, StyleSheet } from "@react-pdf/renderer";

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
    marginBottom: 32,
  },
  institution: {
    fontSize: 16,
    fontWeight: 700,
  },
  tagline: {
    fontSize: 9,
    color: "#475569",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 20,
    fontWeight: 700,
    marginBottom: 20,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  label: {
    color: "#475569",
  },
  value: {
    fontWeight: 700,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 2,
    borderTopColor: "#0f172a",
  },
  totalLabel: {
    fontSize: 13,
    fontWeight: 700,
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 700,
    color: "#0891b2",
  },
  footer: {
    marginTop: 40,
    fontSize: 8,
    color: "#94a3b8",
    textAlign: "center",
  },
});

export type ReceiptData = {
  receiptNumber: string;
  studentName: string;
  description: string;
  provider: string;
  providerReference: string | null;
  amount: number;
  currency: string;
  paidAt: string;
};

export function ReceiptDocument({ data }: { data: ReceiptData }) {
  return (
    <Document title={`Receipt ${data.receiptNumber}`}>
      <Page size="A4" style={styles.page}>
        <View style={styles.headerBar} />
        <View style={styles.header}>
          <View>
            <Text style={styles.institution}>CyberDefend Africa Academy</Text>
            <Text style={styles.tagline}>Payment Receipt</Text>
          </View>
          <Text style={styles.label}>#{data.receiptNumber}</Text>
        </View>

        <Text style={styles.title}>Receipt</Text>

        <View style={styles.row}>
          <Text style={styles.label}>Billed To</Text>
          <Text style={styles.value}>{data.studentName}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Description</Text>
          <Text style={styles.value}>{data.description}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Payment Method</Text>
          <Text style={styles.value}>{data.provider}</Text>
        </View>
        {data.providerReference && (
          <View style={styles.row}>
            <Text style={styles.label}>Reference</Text>
            <Text style={styles.value}>{data.providerReference}</Text>
          </View>
        )}
        <View style={styles.row}>
          <Text style={styles.label}>Date Paid</Text>
          <Text style={styles.value}>{data.paidAt}</Text>
        </View>

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total Paid</Text>
          <Text style={styles.totalValue}>
            {data.currency} {data.amount.toFixed(2)}
          </Text>
        </View>

        <Text style={styles.footer}>
          This is an automatically generated receipt from CyberDefend Africa Academy.
        </Text>
      </Page>
    </Document>
  );
}
