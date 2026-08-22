using {sap.capire.contract as my} from '../db/schema';

service AdminService {
    entity Contract          as projection on my.Contract;
    entity PurchaseOrder     as projection on my.PurchaseOrder;
    entity PurchaseOrderItem as projection on my.PurchaseOrderItem;
    entity SalesOrder        as projection on my.SalesOrder;
    entity SalesOrderItem    as projection on my.SalesOrderItem;
    entity StatusMaster      as projection on my.StatusMaster;

    action createContract(PairID: String,
                          PairNo: String,
                          StatusCode: Integer,
                          CustomerName: String)       returns Contract; //Định nghĩa: Action createContract nhận vào 4 input

    action deleteContract(PairID: String)             returns Boolean;

    action createPurchaseOrderItem(purchaseOrder_PurchaseOrderNo: String,
                                   ItemLineNo: Integer,
                                   ProductCd: String) returns PurchaseOrderItem;

    action createSalesOrderItem(salesOrder_SalesOrderNo: String,
                                ItemLineNo: Integer,
                                ProductCd: String)    returns SalesOrderItem;
}
