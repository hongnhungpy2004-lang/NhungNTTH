sap.ui.define([
	"sap/ui/core/mvc/Controller"
], function (Controller) {
	"use strict";

	return Controller.extend("zfioriapp.controller.BookDetail", {

		onInit: function () {
			var oRouter = this.getOwnerComponent().getRouter();

			oRouter.getRoute("RouteBookDetail").attachMatched(this._onRouteMatched, this);
		},

		_onRouteMatched : function (oEvent) {

			var oArgs = oEvent.getParameter("arguments");
			var oView = this.getView();
            var oModel = this.getOwnerComponent().getModel();
            var aBooks = oModel.getProperty("/Books");
            var iIndex = aBooks.findIndex(
                function(book) {
                    return book.ID === oArgs.ID
                });

                if (iIndex !== -1) {
                    oView.bindElement ({
                        path: "/Books('" + oArgs.ID + "')"
                    });
                }
		}
	});

});
