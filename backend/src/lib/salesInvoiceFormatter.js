export const formatSalesInvoicePayload = ({ quote, customer, staffUser, companyCode }) => {
  const now = new Date();
  const docDate = now.toISOString().slice(0, 10);

  return {
    CompanyCode: companyCode || undefined,
    DocDate: docDate,
    CustomerCode: customer?.code || customer?.customerCode || customer?.id,
    CustomerName: customer?.name || customer?.companyName || "Walk-in Customer",
    Phone1: customer?.phone || customer?.phone1 || customer?.mobile || "",
    Description: quote.membership.isMember
      ? "Saniwa POS invoice with member discount"
      : "Saniwa POS invoice",
    RefNo: `POS-${now.getTime()}`,
    SalesAgent: staffUser?.username || "pos",
    Details: quote.lines.map((line, index) => ({
      Seq: index + 1,
      ItemCode: line.itemCode,
      Description: line.description,
      Qty: line.quantity,
      UnitPrice: line.unitPrice,
      Discount: quote.membership.isMember ? "30%" : "0%",
      Amount: line.lineSubtotal
    })),
    SubTotal: quote.subtotal,
    DiscountAmount: quote.discountAmount,
    Total: quote.total,
    UDF_POSMemberSource: quote.membership.source
  };
};
