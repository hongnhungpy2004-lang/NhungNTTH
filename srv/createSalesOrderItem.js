import cds from "@sap/cds";

export async function createSalesOrderItem(data) {
    const db = await cds.connect.to("db");

    await db.run(
        INSERT.into("sap.capire.contract.SalesOrderItem").entries(data)
    );

    return data;
}

//thưc hiện logic