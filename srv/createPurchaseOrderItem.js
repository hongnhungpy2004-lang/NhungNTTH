import cds from "@sap/cds";

export async function createPurchaseOrderItem(data) {
    const db = await cds.connect.to("db");

    await db.run(
        INSERT.into("sap.capire.contract.PurchaseOrderItem").entries(data)
    );

    return data;
}

//thưc hiện logic