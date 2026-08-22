import cds from "@sap/cds";

export async function createContract(data) {
    const db = await cds.connect.to("db");

    await db.run(
        INSERT.into("sap.capire.contract.Contract").entries(data)
    );

    return data;
}

//thưc hiện logic