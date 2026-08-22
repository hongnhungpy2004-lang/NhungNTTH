sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/ui/core/Fragment",
	"sap/m/Token",
	"sap/m/MessageBox"
], (Controller, Filter, FilterOperator, Fragment, Token, MessageBox) => {
	"use strict";

	return Controller.extend("fioriproject.controller.MainPage", {
		onInit() {
			this.oFilterBar = this.getView().byId("filterbar");
			this.oTable = this.getView().byId("table");
		},
		onDetail: function (oEvent) {

			var oItem, oCtx;

			oItem = oEvent.getSource();
			oCtx = oItem.getBindingContext();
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
				}
				else if (oControl.isA("sap.m.MultiInput")) {
					aFilters = oControl.getTokens().map(function (oToken) {
						return new Filter(
							oFilterGroupItem.getName(),
							FilterOperator.EQ,
							oToken.getText()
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

			this.oTable.getBinding("items").filter(aTableFilters);
		},
		handleValueHelp: function (oEvent) {
			var sInputValue = oEvent.getSource().getValue(),
				oView = this.getView();

			// create value help dialog
			if (!this._pValueHelpDialog) {
				this._pValueHelpDialog = Fragment.load({
					id: oView.getId(),
					name: "fioriproject.fragments.fragment",
					controller: this
				}).then(function (oValueHelpDialog) {
					oView.addDependent(oValueHelpDialog);
					return oValueHelpDialog;
				});
			}

			this._pValueHelpDialog.then(function (oValueHelpDialog) {
				// create a filter for the binding
				oValueHelpDialog.getBinding("items").filter([new Filter(
					"CustomerName",
					FilterOperator.Contains,
					sInputValue
				)]);
				// open value help dialog filtered by the input value
				oValueHelpDialog.open();
			});
		},

		_handleValueHelpSearch: function (evt) {
			var sValue = evt.getParameter("value");
			var oFilter = new Filter(
				"CustomerName",
				FilterOperator.Contains,
				sValue
			);
			evt.getSource().getBinding("items").filter([oFilter]);
		},

		_handleValueHelpClose: function (evt) {
			var aSelectedItems = evt.getParameter("selectedItems"),
				oMultiInput = this.byId("multiInput");

			if (aSelectedItems && aSelectedItems.length > 0) {
				aSelectedItems.forEach(function (oItem) {
					oMultiInput.addToken(new Token({
						text: oItem.getTitle()
					}));
				});
			}
		},

		/// open dialog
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

			// Lấy dữ liệu từ 4 Input
			const sPairID = oView.byId("pairIDInput").getValue();
			const sPairNo = oView.byId("pairNoInput").getValue();
			const sCustomerName = oView.byId("customerNameInput").getValue();
			const iStatusCode = parseInt(
				oView.byId("statusCodeInput").getValue(),
				10
			);

			// Lấy OData V4 Model
			const oModel = oView.getModel();

			// Tạo binding tới Action
			const oAction = oModel.bindContext("/createContract(...)");

			// Truyền 4 input vào Action
			oAction.setParameter("PairID", sPairID);
			oAction.setParameter("PairNo", sPairNo);
			oAction.setParameter("StatusCode", iStatusCode);
			oAction.setParameter("CustomerName", sCustomerName);

			try {

				// Execute Action
				await oAction.execute();

				// Đóng Dialog
				this._pCreateDialog.then(function (oDialog) {
					oDialog.close();
				});

				// Refresh Table
				this.oTable.getBinding("items").refresh();

				console.log("Create Contract successfully");

			} catch (oError) {

				console.error("Create Contract failed:", oError);

			}
		},

		onDeleteContract: async function () {
			const aSelectedItems = this.oTable.getSelectedItems();
			if (aSelectedItems.length === 0) {
				return;
			}

			const oModel = this.getView().getModel();
			for (const oItem of aSelectedItems) {
				try {
					const oContext = oItem.getBindingContext();
					const sPairID = oContext.getProperty("PairID");

					const oAction = oModel.bindContext("/deleteContract(...)");
					oAction.setParameter("PairID", sPairID);
					await oAction.execute();
				} catch (oError) {
					const sMessage =
						oError?.error?.message ||
						oError?.message ||
						"Cannot delete contract";

					MessageBox.error(sMessage);
				}
			}
			this.oTable.getBinding("items").refresh();

			this.oTable.removeSelections();

		}
	});
});