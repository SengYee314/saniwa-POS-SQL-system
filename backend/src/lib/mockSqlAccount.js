const stockItems = [
  {
    itemCode: "BASIN-001",
    description: "Wall Hung Ceramic Basin 480mm",
    price: 238,
    stockBalance: 14,
    uom: "PCS"
  },
  {
    itemCode: "WC-203",
    description: "Rimless Close Coupled WC Suite",
    price: 688,
    stockBalance: 7,
    uom: "SET"
  },
  {
    itemCode: "TAP-88",
    description: "Matte Black Basin Mixer Tap",
    price: 318,
    stockBalance: 22,
    uom: "PCS"
  },
  {
    itemCode: "SHOWER-610",
    description: "Rain Shower Column Set",
    price: 829,
    stockBalance: 5,
    uom: "SET"
  }
];

const customers = [
  {
    id: "CASH",
    code: "CASH",
    name: "Walk-in Customer",
    phone: "",
    group: "Retail"
  },
  {
    id: "C-1001",
    code: "C-1001",
    name: "Tan Mei Ling",
    phone: "+60123456789",
    group: "Retail"
  },
  {
    id: "C-1002",
    code: "C-1002",
    name: "Aiman Renovation",
    phone: "+60195551234",
    customFields: {
      loyaltyTier: "Member"
    }
  }
];

const normalizeItemCode = (value) => String(value || "").trim().toUpperCase();

export class MockSqlAccountClient {
  async getStockItem(itemCode) {
    const normalized = normalizeItemCode(itemCode);
    const item = stockItems.find((candidate) => candidate.itemCode === normalized);

    if (!item) {
      const error = new Error(`Mock SQL Account item not found: ${itemCode}`);
      error.statusCode = 404;
      throw error;
    }

    return {
      ...item,
      raw: {
        ItemCode: item.itemCode,
        Description: item.description,
        UnitPrice: item.price,
        StockBalance: item.stockBalance,
        UOM: item.uom
      }
    };
  }

  async searchCustomers(query) {
    const normalized = String(query || "").trim().toLowerCase();
    if (!normalized) return customers.slice(0, 5);

    return customers.filter((customer) =>
      [customer.code, customer.name, customer.phone, customer.group]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(normalized))
    );
  }

  async createSalesInvoice(payload) {
    const invoiceId = `MOCK-SI-${Date.now()}`;

    return {
      ok: true,
      mode: "mock",
      invoiceId,
      invoiceUrl: "",
      postedAt: new Date().toISOString(),
      payload
    };
  }
}
