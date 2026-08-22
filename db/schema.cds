using { managed} from '@sap/cds/common';
namespace sap.capire.contract;

entity Contract: managed {
    key PairID: String;
    PairNo: String; 
    StatusCode: Integer;
    CustomerName: String;
    status: Association to StatusMaster on status.StatusCode = StatusCode;
    purchaseOrders: Composition of PurchaseOrder on purchaseOrders.contract = $self;

    saleOrders: Composition of SalesOrder on saleOrders.contract = $self;


}

entity PurchaseOrder: managed {
    key PurchaseOrderNo: String;
    BuyContractNo: String;
    
    contract: Association to Contract;

    items: Composition of many PurchaseOrderItem on items.purchaseOrder = $self;
}

entity PurchaseOrderItem: managed {
    key purchaseOrder: Association to PurchaseOrder;
    key ItemLineNo: Integer;
    ProductCd: String;
}

entity SalesOrder: managed {
    key SalesOrderNo: String;
    SellContractNo: String;

    contract: Association to Contract;

    items: Composition of many SalesOrderItem on items.salesOrder = $self;
}

entity SalesOrderItem: managed {
    key salesOrder: Association to SalesOrder;
    key ItemLineNo: Integer;
    ProductCd: String;

}

entity StatusMaster: managed {
    key ID: Integer;
    StatusCode: Integer;
    Description: String;
}