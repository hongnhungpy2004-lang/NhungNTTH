sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], (Controller, Fragment, Filter, FilterOperator) => {
    "use strict";

    return Controller.extend("demo04.controller.Detail", {

        onInit() {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("RouteDetail")
                .attachMatched(this._onRouteMatched, this);
        },

        _onRouteMatched: function (oEvent) {
            var oArgs = oEvent.getParameter("arguments");
            var oView = this.getView();

            oView.bindElement({
                path: "/Books(" + oArgs.ID + ")"
            });
        },

        onAddChapter: function () {
    const oBinding = this.byId("ChaptersListTable").getBinding("items");

    const oContext = oBinding.create({
        ID: Date.now(),
        chapterNumber: null,
        title: "",
        content: ""
    });

},

        onSaveChapter: async function () {
            try {
                await this.getView().getModel().submitBatch("$auto");
                sap.m.MessageToast.show("Save successful");
            } catch (oError) {
                sap.m.MessageToast.show("Save failed");
                console.error(oError);
            }
        },

        onDeleteChapter: async function () {
        try {
            var oTable = this.byId("ChaptersListTable");
            var aItems = oTable.getSelectedItems();

            if (aItems.length === 0) {
                sap.m.MessageToast.show ("Please select at least one chapter")
                return;
            }
            for (const oItem of aItems) {
                await oItem.getBindingContext().delete("$auto");
            }
            sap.m.MessageToast.show ("Delete successful");
        } catch (oError) {
            console.error(oError);
            sap.m.MessageToast.show("Delete failed");
        }
},

        onNavBack: function (oEvent) {
            this.getOwnerComponent()
                .getRouter()
                .navTo("RouteMainPage");
        }

    });
});