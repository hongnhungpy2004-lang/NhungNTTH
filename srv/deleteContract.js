import cds from "@sap/cds";

const { DELETE } = cds.ql;

export async function deleteContract(data) {

    const db = await cds.connect.to("db");

    await db.run(
        DELETE.from("sap.capire.contract.Contract")
            .where({
                PairID: data.PairID
            })
    );

    return true;
}