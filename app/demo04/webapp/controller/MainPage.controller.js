sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], (Controller, Fragment, Filter, FilterOperator) => {
    "use strict";

    return Controller.extend("demo04.controller.MainPage", {
        onInit() {
            this.oFilterBar = this.getView().byId("filterbar");
            this.oTable = this.getView().byId("table");
        },
        onSearch: function () {
            var aTableFilters = this.oFilterBar.getFilterGroupItems().reduce(function (aResult, oFilterGroupItem) {
                var oControl = oFilterGroupItem.getControl();
                var aSelectedKeys = [];
                if (oControl.isA("sap.m.MultiComboBox")) {
                    aSelectedKeys = oControl.getSelectedKeys();
                } else if (oControl.isA("sap.m.Input")) {
                    var sValue = oControl.getValue();
                    if (sValue) {
                        aSelectedKeys = [sValue]
                    }
                }
                var aFilters = aSelectedKeys.map(function (sSelectedKey) {
                    return new Filter({
                        path: oFilterGroupItem.getName(),
                        operator: FilterOperator.EQ,
                        value1: sSelectedKey
                    });
                });

                if (aSelectedKeys.length > 0) {
                    aResult.push(new Filter({
                        filters: aFilters,
                        and: false
                    }));
                }

                return aResult;
            }, []);

            this.oTable.getBinding("items").filter(aTableFilters);
        },
        onValueHelpRequest: function (oEvent) {
            var sInputValue = oEvent.getSource().getValue(),
                oView = this.getView();

            if (!this._pValueHelpDialog) {
                this._pValueHelpDialog = Fragment.load({
                    id: oView.getId(),
                    name: "demo04.fragments.ValueHelp",
                    controller: this
                }).then(function (oDialog) {
                    oView.addDependent(oDialog);
                    return oDialog;
                });
            }
            this._pValueHelpDialog.then(function (oDialog) {
                // Open ValueHelpDialog filtered by the input's value
                oDialog.open(sInputValue);
            });
        },
        onValueHelpSearch: function (oEvent) {
            var sValue = oEvent.getParameter("value");
            var oFilter = new Filter("name", FilterOperator.Contains, sValue);

            oEvent.getSource().getBinding("items").filter([oFilter]);
        },
        onValueHelpClose: function (oEvent) {
            var oSelectedItem = oEvent.getParameter("selectedItem");

            if (oSelectedItem) {
                this.byId("idAuthorName").setValue(
                    oSelectedItem.getTitle()
                );
            }
        },

        onDetail: function (oEvent) {

            var oItem, oCtx;

            oItem = oEvent.getSource();
            oCtx = oItem.getBindingContext();
            this.getOwnerComponent().getRouter().navTo("RouteDetail", {
                ID: oCtx.getProperty("ID")
            });
        }
    });
});