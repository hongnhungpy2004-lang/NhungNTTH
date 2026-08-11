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

        onNavBack: function (oEvent) {
            this.getOwnerComponent()
                .getRouter()
                .navTo("RouteMainPage");
        }

    });
});