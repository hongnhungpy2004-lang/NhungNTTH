sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment"
], (Controller, Fragment) => {
    "use strict";

    return Controller.extend("fioriproject.controller.Detail", {
        onInit() {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("RouteDetail")
                .attachMatched(this._onRouteMatched, this);
        },
        _onRouteMatched: function (oEvent) {
            var oArgs = oEvent.getParameter("arguments");
            var oView = this.getView();

            oView.bindElement({
                path: "/Contract(" + oArgs.PairID + ")"
            });
        },

        onNavBack: function (oEvent) {
            this.getOwnerComponent().getRouter().navTo("RouteMainPage", {}, true);
        },

        onAddPurchaseOrderItem: function () {

            const oView = this.getView();
            const oContext = oView.getBindingContext();

            this._sPurchaseOrderNo = oContext.getProperty(
                "purchaseOrders/PurchaseOrderNo"
            );

            console.log(
                "PurchaseOrderNo:",
                this._sPurchaseOrderNo
            );

            if (!this._sPurchaseOrderNo) {
                console.error("PurchaseOrderNo not found");
                return;
            }

            if (!this._pCreateDialog) {

                this._pCreateDialog = Fragment.load({
                    id: oView.getId(),
                    name: "fioriproject.fragments.CreatePurchaseOrderItem",
                    controller: this
                }).then(function (oDialog) {

                    oView.addDependent(oDialog);

                    return oDialog;
                });
            }

            this._pCreateDialog.then(function (oDialog) {
                oDialog.open();
            });
        },

        onCancelPurchaseOrderItem: function () {

            this._pCreateDialog.then(function (oDialog) {
                oDialog.close();
            });
        },

        onSavePurchaseOrderItem: async function () {
            const oView = this.getView();

            //Lấy data
            const sItemLineNo = parseInt(oView.byId("itemLineNoInput").getValue(), 10);
            const sProductCd = oView.byId("productCdComboBox").getSelectedKey();

            //Lấy odata
            const oModel = oView.getModel();

            //Action
            const oAction = oModel.bindContext("/createPurchaseOrderItem(...)");

            //Truyền inout vào action
            oAction.setParameter("purchaseOrder_PurchaseOrderNo", this._sPurchaseOrderNo);
            oAction.setParameter("ItemLineNo", sItemLineNo);
            oAction.setParameter("ProductCd", sProductCd);

            try {
                //excute
                await oAction.execute();

                // Refresh Contract context
                const oContext = this.getView().getBindingContext();
                await oContext.requestRefresh();

                //đóng dialog
                this._pCreateDialog.then(function (oDialog) {
                    oDialog.close();
                });

                console.log("Create Purhase Order Items successfully");
            } catch (oError) {

                console.error("Create Purhase Order Items failed:", oError);

            }
        },

        onAddSalesOrderItem: function () {

            const oView = this.getView();
            const oContext = oView.getBindingContext();

            this._sSalesOrderNo = oContext.getProperty(
                "saleOrders/SalesOrderNo"
            );

            console.log(
                "SalesOrderNo:",
                this._sSalesOrderNo
            );

            if (!this._sSalesOrderNo) {
                console.error("SalesOrderNo not found");
                return;
            }

            if (!this._pCreateDialog) {

                this._pCreateDialog = Fragment.load({
                    id: oView.getId(),
                    name: "fioriproject.fragments.CreateSalesOrderItem",
                    controller: this
                }).then(function (oDialog) {

                    oView.addDependent(oDialog);

                    return oDialog;
                });
            }

            this._pCreateDialog.then(function (oDialog) {
                oDialog.open();
            });
        },

        onCancelSalesOrderItem: function () {

            this._pCreateDialog.then(function (oDialog) {
                oDialog.close();
            });
        },
        onSaveSalesOrderItem: async function () {
            const oView = this.getView();

            const sItemLineNo = parseInt(oView.byId("itemLineNoInput").getValue(), 10);
            const sProductCd = oView.byId("productCdComboBox").getSelectedKey();

            const oModel = oView.getModel();

            const oAction = oModel.bindContext("/createSalesOrderItem(...)");

            oAction.setParameter("salesOrder_SalesOrderNo", this._sSalesOrderNo);
            oAction.setParameter("ItemLineNo", sItemLineNo);
            oAction.setParameter("ProductCd", sProductCd);

            try {
                //excute
                await oAction.execute();

                // Refresh Contract context
                const oContext = this.getView().getBindingContext();
                await oContext.requestRefresh();

                //đóng dialog
                this._pCreateDialog.then(function (oDialog) {
                    oDialog.close();
                });

                console.log("Create Sales Order Items successfully");
            } catch (oError) {

                console.error("Create Sales Order Items failed:", oError);

            }
        }
    });
});