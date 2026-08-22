import cds from "@sap/cds";
import { createContract } from "./createContract.js";
import { deleteContract } from "./deleteContract.js";
import { createPurchaseOrderItem } from "./createPurchaseOrderItem.js";
import { createSalesOrderItem } from "./createSalesOrderItem.js";

export default cds.service.impl(async function () {

    //Validation
    this.before("createContract", async req => {
        const { PairID, PairNo, CustomerName, StatusCode } = req.data;

        if (!PairID) {
            req.error(400, "Pair ID is required");
        }

        if (!PairNo) {
            req.error(400, "Pair No is required");
        }

        if (!CustomerName) {
            req.error(400, "Customer Name is required");
        }

        if (!StatusCode) {
            req.error(400, "Status Code is required");
        }

    });

    this.before("deleteContract", async req => {

    const { PairID } = req.data;

    const db = await cds.connect.to("db");

    const contract = await db.run(
        SELECT.one
            .from("sap.capire.contract.Contract")
            .where({ PairID })
    );

    if (contract?.StatusCode === 10) {
        req.error(400, "Active contract cannot be deleted");
    }
});

    this.on("createContract", async req => {

        return await createContract(req.data);
    });

    this.on("deleteContract", async req => {
        return await deleteContract(req.data);
    });

    this.on("createPurchaseOrderItem", async req => {

        return await createPurchaseOrderItem(req.data);
    });
    
    this.on("createSalesOrderItem", async req => {

        return await createSalesOrderItem(req.data);
    });
});

//gọi