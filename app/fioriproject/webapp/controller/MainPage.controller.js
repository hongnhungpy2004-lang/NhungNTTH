sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/Fragment",
    "sap/m/Token",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/ColumnListItem",
    "sap/m/Label",
    "sap/m/SearchField",
    "sap/ui/table/Column",
    "sap/m/Column",
    "sap/m/Text"
], (Controller, Filter, FilterOperator, JSONModel, Fragment, Token, MessageBox, MessageToast, ColumnListItem, Label, SearchField, UIColumn, MColumn, Text) => {
    "use strict";

    return Controller.extend("fioriproject.controller.MainPage", {
        onInit() {
            this.oFilterBar = this.getView().byId("filterbar");
            this.oTable = this.getView().byId("table");

            const oViewModel = new JSONModel({
                isEditMode: false
            });

            this.getView().setModel(oViewModel, "viewModel");
        },

        onDetail: function (oEvent) {
            var oItem = oEvent.getSource();
            var oCtx = oItem.getBindingContext();
            this.getOwnerComponent().getRouter().navTo("RouteDetail", {
                PairID: oCtx.getProperty("PairID")
            });
        },

        onSearch: function () {
            var aTableFilters = this.oFilterBar.getFilterGroupItems().reduce(function (aResult, oFilterGroupItem) {
                var oControl = oFilterGroupItem.getControl();
                var aFilters = [];

                if (oControl.isA("sap.m.MultiComboBox")) {
                    aFilters = oControl.getSelectedKeys().map(function (sKey) {
                        return new Filter(
                            oFilterGroupItem.getName(),
                            FilterOperator.EQ,
                            sKey
                        );
                    });
                } else if (oControl.isA("sap.m.MultiInput")) {
                    aFilters = oControl.getTokens().map(function (oToken) {
                        const sPairID = oToken.getKey();
                        return new Filter(
                            "PairID",
                            FilterOperator.EQ,
                            sPairID
                        );
                    });
                }

                if (aFilters.length) {
                    aResult.push(new Filter({
                        filters: aFilters,
                        and: false
                    }));
                }

                return aResult;
            }, []);

            // Fix rows binding
            this.oTable.getBinding("rows").filter(aTableFilters);
        },

        onValueHelpRequested: function () {
            this._oBasicSearchField = new SearchField();

            this.loadFragment({
                name: "fioriproject.fragments.fragment"
            }).then(function (oDialog) {
                this._oValueHelpDialog = oDialog;
                this.getView().addDependent(oDialog);

                const oFilterBar = oDialog.getFilterBar();
                oFilterBar.setFilterBarExpanded(false);
                oFilterBar.setBasicSearch(this._oBasicSearchField);

                this._oBasicSearchField.attachSearch(function () {
                    oFilterBar.search();
                });

                oDialog.getTableAsync().then(function (oTable) {
                    oTable.setModel(this.getView().getModel());

                    if (oTable.bindRows) {
                        oTable.bindAggregation("rows", {
                            path: "/Contract",
                            events: {
                                dataReceived: function () {
                                    oDialog.update();
                                }
                            }
                        });

                        const oColumnPairID = new UIColumn({
                            label: new Label({ text: "Pair ID" }),
                            template: new Text({ wrapping: false, text: "{PairID}" })
                        });
                        oColumnPairID.data({ fieldName: "PairID" });

                        const oColumnCustomerName = new UIColumn({
                            label: new Label({ text: "Customer Name" }),
                            template: new Text({ wrapping: false, text: "{CustomerName}" })
                        });
                        oColumnCustomerName.data({ fieldName: "CustomerName" });

                        oTable.addColumn(oColumnPairID);
                        oTable.addColumn(oColumnCustomerName);
                    }

                    if (oTable.bindItems) {
                        oTable.bindAggregation("items", {
                            path: "/Contract",
                            template: new ColumnListItem({
                                cells: [
                                    new Text({ text: "{PairID}" }),
                                    new Text({ text: "{CustomerName}" })
                                ]
                            }),
                            events: {
                                dataReceived: function () {
                                    oDialog.update();
                                }
                            }
                        });

                        oTable.addColumn(new MColumn({
                            header: new Label({ text: "Pair ID" })
                        }));
                        oTable.addColumn(new MColumn({
                            header: new Label({ text: "Customer Name" })
                        }));
                    }

                    oDialog.update();
                }.bind(this));

                oDialog.open();
            }.bind(this));
        },

        onValueHelpOkPress: function (oEvent) {
            const aTokens = oEvent.getParameter("tokens");
            const oMultiInput = this.byId("multiInput");
            oMultiInput.setTokens(aTokens);
            this._oValueHelpDialog.close();
        },

        onValueHelpCancelPress: function () {
            this._oValueHelpDialog.close();
        },

        onValueHelpAfterClose: function () {
            this._oValueHelpDialog.destroy();
            this._oValueHelpDialog = null;
        },

        onFilterBarSearch: function (oEvent) {
            const sSearchQuery = this._oBasicSearchField.getValue();
            const aSelectionSet = oEvent.getParameter("selectionSet");

            const aFilters = aSelectionSet.reduce(function (aResult, oControl) {
                if (oControl.getValue()) {
                    aResult.push(new Filter({
                        path: oControl.getName(),
                        operator: FilterOperator.Contains,
                        value1: oControl.getValue()
                    }));
                }
                return aResult;
            }, []);

            aFilters.push(new Filter({
                filters: [
                    new Filter({
                        path: "PairID",
                        operator: FilterOperator.Contains,
                        value1: sSearchQuery
                    }),
                    new Filter({
                        path: "CustomerName",
                        operator: FilterOperator.Contains,
                        value1: sSearchQuery
                    })
                ],
                and: false
            }));

            this._filterTable(new Filter({
                filters: aFilters,
                and: true
            }));
        },

        _filterTable: function (oFilter) {
            const oValueHelpDialog = this._oValueHelpDialog;
            oValueHelpDialog.getTableAsync().then(function (oTable) {
                if (oTable.bindRows) {
                    oTable.getBinding("rows").filter(oFilter);
                }
                if (oTable.bindItems) {
                    oTable.getBinding("items").filter(oFilter);
                }
                oValueHelpDialog.update();
            });
        },

        onCreateContract: function () {
            var oView = this.getView();
            if (!this._pCreateDialog) {
                this._pCreateDialog = Fragment.load({
                    id: oView.getId(),
                    name: "fioriproject.fragments.CreateContract",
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

        onCancelCreate: function () {
            this._pCreateDialog.then(function (oDialog) {
                oDialog.close();
            });
        },

        onSaveCreate: async function () {
            const oView = this.getView();
            const sPairID = oView.byId("pairIDInput").getValue();
            const sPairNo = oView.byId("pairNoInput").getValue();
            const sCustomerName = oView.byId("customerNameInput").getValue();
            const iStatusCode = parseInt(oView.byId("statusCodeInput").getValue(), 10);

            const oModel = oView.getModel();
            const oAction = oModel.bindContext("/createContract(...)");
            oAction.setParameter("PairID", sPairID);
            oAction.setParameter("PairNo", sPairNo);
            oAction.setParameter("StatusCode", iStatusCode);
            oAction.setParameter("CustomerName", sCustomerName);

            try {
                await oAction.execute();
                this._pCreateDialog.then(function (oDialog) {
                    oDialog.close();
                });
                // Fix rows binding
                this.oTable.getBinding("rows").refresh();
            } catch (oError) {
                console.error("Create Contract failed:", oError);
            }
        },

        onDeleteContract: async function () {
            const aSelectedIndices = this.oTable.getSelectedIndices();
            if (aSelectedIndices.length === 0) {
                return;
            }

            const oModel = this.getView().getModel();
            for (const iIndex of aSelectedIndices) {
                try {
                    const oContext = this.oTable.getContextByIndex(iIndex);
                    if (!oContext) continue;

                    const sPairID = oContext.getProperty("PairID");
                    const oAction = oModel.bindContext("/deleteContract(...)");
                    oAction.setParameter("PairID", sPairID);
                    await oAction.execute();
                } catch (oError) {
                    const sMessage = oError?.error?.message || oError?.message || "Cannot delete contract";
                    MessageBox.error(sMessage);
                }
            }
            // Fix rows binding & clear selection
            this.oTable.getBinding("rows").refresh();
            this.oTable.clearSelection();
        },

        onEditContract: function () {
            this.getView().getModel("viewModel").setProperty("/isEditMode", true);
        },

        onCancelEdit: function () {
            const oModel = this.getView().getModel();

            if (oModel.hasPendingChanges && oModel.hasPendingChanges("myUpdateGroup")) {
                oModel.resetChanges("myUpdateGroup");
            }
            this.oTable.getBinding("rows").refresh();
            this.getView().getModel("viewModel").setProperty("/isEditMode", false);
        },

        onSaveEdit: async function () {
            const oModel = this.getView().getModel();
            const oViewModel = this.getView().getModel("viewModel");

            try {
                await oModel.submitBatch("myUpdateGroup");

                if (oModel.hasPendingChanges("myUpdateGroup")) {
                    MessageBox.error("Có lỗi xảy ra khi lưu dữ liệu từ server.");
                    return;
                }

                MessageToast.show("Lưu thành công!");
                oViewModel.setProperty("/isEditMode", false);
                this.oTable.getBinding("rows").refresh();
            } catch (oError) {
                MessageBox.error("Update failed: " + (oError.message || ""));
            }
        },

        onCustomerTableValueHelp: function (oEvent) {
            const oInput = oEvent.getSource();
            this._oEditingContext = oInput.getBindingContext();

            if (!this._pCustomerSelectDialog) {
                this._pCustomerSelectDialog = this.loadFragment({
                    name: "fioriproject.fragments.CustomerSelectDialog"
                });
            }

            this._pCustomerSelectDialog.then(function (oDialog) {
                oDialog.getBinding("items").filter([]);
                oDialog.open();
            });
        },

        onCustomerDialogSearch: function (oEvent) {
            const sValue = oEvent.getParameter("value");
            const aFilters = [];

            if (sValue) {
                aFilters.push(new Filter("CustomerName", FilterOperator.Contains, sValue));
            }

            oEvent.getSource().getBinding("items").filter(aFilters);
        },

        onCustomerDialogConfirm: function (oEvent) {
            const oSelectedItem = oEvent.getParameter("selectedItem");

            if (oSelectedItem && this._oEditingContext) {
                const sCustomerName = oSelectedItem.getTitle();
                this._oEditingContext.setProperty("CustomerName", sCustomerName, "myUpdateGroup");
            }

            this._oEditingContext = null;
        },

        onCustomerDialogCancel: function () {
            this._oEditingContext = null;
        },

        onTableStatusChange: function (oEvent) {
            const oSelect = oEvent.getSource();
            const sNewKey = oSelect.getSelectedKey();
            const oContext = oSelect.getBindingContext();

            if (oContext) {
                oContext.setProperty("StatusCode", parseInt(sNewKey, 10), "myUpdateGroup");
            }
        }
    });
});